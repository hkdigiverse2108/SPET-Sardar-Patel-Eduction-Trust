import type { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { UserModel } from '../models/User.model';
import { ENV } from '../config/env';
import { generateOtrNumber, ROLE_TYPES } from '../common/constants';
import { isSmtpConfigured, sendOtrVerificationEmail } from '../common/mailer';
import { sendError, sendSuccess } from '../common/response';
import { delCacheByPattern } from '../config/redis';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

const ALLOWED_CATEGORY_CODES = new Set(['UPSC', 'GPSC', 'PSC']);

function signToken(user: any, rememberMe = false): string {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      allowedModules: user.allowedModules || [],
      otrNumber: user.otrNumber,
    },
    ENV.JWT_SECRET,
    { expiresIn: (rememberMe ? '30d' : ENV.JWT_EXPIRES_IN) as any }
  );
}

function sanitizeUser(user: any) {
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.passwordHash;
  delete obj.emailVerifyTokenHash;
  return obj;
}

function hashVerifyToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function normalizeCategories(input: unknown): string[] {
  const raw = Array.isArray(input) ? input : [];
  const codes = raw
    .map((item) => String(item || '').trim().toUpperCase())
    .filter((code) => ALLOWED_CATEGORY_CODES.has(code));
  return Array.from(new Set(codes));
}

const SIGNUP_MAIL_MESSAGE =
  'Check your inbox. We emailed your OTR ID and a verification link. Your password is the 10-digit mobile number you just entered. The account stays locked until you open that link, so we know the email is genuine.';

export async function studentSignUp(req: Request, res: Response) {
  try {
    const { name, fullName, mobile, city, email, organization, categories, referralCode } = req.body;

    const resolvedName = String(name || fullName || '').trim();
    const resolvedEmail = String(email || '').trim().toLowerCase();
    const resolvedMobile = String(mobile || '').trim();
    const resolvedCity = String(city || '').trim();
    const resolvedOrganization = String(organization || '').trim();
    const resolvedReferral = String(referralCode || '').trim().toUpperCase();
    const catList = normalizeCategories(categories);

    if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(resolvedName)) {
      return sendError(res, 400, 'Enter your full name using letters only.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
      return sendError(res, 400, 'Please enter a valid email address. Your OTR will be emailed there.');
    }
    if (!/^[6-9]\d{9}$/.test(resolvedMobile)) {
      return sendError(res, 400, 'Please enter a valid 10-digit mobile number.');
    }
    if (resolvedCity.length < 2 || resolvedCity.length > 60) {
      return sendError(res, 400, 'City is required.');
    }
    if (resolvedOrganization.length < 2 || resolvedOrganization.length > 120) {
      return sendError(res, 400, 'Tell us which organization you belong to.');
    }
    if (catList.length === 0) {
      return sendError(res, 400, 'Select at least one exam category.');
    }
    if (resolvedReferral && !/^[A-Z0-9-]{4,20}$/.test(resolvedReferral)) {
      return sendError(res, 400, 'Referral code should look like SPET-AARAV26.');
    }
    if (!isSmtpConfigured()) {
      return sendError(
        res,
        503,
        'Email delivery is not configured, so registration cannot issue an OTR. Add SMTP settings and try again.'
      );
    }

    const existingEmail = await UserModel.findOne({ email: resolvedEmail, isDeleted: false });
    if (existingEmail && existingEmail.emailVerified !== false) {
      return sendError(
        res,
        409,
        'An account with this email already exists. Sign in with your OTR ID and mobile number.'
      );
    }

    const mobileOwner = await UserModel.findOne({
      mobile: resolvedMobile,
      isDeleted: false,
      ...(existingEmail ? { _id: { $ne: existingEmail._id } } : {}),
    });
    if (mobileOwner) {
      return sendError(res, 409, 'An account with this mobile number already exists.');
    }

    let otrNumber = existingEmail?.otrNumber || '';
    if (!otrNumber) {
      for (let attempt = 0; attempt < 10; attempt++) {
        const candidate = generateOtrNumber(catList[0]);
        const exists = await UserModel.exists({ otrNumber: candidate });
        if (!exists) {
          otrNumber = candidate;
          break;
        }
      }
      if (!otrNumber) {
        return sendError(res, 500, 'Could not allocate a unique OTR ID. Please try again.');
      }
    }
    const myReferral =
      existingEmail?.referralCode ||
      `SPET-${resolvedName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase()}${Math.floor(10 + Math.random() * 89)}`;
    const passwordHash = await bcrypt.hash(resolvedMobile, 10);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const emailVerifyTokenHash = hashVerifyToken(rawToken);
    const emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    if (!existingEmail && resolvedReferral) {
      await UserModel.findOneAndUpdate(
        { referralCode: resolvedReferral, isDeleted: false },
        { $inc: { referredCount: 1 } }
      );
    }

    const profile = {
      name: resolvedName,
      email: resolvedEmail,
      mobile: resolvedMobile,
      city: resolvedCity,
      organization: resolvedOrganization,
      otrNumber,
      passwordHash,
      categories: catList,
      role: ROLE_TYPES.STUDENT,
      referralCode: myReferral,
      referredByCode: resolvedReferral || undefined,
      emailVerified: false,
      emailVerifyTokenHash,
      emailVerifyExpires,
      isActive: true,
    };

    const user = existingEmail
      ? await UserModel.findByIdAndUpdate(existingEmail._id, profile, { new: true })
      : await UserModel.create(profile);

    if (!user) {
      return sendError(res, 500, 'Failed to register account.');
    }

    const frontendBaseUrl = (process.env.FRONTEND_URL || req.get('origin') || ENV.FRONTEND_URL).replace(/\/$/, '');
    const verifyUrl = `${frontendBaseUrl}/verify-email?token=${rawToken}`;
    const emailSent = await sendOtrVerificationEmail({
      to: resolvedEmail,
      name: user.name,
      otrNumber,
      mobile: resolvedMobile,
      verifyUrl,
    });

    if (!emailSent) {
      if (!existingEmail) await UserModel.deleteOne({ _id: user._id });
      return sendError(
        res,
        502,
        'We could not send the verification email. Check the address and try again.'
      );
    }

    await delCacheByPattern('admin:students:*');
    await delCacheByPattern('admin:dashboard:*');

    return sendSuccess(res, 201, SIGNUP_MAIL_MESSAGE, {
      email: resolvedEmail,
      emailSent: true,
      message: SIGNUP_MAIL_MESSAGE,
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      return sendError(res, 409, 'An account with this email or enrollment number already exists.');
    }
    return sendError(res, 500, 'Failed to register account.', error.message);
  }
}

export async function verifyEmail(req: Request, res: Response) {
  try {
    const token = String(req.body?.token || req.query?.token || '').trim();
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return sendError(res, 400, 'This verification link is invalid. Open the latest email from SPET.');
    }

    const user = await UserModel.findOne({
      emailVerifyTokenHash: hashVerifyToken(token),
      isDeleted: false,
    });

    if (!user || !user.emailVerifyExpires || user.emailVerifyExpires.getTime() < Date.now()) {
      return sendError(
        res,
        400,
        'This verification link is invalid or has expired. Register again with the same email to receive a new link.'
      );
    }

    user.emailVerified = true;
    user.emailVerifyTokenHash = undefined;
    user.emailVerifyExpires = undefined;
    await user.save();

    return sendSuccess(
      res,
      200,
      'Email verified. Sign in with the OTR ID from that email. Your password is your 10-digit mobile number.',
      { verified: true }
    );
  } catch (error: any) {
    return sendError(res, 500, 'Could not verify this email.', error.message);
  }
}

