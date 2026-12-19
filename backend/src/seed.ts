import bcrypt from 'bcryptjs';
import { UserModel } from './models/User.model';
import { CategoryModel } from './models/Category.model';
import { SubjectModel } from './models/Subject.model';
import { QuestionModel } from './models/Question.model';
import { ContestModel } from './models/Contest.model';
import { CourseModel } from './models/Course.model';
import { generateHourlySlots, ROLE_TYPES } from './common/constants';

export async function seedDatabase(): Promise<void> {
  const adminExists = await UserModel.findOne({ email: 'admin@spet.edu.in' });
  if (!adminExists) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await UserModel.create([
      {
        name: 'SPET Super Admin',
        email: 'admin@spet.edu.in',
        passwordHash: hash,
        role: ROLE_TYPES.SUPER_ADMIN,
        organization: 'Sardar Patel Education Trust',
        allowedModules: [
          'dashboard',
          'users',
          'categories',
          'contests',
          'questions',
          'courses',
          'finance',
          'sub_admins',
        ],
      },
      {
        name: 'Sneha Trivedi',
        email: 'sneha.content@spet.edu.in',
        passwordHash: hash,
        role: ROLE_TYPES.SUB_ADMIN,
        roleTitle: 'Content & Question Manager',
        organization: 'Sardar Patel Education Trust',
        allowedModules: ['dashboard', 'questions', 'courses', 'categories'],
      },
      {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@spet.edu.in',
        mobile: '9876543210',
        city: 'Ahmedabad',
        organization: 'Sardar Patel Education Trust',
        otrNumber: 'OTR-UPSC-26-482910',
        categories: ['UPSC', 'GPSC'],
        role: ROLE_TYPES.STUDENT,
        referralCode: 'SPET-AARAV26',
        referredCount: 4,
      },
    ]);
  }

  if ((await CategoryModel.countDocuments()) === 0) {
    await CategoryModel.insertMany([
      { name: 'UPSC Civil Services', code: 'UPSC', languages: ['en', 'hi'], isActive: true },
      { name: 'GPSC Class 1-2 & DySO', code: 'GPSC', languages: ['en', 'gu'], isActive: true },
      { name: 'UPSC + GPSC Combined', code: 'BOTH', languages: ['en', 'hi', 'gu'], isActive: true },
      { name: 'Other State PSC / SSC', code: 'OTHERS', languages: ['en'], isActive: true },
    ]);
  }

  if ((await SubjectModel.countDocuments()) === 0) {
    await SubjectModel.insertMany([
      {
        name: 'Indian Polity',
        categoryCode: 'BOTH',
        subTopics: ['Preamble', 'Fundamental Rights', 'Legislature', 'Executive'],
      },
      {
        name: 'Indian Economy',
        categoryCode: 'BOTH',
        subTopics: ['GDP & National Income', 'Monetary Policy', 'Fiscal Policy'],
      },
      {
        name: 'Gujarat Heritage & Culture',
        categoryCode: 'GPSC',
        subTopics: ['Architecture & Stepwells', 'Folk Dances & Fairs'],
      },
    ]);
  }

  if ((await QuestionModel.countDocuments()) === 0) {
    await QuestionModel.insertMany([
      {
        categoryCode: 'UPSC',
        subject: 'Indian Polity',
        subTopic: 'Preamble',
        questionType: 'statement',
        englishQuestion: {
          title: 'Consider the following statements regarding the Preamble of the Indian Constitution:',
          statements: [
            { id: 's1', label: 'Statement 1', text: 'The Preamble is part of the Constitution and amendable under Art 368.' },
            { id: 's2', label: 'Statement 2', text: 'In Berubari Union (1960), SC held Preamble is an integral part of the Constitution.' },
            { id: 's3', label: 'Statement 3', text: 'Socialist, Secular, and Integrity were added by the 42nd Amendment, 1976.' },
          ],
          options: [
            { key: 'A', text: '1 and 2 only' },
            { key: 'B', text: '1 and 3 only' },
            { key: 'C', text: '2 and 3 only' },
            { key: 'D', text: '1, 2 and 3' },
          ],
          answer: 'B',
          solution: 'Statement 1 & 3 are correct; Berubari Union (1960) held Preamble is NOT part of the Constitution.',
        },
        marks: 2,
        negativeMarks: 0.66,
      },
      {
        categoryCode: 'UPSC',
        subject: 'Indian Economy',
        subTopic: 'Monetary Policy',
        questionType: 'pair',
        englishQuestion: {
          title: 'Consider the following pairs of RBI Monetary Policy tools:',
          statements: [
            { id: 'p1', label: 'Pair 1', text: 'Increase in Repo Rate — Tightens liquidity' },
            { id: 'p2', label: 'Pair 2', text: 'Increase in CRR — Expands lending capacity' },
            { id: 'p3', label: 'Pair 3', text: 'OMO Sale of G-Secs — Absorbs excess liquidity' },
          ],
          options: [
            { key: 'A', text: 'Only one pair' },
            { key: 'B', text: 'Only two pairs' },
            { key: 'C', text: 'All three pairs' },
            { key: 'D', text: 'None' },
          ],
          answer: 'B',
          solution: 'Pairs 1 and 3 are correct. Increasing CRR reduces lending capacity.',
        },
        marks: 2,
        negativeMarks: 0.66,
      },
    ]);
  }

  if ((await ContestModel.countDocuments()) === 0) {
    const start = new Date();
    const end = new Date(Date.now() + 12 * 60 * 60 * 1000);
    await ContestModel.insertMany([
      {
        title: 'SPET All-Gujarat UPSC Prelims Mega Championship',
        type: 'mega',
        categoryCode: 'UPSC',
        subjects: ['Indian Polity', 'Indian Economy'],
        questionCount: 10,
        durationMinutes: 15,
        positiveMarks: 2,
        negativeMarks: 0.66,
        stackNumber: 5,
        entryFee: 25,
        prizePerStudent: 25,
        maxParticipants: 1000,
        ranks: [
          { startPlace: 1, endPlace: 1, price: 5000 },
          { startPlace: 2, endPlace: 2, price: 3000 },
        ],
        slots: generateHourlySlots(start, end),
        startDate: start,
        endDate: end,
        isAutoGenerated: false,
        status: 'ongoing',
      },
      {
        title: 'Head-to-Head: Indian Polity Sprint (1v1)',
        type: 'head_to_head',
        categoryCode: 'UPSC',
        subjects: ['Indian Polity'],
        questionCount: 5,
        durationMinutes: 10,
        maxParticipants: 2,
        startDate: start,
        endDate: end,
        isAutoGenerated: true,
        status: 'ongoing',
      },
    ]);
  }

  if ((await CourseModel.countDocuments()) === 0) {
    await CourseModel.create({
      title: 'UPSC & GPSC Indian Polity Foundation',
      categoryCode: 'UPSC',
      instructor: 'Prof. Rajeshwari Patel',
      description: 'Conceptual lectures covering Preamble, Fundamental Rights, and Parliament.',
      thumbnailColor: '#4f46e5',
      lectures: [
        {
          title: '1. Preamble & Basic Structure Doctrine',
          durationMinutes: 38,
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          description: 'Berubari Union, Kesavananda Bharati, and 42nd Amendment.',
          order: 1,
          completedByUserIds: [],
        },
      ],
    });
  }
}
