import type { AdminModuleKey, UserRole } from './common.types';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile?: string;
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
  email: string;
  password: string;
}

export interface OtrLoginRequest {
  email: string;
  otrNumber: string;
}

export interface SignUpRequest {
  name: string;
  mobile: string;
  city: string;
  email: string;
  organization: string;
  categories: string[];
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
