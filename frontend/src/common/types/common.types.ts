export type CommonStatus = 'active' | 'inactive' | 'pending' | 'completed';

export type ThemeMode = 'light' | 'dark';

export type UserRole = 'super_admin' | 'sub_admin' | 'student';

export type AdminModuleKey =
  | 'dashboard'
  | 'users'
  | 'categories'
  | 'contests'
  | 'questions'
  | 'courses'
  | 'finance'
  | 'sub_admins';

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}
