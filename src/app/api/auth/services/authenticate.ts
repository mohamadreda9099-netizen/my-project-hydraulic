import { getBearerToken, verifyToken } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/errors";
import { userRoleToApi, type ApiRole } from "@/lib/serialize";
import { authAuthenticateRepository } from "@/app/api/auth/repository/authenticate";
import { authLogoutRepository } from "@/app/api/auth/repository/logout";

export interface Authenticated {
  userId: number;
  role: ApiRole;
  jti: string;
  exp: number;
}

// Used by every protected route: valid token, not expired, not logged out,
// and the user still exists. Also returns the user's role (for authorization).
export async function authenticate(request: Request): Promise<Authenticated> {
  const payload = verifyToken(getBearerToken(request));
  if (await authLogoutRepository.isRevoked(payload.jti)) {
    throw new UnauthorizedError("Token has been logged out");
  }

  const user = await authAuthenticateRepository.findUserById(payload.userId);
  if (!user) throw new UnauthorizedError("User no longer exists");

  return {
    userId: user.id,
    role: userRoleToApi[user.role],
    jti: payload.jti,
    exp: payload.exp,
  };
}
