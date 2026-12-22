export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    FORGOT_PASSWORD: '/auth/forgot-password',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  DASHBOARD: {
    OVERVIEW: '/admin/dashboard/overview',
  },
  CATEGORIES: {
    LIST: '/admin/categories',
    CREATE: '/admin/categories',
    UPDATE: (id: string) => `/admin/categories/${id}`,
  },
  USERS: {
    LIST: '/admin/students',
    DETAIL: (id: string) => `/admin/students/${id}`,
    SUB_ADMINS: '/admin/sub-admins',
    UPDATE_PERMISSIONS: (id: string) => `/admin/sub-admins/${id}/permissions`,
  },
  CONTESTS: {
    LIST: '/contests',
    DETAIL: (id: string) => `/contests/${id}`,
    CREATE: '/admin/contests',
    JOIN: (id: string) => `/contests/${id}/join`,
    SUBMIT: (id: string) => `/contests/${id}/submit`,
  },
  QUESTIONS: {
    LIST: '/admin/questions',
    CREATE: '/admin/questions',
    AI_PARSE: '/admin/questions/ai-parse',
    SUBJECTS: '/admin/subjects',
  },
  COURSES: {
    LIST: '/courses',
    CREATE: '/admin/courses',
    ADD_LECTURE: (courseId: string) => `/admin/courses/${courseId}/lectures`,
    COMPLETE_LECTURE: (courseId: string, lectureId: string) =>
      `/courses/${courseId}/lectures/${lectureId}/complete`,
  },
  FINANCE: {
    BILLING_SUMMARY: '/admin/finance/billing',
    GENERATE_INVOICE: '/admin/finance/invoice',
  },
} as const;
