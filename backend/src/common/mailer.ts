import nodemailer from 'nodemailer';
import { ENV } from '../config/env';

export function isSmtpConfigured(): boolean {
  return Boolean(ENV.SMTP_HOST && ENV.SMTP_USER && ENV.SMTP_PASS);
}

function transporter() {
  return nodemailer.createTransport({
    host: ENV.SMTP_HOST,
    port: ENV.SMTP_PORT,
    secure: ENV.SMTP_PORT === 465,
    auth: { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendOtrVerificationEmail(params: {
  to: string;
  name: string;
  otrNumber: string;
  mobile: string;
  verifyUrl: string;
}): Promise<boolean> {
  if (!isSmtpConfigured()) return false;

  const name = escapeHtml(params.name);
  const otr = escapeHtml(params.otrNumber);
  const mobile = escapeHtml(params.mobile);
  const verifyUrl = params.verifyUrl;

  const text = [
    `Hello ${params.name},`,
    '',
    'Your One-Time Registration with Sardar Patel Education Trust is ready, but it stays locked until you confirm this email address.',
    '',
    `Your permanent OTR ID is: ${params.otrNumber}`,
    'Your password is the 10-digit mobile number you entered while registering. Use that mobile number as the password when you sign in. It is not shown again on the website.',
    '',
    'Confirm that this inbox is yours by opening the verification link below. The link works once and expires in 24 hours.',
    verifyUrl,
    '',
    'After verification, sign in at the SPET portal with your OTR ID (or this email) and your mobile number.',
    '',
    'If you did not create this account, ignore this message.',
    '',
    'Sardar Patel Education Trust',
    'support@spet.edu.in',
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,'Times New Roman',serif;color:#1c1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1ea;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffdf8;border:1px solid #e7e0d4;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background:#1c1917;padding:22px 28px;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#fdba74;">Sardar Patel Education Trust</div>
                <div style="margin-top:6px;font-size:22px;color:#fffaf3;">One-Time Registration</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 14px;font-size:16px;line-height:1.5;">Hello ${name},</p>
                <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403c;">
                  Your OTR account has been created.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#faf7f2;border:1px solid #e7e0d4;border-radius:12px;">
                  <tr>
                    <td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;">
                      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#78716c;">Your OTR ID</div>
                      <div style="margin-top:6px;font-size:20px;font-weight:700;letter-spacing:0.04em;color:#1c1917;user-select:all;-webkit-user-select:all;">${otr}</div>
                    </td>
                  </tr>
                </table>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:12px;background:#faf7f2;border:1px solid #e7e0d4;border-radius:12px;">
                  <tr>
                    <td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;">
                      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#78716c;">Your Mobile Number is Your Password</div>
                      <div style="margin-top:6px;font-size:20px;font-weight:700;letter-spacing:0.04em;color:#1c1917;user-select:all;-webkit-user-select:all;">${mobile}</div>
                    </td>
                  </tr>
                </table>
                <p style="margin:18px 0 0;font-size:15px;line-height:1.6;color:#44403c;">
                  Sign in with this OTR ID (or your email) and your mobile number.
                </p>
                <p style="margin:18px 0 0;font-size:15px;line-height:1.6;color:#44403c;">
                  Open the link below to verify your email:
                </p>
                <p style="margin:18px 0 0;">
                  <a href="${verifyUrl}" style="display:inline-block;background:#ea580c;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;padding:12px 18px;border-radius:10px;">Verify Email &amp; Sign In</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#78716c;">
                IT support: support@spet.edu.in
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    await transporter().sendMail({
      from: ENV.MAIL_FROM,
      to: params.to,
      subject: 'Verify your email — your SPET OTR ID is inside',
      text,
      html,
    });
    return true;
  } catch (err) {
    console.warn('[Mail] OTR verification email failed:', (err as Error).message);
    return false;
  }
}
