export type AuthRole = {
  id: string;
  code: string;
  name: string;
  description: string;
};

export type AuthUser = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
  roles: AuthRole[];
};

export const AUTH_COOKIE_NAME = "petra_access_token";
