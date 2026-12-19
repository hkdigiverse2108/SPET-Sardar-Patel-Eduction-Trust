const NAMESPACE = 'spet_ed_portal_v1';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: `${NAMESPACE}_access_token`,
  REFRESH_TOKEN: `${NAMESPACE}_refresh_token`,
  AUTH_USER: `${NAMESPACE}_auth_user`,
  THEME_MODE: `${NAMESPACE}_theme_mode`,
  SIDEBAR_COLLAPSED: `${NAMESPACE}_sidebar_collapsed`,
  DEMO_STORE: `${NAMESPACE}_demo_store`,
} as const;
