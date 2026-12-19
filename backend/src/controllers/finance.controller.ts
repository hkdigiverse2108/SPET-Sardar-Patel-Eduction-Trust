import type { Request, Response } from 'express';
import { UserModel } from '../models/User.model';
import { ROLE_TYPES } from '../common/constants';
import { sendError, sendSuccess } from '../common/response';

const RATE_PER_STUDENT = 25;

export async function getMonthlyBillingSummary(_req: Request, res: Response) {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalActiveStudents, newStudentsThisMonth] = await Promise.all([
      UserModel.countDocuments({ role: ROLE_TYPES.STUDENT, isDeleted: false }),
      UserModel.countDocuments({
        role: ROLE_TYPES.STUDENT,
        isDeleted: false,
        createdAt: { $gte: startOfMonth },
      }),
    ]);

    const previousStudents = Math.max(0, totalActiveStudents - newStudentsThisMonth);
    const subtotal = totalActiveStudents * RATE_PER_STUDENT;
    const gstAmount = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + gstAmount;

    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });

    return sendSuccess(res, 200, 'Billing summary fetched', {
      partner: {
        name: 'HK Digiverse LLP',
        gstin: '24AABCH1234F1Z5',
        address: '402, Titanium City Center, Satellite, Ahmedabad, Gujarat - 380015',
      },
      client: {
        name: 'Sardar Patel Education Trust',
      },
      currentMonth: {
        monthKey,
        monthLabel,
        previousStudents,
        newStudents: newStudentsThisMonth,
        totalActiveStudents,
        ratePerStudent: RATE_PER_STUDENT,
        subtotal,
        gstAmount,
        totalAmount,
        invoiceNumber: `HKD-SPET-${monthKey}`,
      },
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to calculate billing summary.', error.message);
  }
}
