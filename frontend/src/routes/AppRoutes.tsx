import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { Loader } from '@/common/components/Loader';
import { useAuth } from '@/context/AuthContext';

const LoginPage = lazy(() =>
  import('@/modules/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const StudentLoginPage = lazy(() =>
  import('@/modules/auth/pages/StudentLoginPage').then((m) => ({ default: m.StudentLoginPage }))
);
const SignUpPage = lazy(() =>
  import('@/modules/auth/pages/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);

const AdminDashboardPage = lazy(() =>
  import('@/modules/admin/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminUsersPage = lazy(() =>
  import('@/modules/admin/pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/modules/admin/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminContestsPage = lazy(() =>
  import('@/modules/admin/pages/AdminContestsPage').then((m) => ({ default: m.AdminContestsPage }))
);
const AdminQuestionsPage = lazy(() =>
  import('@/modules/admin/pages/AdminQuestionsPage').then((m) => ({ default: m.AdminQuestionsPage }))
);
const AdminCoursesPage = lazy(() =>
  import('@/modules/admin/pages/AdminCoursesPage').then((m) => ({ default: m.AdminCoursesPage }))
);
const AdminFinancePage = lazy(() =>
  import('@/modules/admin/pages/AdminFinancePage').then((m) => ({ default: m.AdminFinancePage }))
);
const AdminSubAdminsPage = lazy(() =>
  import('@/modules/admin/pages/AdminSubAdminsPage').then((m) => ({ default: m.AdminSubAdminsPage }))
);

const StudentContestsPage = lazy(() =>
  import('@/modules/student/pages/StudentContestsPage').then((m) => ({ default: m.StudentContestsPage }))
);
const ExamInstructionPage = lazy(() =>
  import('@/modules/student/pages/ExamInstructionPage').then((m) => ({ default: m.ExamInstructionPage }))
);
const ExamQuestionPage = lazy(() =>
  import('@/modules/student/pages/ExamQuestionPage').then((m) => ({ default: m.ExamQuestionPage }))
);
const OverviewReportPage = lazy(() =>
  import('@/modules/student/pages/OverviewReportPage').then((m) => ({ default: m.OverviewReportPage }))
);
const SummaryReportPage = lazy(() =>
  import('@/modules/student/pages/SummaryReportPage').then((m) => ({ default: m.SummaryReportPage }))
);
const CompetitorAnalysisPage = lazy(() =>
  import('@/modules/student/pages/CompetitorAnalysisPage').then((m) => ({ default: m.CompetitorAnalysisPage }))
);
const SolutionScreenPage = lazy(() =>
  import('@/modules/student/pages/SolutionScreenPage').then((m) => ({ default: m.SolutionScreenPage }))
);
const MistakeMapReportPage = lazy(() =>
  import('@/modules/student/pages/MistakeMapReportPage').then((m) => ({ default: m.MistakeMapReportPage }))
);
const StudentCoursesPage = lazy(() =>
  import('@/modules/student/pages/StudentCoursesPage').then((m) => ({ default: m.StudentCoursesPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === 'student' ? '/student/contests' : '/admin/dashboard'}
      replace
    />
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader label="Loading module..." />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/student/login" element={<StudentLoginPage />} />
          <Route path="/student/signup" element={<SignUpPage />} />
          <Route path="/signup" element={<Navigate to="/student/signup" replace />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedPortal="admin">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="dashboard">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="users">
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="categories"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="categories">
                <AdminCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="contests"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="contests">
                <AdminContestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="questions"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="questions">
                <AdminQuestionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="courses">
                <AdminCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="finance"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="finance">
                <AdminFinancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="sub-admins"
            element={
              <ProtectedRoute allowedPortal="admin" requiredModule="sub_admins">
                <AdminSubAdminsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedPortal="student">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/student/contests" replace />} />
          <Route path="contests" element={<StudentContestsPage />} />
          <Route path="exam/:contestId/instructions" element={<ExamInstructionPage />} />
          <Route path="exam/:contestId/live" element={<ExamQuestionPage />} />
          <Route path="reports/overview" element={<OverviewReportPage />} />
          <Route path="reports/summary" element={<SummaryReportPage />} />
          <Route path="reports/competitor" element={<CompetitorAnalysisPage />} />
          <Route path="reports/solutions" element={<SolutionScreenPage />} />
          <Route path="reports/mistake-map" element={<MistakeMapReportPage />} />
          <Route path="courses" element={<StudentCoursesPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
