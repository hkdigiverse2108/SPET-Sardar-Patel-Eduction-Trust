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
        passwordHash: await bcrypt.hash('Student@123', 10),
        mobile: '9876543210',
        city: 'Ahmedabad',
        organization: 'Sardar Patel Education Trust',
        otrNumber: 'OTR-UPSC-26-482910',
        enrollmentNumber: 'SPET-2026-0001',
        categories: ['UPSC', 'GPSC'],
        role: ROLE_TYPES.STUDENT,
        referralCode: 'SPET-AARAV26',
        referredCount: 4,
      },
    ]);
  }

  // Ensure existing seeded student has a password for unified login
  const seededStudent = await UserModel.findOne({ email: 'aarav.mehta@spet.edu.in' });
  if (seededStudent && !seededStudent.passwordHash) {
    seededStudent.passwordHash = await bcrypt.hash('Student@123', 10);
    if (!seededStudent.enrollmentNumber) {
      seededStudent.enrollmentNumber = 'SPET-2026-0001';
    }
    await seededStudent.save();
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
    await CourseModel.create([
      {
        title: 'UPSC & GPSC Indian Polity Foundation',
        categoryCode: 'UPSC',
        instructor: 'Prof. Rajeshwari Patel',
        description: 'Conceptual lectures covering Preamble, Fundamental Rights, and Parliament.',
        thumbnailColor: '#ea580c',
        lectures: [
          {
            title: '1. Preamble & Basic Structure Doctrine',
            durationMinutes: 38,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            description: 'Berubari Union, Kesavananda Bharati, and 42nd Amendment.',
            order: 1,
            completedByUserIds: [],
          },
          {
            title: '2. Fundamental Rights (Articles 12–35)',
            durationMinutes: 46,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            description: 'Writ jurisdiction, Right to Equality, and Golden Triangle of Articles 14, 19, and 21.',
            order: 2,
            completedByUserIds: [],
          },
          {
            title: '3. Parliamentary Procedures & Money Bills',
            durationMinutes: 42,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            description: 'Article 110 Money Bills vs Financial Bills, Joint Sitting, and Cut Motions.',
            order: 3,
            completedByUserIds: [],
          },
          {
            title: '4. Union Executive & Governor Powers',
            durationMinutes: 35,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
            description: 'Ordinance-making power, discretionary powers, and Centre-State relations.',
            order: 4,
            completedByUserIds: [],
          },
        ],
      },
      {
        title: 'GPSC Gujarat Heritage, Art & Culture',
        categoryCode: 'GPSC',
        instructor: 'Dr. Bhaveshbhai Desai',
        description: 'Targeted GPSC Class 1-2 & DySO module covering Solanki architecture, stepwells, and folk traditions.',
        thumbnailColor: '#111315',
        lectures: [
          {
            title: '1. Rani ki Vav & Solanki Temple Architecture',
            durationMinutes: 34,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            description: 'Modhera Sun Temple, Maru-Gurjara style, and UNESCO heritage stepwells.',
            order: 1,
            completedByUserIds: [],
          },
          {
            title: '2. Folk Dances, Fairs & Tribal Heritage of Gujarat',
            durationMinutes: 40,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
            description: 'Bhavai, Garba, Dangi Nritya, Tarnetar, and Bhavnath fairs.',
            order: 2,
            completedByUserIds: [],
          },
        ],
      },
    ]);
  } else {
    // Ensure existing Polity course has full playlist and GPSC course exists
    const polityCourse = await CourseModel.findOne({ title: 'UPSC & GPSC Indian Polity Foundation' });
    if (polityCourse && polityCourse.lectures.length < 4) {
      const existingTitles = new Set(polityCourse.lectures.map((l) => l.title));
      const extraLectures = [
        {
          title: '2. Fundamental Rights (Articles 12–35)',
          durationMinutes: 46,
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          description: 'Writ jurisdiction, Right to Equality, and Golden Triangle of Articles 14, 19, and 21.',
          order: 2,
          completedByUserIds: [],
        },
        {
          title: '3. Parliamentary Procedures & Money Bills',
          durationMinutes: 42,
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
          description: 'Article 110 Money Bills vs Financial Bills, Joint Sitting, and Cut Motions.',
          order: 3,
          completedByUserIds: [],
        },
        {
          title: '4. Union Executive & Governor Powers',
          durationMinutes: 35,
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
          description: 'Ordinance-making power, discretionary powers, and Centre-State relations.',
          order: 4,
          completedByUserIds: [],
        },
      ];
      for (const lec of extraLectures) {
        if (!existingTitles.has(lec.title)) {
          polityCourse.lectures.push(lec);
        }
      }
      await polityCourse.save();
    }

    const gpscCourseExists = await CourseModel.findOne({ title: 'GPSC Gujarat Heritage, Art & Culture' });
    if (!gpscCourseExists) {
      await CourseModel.create({
        title: 'GPSC Gujarat Heritage, Art & Culture',
        categoryCode: 'GPSC',
        instructor: 'Dr. Bhaveshbhai Desai',
        description: 'Targeted GPSC Class 1-2 & DySO module covering Solanki architecture, stepwells, and folk traditions.',
        thumbnailColor: '#111315',
        lectures: [
          {
            title: '1. Rani ki Vav & Solanki Temple Architecture',
            durationMinutes: 34,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            description: 'Modhera Sun Temple, Maru-Gurjara style, and UNESCO heritage stepwells.',
            order: 1,
            completedByUserIds: [],
          },
          {
            title: '2. Folk Dances, Fairs & Tribal Heritage of Gujarat',
            durationMinutes: 40,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
            description: 'Bhavai, Garba, Dangi Nritya, Tarnetar, and Bhavnath fairs.',
            order: 2,
            completedByUserIds: [],
          },
        ],
      });
    }
  }
}