/**
 * Unified sign-in for ALL users (students, sub-admins, super-admins).
 * Accepts either OTR ID or Email + Password.
 * Student passwords issued at signup are the registered mobile number.
 */
export async function login(req: Request, res: Response) {
  try {
    const { identifier, email, otrNumber, password, rememberMe } = req.body;
    const rawIdentifier = String(identifier || email || otrNumber || '').trim();
    const rawPassword = String(password || '');

    if (!rawIdentifier || !rawPassword) {
      return sendError(res, 400, 'OTR ID or email and password are required.');
    }

    const user = await UserModel.findOne({
      isDeleted: false,
      $or: [
        { email: rawIdentifier.toLowerCase() },
        { otrNumber: rawIdentifier.toUpperCase() },
      ],
    });

    if (!user) {
      return sendError(res, 401, 'Invalid OTR ID/email or password.');
    }

    if (user.isActive === false) {
      return sendError(res, 403, 'Your account has been deactivated. Please contact IT support.');
    }

    if (user.role === ROLE_TYPES.STUDENT && user.emailVerified === false) {
      return sendError(
        res,
        403,
        'Verify your email before signing in. Open the SPET message for your OTR ID and the verification link. Your password is your mobile number.'
      );
    }

    if (!user.passwordHash) {
      return sendError(
        res,
        401,
        'No password is set for this account yet. Please use Forgot password? or contact IT support.'
      );
    }

    const valid = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!valid) {
      return sendError(res, 401, 'Invalid OTR ID/email or password.');
    }

    const accessToken = signToken(user, Boolean(rememberMe));
    return sendSuccess(res, 200, 'Signed in successfully.', {
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (error: any) {
    return sendError(res, 500, 'Sign in failed.', error.message);
  }
}

export async function forgotPassword(req: Request, res: Response) {
  try {
    const { identifier, email } = req.body;
    const rawIdentifier = String(identifier || email || '').trim();
    if (!rawIdentifier) {
      return sendError(res, 400, 'Please enter your OTR ID or email address.');
    }

    const user = await UserModel.findOne({
      isDeleted: false,
      $or: [
        { email: rawIdentifier.toLowerCase() },
        { otrNumber: rawIdentifier.toUpperCase() },
      ],
    });

    if (!ENV.SMTP_HOST || !ENV.SMTP_USER || !ENV.SMTP_PASS) {
      return sendSuccess(
        res,
        200,
        'Email delivery is not configured on this environment. Please contact IT support at support@spet.edu.in to reset your password.',
        { smtpConfigured: false }
      );
    }

    if (user) {
      try {
        const transporter = nodemailer.createTransport({
          host: ENV.SMTP_HOST,
          port: ENV.SMTP_PORT,
          auth: { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS },
        });
        await transporter.sendMail({
          from: ENV.MAIL_FROM,
          to: user.email,
          subject: 'SPET Education Portal — Password Reset Assistance',
          text: `Hello ${user.name},\n\nWe received a password reset request for your account (${user.otrNumber || user.email}).\nPlease contact IT support if you did not make this request.\n\n- Sardar Patel Education Trust`,
        });
      } catch (err) {
        console.warn('[Mail] Password reset email failed:', (err as Error).message);
      }
    }

    return sendSuccess(
      res,
      200,
      'If an account matches that OTR ID or email, password reset instructions have been sent.',
      { smtpConfigured: true }
    );
  } catch (error: any) {
    return sendError(res, 500, 'Unable to process request.', error.message);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  try {
    const user = await UserModel.findById(req.user?.userId).select('-passwordHash');
    if (!user) return sendError(res, 404, 'User not found.');
    return sendSuccess(res, 200, 'Profile fetched.', user);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch profile.', error.message);
  }
}
