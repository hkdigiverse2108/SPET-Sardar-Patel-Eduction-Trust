import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { AdminModuleKey } from '@/common/types/common.types';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedPortal?: 'admin' | 'student';
  requiredModule?: AdminModuleKey;
}

export function ProtectedRoute({
  children,
  allowedPortal,
  requiredModule,
}: ProtectedRouteProps) {
  const { isAuthenticated, user, hasModuleAccess } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={allowedPortal === 'student' ? '/student/login' : '/login'}
        replace
      />
    );
  }

  if (allowedPortal === 'admin' && user.role === 'student') {
    return <Navigate to="/student/contests" replace />;
  }

  if (allowedPortal === 'student' && user.role !== 'student') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (requiredModule && !hasModuleAccess(requiredModule)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}
