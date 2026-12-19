import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { UserModel } from '../models/User.model';
import { ENV } from '../config/env';
import { generateOtrNumber, ROLE_TYPES } from '../common/constants';
import { sendError, sendSuccess } from '../common/response';
import { delCacheByPattern } from '../config/redis';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

function signToken(user: any): string {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      allowedModules: user.allowedModules || [],
      otrNumber: user.otrNumber,
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN as any }
  );
}

async function sendOtrEmail(email: string, name: string, otrNumber: string) {
  if (!ENV.SMTP_HOST || !ENV.SMTP_USER || !ENV.SMTP_PASS) return;
  try {
    const transporter = nodemailer.createTransport({
      host: ENV.SMTP_HOST,
      port: ENV.SMTP_PORT,
      auth: { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS },
    });
    await transporter.sendMail({
      from: ENV.MAIL_FROM,
      to: email,
      subject: `Your SPET Permanent OTR Number: ${otrNumber}`,
      text: `Hello ${name},\n\nYour permanent One-Time Registration (OTR) number is ${otrNumber}.\nUse this OTR along with your email (${email}) to sign in.\n\n- Sardar Patel Education Trust`,
    });
  } catch (err) {
    console.warn('[Mail] OTR email skipped/failed:', (err as Error).message);
  }
}

export async function studentSignUp(req: Request, res: Response) {
  try {
    const { name, mobile, city, email, organization, categories, referralCode } = req.body;
    if (!name || !email || !mobile) {
      return sendError(res, 400, 'Name, email, and mobile are required.');
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await UserModel.findOne({ email: cleanEmail, isDeleted: false });
    if (existing) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const catList = Array.isArray(categories) && categories.length ? categories : ['UPSC'];
    const otrNumber = generateOtrNumber(catList[0]);
    const myReferral = `SPET-${String(name).trim().slice(0, 4).toUpperCase()}${Math.floor(10 + Math.random() * 89)}`;

    if (referralCode) {
      await UserModel.findOneAndUpdate(
        { referralCode: String(referralCode).trim().toUpperCase(), isDeleted: false },
        { $inc: { referredCount: 1 } }
      );
    }

    const user = await UserModel.create({
      name: String(name).trim(),
      email: cleanEmail,
      mobile: String(mobile).trim(),
      city: city ? String(city).trim() : '',
      organization: organization ? String(organization).trim() : 'Sardar Patel Education Trust',
      otrNumber,
      categories: catList,
      role: ROLE_TYPES.STUDENT,
      referralCode: myReferral,
      referredByCode: referralCode ? String(referralCode).trim().toUpperCase() : undefined,
    });

    await sendOtrEmail(cleanEmail, user.name, otrNumber);
    await delCacheByPattern('admin:students:*');
    await delCacheByPattern('admin:dashboard:*');

    const accessToken = signToken(user);
    return sendSuccess(res, 201, 'Student registered and OTR generated successfully.', {
      accessToken,
      otrNumber,
      emailSentMessage: `Your permanent OTR ${otrNumber} has been sent to ${cleanEmail}.`,
      user,
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to register student.', error.message);
  }
}

export async function studentOtrLogin(req: Request, res: Response) {
  try {
    const { email, otrNumber } = req.body;
    if (!email || !otrNumber) {
      return sendError(res, 400, 'Email and OTR Number are required.');
    }

    const user = await UserModel.findOne({
      email: String(email).trim().toLowerCase(),
      otrNumber: String(otrNumber).trim().toUpperCase(),
      role: ROLE_TYPES.STUDENT,
      isDeleted: false,
    });

    if (!user) {
      return sendError(res, 401, 'Invalid Email or OTR Number.');
    }

    const accessToken = signToken(user);
    return sendSuccess(res, 200, 'Student logged in successfully.', { accessToken, user });
  } catch (error: any) {
    return sendError(res, 500, 'OTR login failed.', error.message);
  }
}

export async function adminLogin(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const user = await UserModel.findOne({
      email: String(email).trim().toLowerCase(),
      role: { $in: [ROLE_TYPES.SUPER_ADMIN, ROLE_TYPES.SUB_ADMIN] },
      isDeleted: false,
    });

    if (!user || !user.passwordHash) {
      return sendError(res, 401, 'Invalid admin credentials.');
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return sendError(res, 401, 'Invalid admin credentials.');
    }

    const accessToken = signToken(user);
    return sendSuccess(res, 200, 'Admin logged in successfully.', { accessToken, user });
  } catch (error: any) {
    return sendError(res, 500, 'Admin login failed.', error.message);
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
