import { Router } from 'express';
import { authenticate, authorizeModule, authorizeRoles } from '../middleware/auth.middleware';
import uploadRoutes from './upload.routes';
import {
  forgotPassword,
  getMe,
  login,
  studentSignUp,
  verifyEmail,
} from '../controllers/auth.controller';
import {
  createCategory,
  createSubject,
  createSubAdmin,
  deleteStudent,
  getDashboardOverview,
  listCategories,
  listStudents,
  listSubAdmins,
  listSubjects,
  toggleCategory,
  updateSubAdminPermissions,
} from '../controllers/admin.controller';
import {
  aiParseQuestion,
  createQuestion,
  deleteQuestion,
  listQuestions,
  updateQuestion,
} from '../controllers/question.controller';
import { createContest, joinContest, listContests } from '../controllers/contest.controller';
import {
  getExamReports,
  getMistakeMapReport,
  listMyQaAttempts,
  startQaAttempt,
  submitQaAttempt,
  updateWhyFalse,
} from '../controllers/qa.controller';
import {
  addLecture,
  createCourse,
  deleteLecture,
  listCourses,
  toggleLectureComplete,
  updateLecture,
} from '../controllers/course.controller';
import { getMonthlyBillingSummary } from '../controllers/finance.controller';

const router = Router();

// Unified Auth & OTR
router.post('/auth/signup', studentSignUp);
router.post('/auth/verify-email', verifyEmail);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.get('/auth/me', authenticate, getMe);

// Folder-based Upload (No Base64)
router.use('/upload', uploadRoutes);

// Public / Student Categories & Subjects
router.get('/categories', listCategories);
router.get('/subjects', listSubjects);

// Admin Endpoints
router.get('/admin/dashboard/overview', authenticate, authorizeModule('dashboard'), getDashboardOverview);
router.get('/admin/students', authenticate, authorizeModule('users'), listStudents);
router.delete('/admin/students/:id', authenticate, authorizeModule('users'), deleteStudent);
router.get('/admin/categories', authenticate, authorizeModule('categories'), listCategories);
router.post('/admin/categories', authenticate, authorizeModule('categories'), createCategory);
router.patch('/admin/categories/:id/toggle', authenticate, authorizeModule('categories'), toggleCategory);
router.get('/admin/subjects', authenticate, authorizeModule('categories'), listSubjects);
router.post('/admin/subjects', authenticate, authorizeModule('categories'), createSubject);
router.get('/admin/sub-admins', authenticate, authorizeRoles('super_admin'), listSubAdmins);
router.post('/admin/sub-admins', authenticate, authorizeRoles('super_admin'), createSubAdmin);
router.patch(
  '/admin/sub-admins/:id/permissions',
  authenticate,
  authorizeRoles('super_admin'),
  updateSubAdminPermissions
);

// Questions & AI Parser
router.get('/admin/questions', authenticate, authorizeModule('questions'), listQuestions);
router.post('/admin/questions', authenticate, authorizeModule('questions'), createQuestion);
router.put('/admin/questions/:id', authenticate, authorizeModule('questions'), updateQuestion);
router.delete('/admin/questions/:id', authenticate, authorizeModule('questions'), deleteQuestion);
router.post('/admin/questions/ai-parse', authenticate, authorizeModule('questions'), aiParseQuestion);

// Contests
router.get('/contests', authenticate, listContests);
router.post('/admin/contests', authenticate, authorizeModule('contests'), createContest);
router.post('/contests/:id/join', authenticate, joinContest);

// QA & Reports (BEF Parity)
router.get('/qa/my-attempts', authenticate, listMyQaAttempts);
router.post('/qa/start', authenticate, startQaAttempt);
router.post('/qa/submit', authenticate, submitQaAttempt);
router.get('/qa/report/:qaId', authenticate, getExamReports);
router.patch('/qa/why-false', authenticate, updateWhyFalse);
router.get('/qa/mistake-map/:qaId', authenticate, getMistakeMapReport);

// Courses & Lectures
router.get('/courses', authenticate, listCourses);
router.post('/admin/courses', authenticate, authorizeModule('courses'), createCourse);
router.post('/admin/courses/:courseId/lectures', authenticate, authorizeModule('courses'), addLecture);
router.put('/admin/courses/:courseId/lectures/:lectureId', authenticate, authorizeModule('courses'), updateLecture);
router.delete('/admin/courses/:courseId/lectures/:lectureId', authenticate, authorizeModule('courses'), deleteLecture);
router.post('/courses/:courseId/lectures/:lectureId/complete', authenticate, toggleLectureComplete);

// Finance & White-Label Billing
router.get('/admin/finance/billing', authenticate, authorizeModule('finance'), getMonthlyBillingSummary);

export default router;
