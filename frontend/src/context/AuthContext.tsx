import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import apiClient from '@/common/api/apiClient';
import { ENDPOINTS } from '@/common/api/endpoints';
import { tokenStorage } from '@/common/storage/tokenStorage';
import type {
  AuthUser,
  LoginRequest,
  OtrLoginRequest,
  SignUpRequest,
  SignUpResponse,
} from '@/common/types/auth.types';
import type { AdminModuleKey } from '@/common/types/common.types';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loginAdmin: (payload: LoginRequest) => Promise<AuthUser>;
  loginStudentOtr: (payload: OtrLoginRequest) => Promise<AuthUser>;
  signUpStudent: (payload: SignUpRequest) => Promise<SignUpResponse>;
  logout: () => void;
  hasModuleAccess: (moduleKey: AdminModuleKey) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapBackendUser(raw: any): AuthUser {
  return {
    id: raw._id || raw.id,
    name: raw.name,
    email: raw.email,
    mobile: raw.mobile,
    city: raw.city,
    organization: raw.organization,
    otrNumber: raw.otrNumber,
    categories: raw.categories,
    role: raw.role,
    allowedModules: raw.allowedModules,
    referralCode: raw.referralCode,
    referredCount: raw.referredCount,
    avatarUrl: raw.avatarUrl,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => tokenStorage.getUser());

  const loginAdmin = useCallback(async (payload: LoginRequest): Promise<AuthUser> => {
    const res = await apiClient.post(ENDPOINTS.AUTH.LOGIN, payload);
    const { accessToken, user: rawUser } = res.data.data;
    const authUser = mapBackendUser(rawUser);

    tokenStorage.setAccessToken(accessToken);
    tokenStorage.setUser(authUser);
    setUser(authUser);
    return authUser;
  }, []);

  const loginStudentOtr = useCallback(async (payload: OtrLoginRequest): Promise<AuthUser> => {
    const res = await apiClient.post(ENDPOINTS.AUTH.OTR_LOGIN, payload);
    const { accessToken, user: rawUser } = res.data.data;
    const authUser = mapBackendUser(rawUser);

    tokenStorage.setAccessToken(accessToken);
    tokenStorage.setUser(authUser);
    setUser(authUser);
    return authUser;
  }, []);

  const signUpStudent = useCallback(async (payload: SignUpRequest): Promise<SignUpResponse> => {
    const res = await apiClient.post(ENDPOINTS.AUTH.SIGNUP, payload);
    const { accessToken, otrNumber, emailSentMessage, user: rawUser } = res.data.data;
    const authUser = mapBackendUser(rawUser);

    tokenStorage.setAccessToken(accessToken);
    tokenStorage.setUser(authUser);
    setUser(authUser);

    return {
      user: authUser,
      otrNumber,
      emailSentMessage,
    };
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clearAuth();
    setUser(null);
  }, []);

  const hasModuleAccess = useCallback(
    (moduleKey: AdminModuleKey) => {
      if (!user) return false;
      if (user.role === 'super_admin') return true;
      if (user.role === 'sub_admin') {
        return user.allowedModules?.includes(moduleKey) ?? false;
      }
      return false;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loginAdmin,
        loginStudentOtr,
        signUpStudent,
        logout,
        hasModuleAccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
