// What is saved inside the login token (JWT)
export interface TokenPayload {
  userId: number; // who logged in
  jti: string; // unique id of this token (used to cancel it on logout)
  iat: number; // issued at (seconds)
  exp: number; // expires at (seconds)
}

export interface AppConfig {
  isDev: boolean;
  logDir: string;
  auth: {
    jwtSecret: string;
    tokenExpiresInSeconds: number;
  };
}
