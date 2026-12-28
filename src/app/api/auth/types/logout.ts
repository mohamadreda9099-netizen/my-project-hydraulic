// POST /auth/logout  (no body, the token comes from the Authorization header)
export interface LogoutResponse {
  message: string;
}
