import type { AdminModuleKey, UserRole } from './common.types';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  dateOfBirth?: string;
  enrollmentNumber?: string;
  city?: string;
  organization?: string;
  otrNumber?: string;
  categories?: string[];
  role: UserRole;
  allowedModules?: AdminModuleKey[];
  referralCode?: string;
  referredCount?: number;
  avatarUrl?: string;
}

export interface LoginRequest {
  identifier: string;
  password?: string;
  rememberMe?: boolean;
}

export interface SignUpRequest {
  name: string;
  email: string;
  mobile: string;
  dateOfBirth?: string;
  enrollmentNumber?: string;
  password?: string;
  city?: string;
  organization?: string;
  categories?: string[];
  referralCode?: string;
}

export interface SignUpResponse {
  user: AuthUser;
  otrNumber: string;
  emailSentMessage: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}
