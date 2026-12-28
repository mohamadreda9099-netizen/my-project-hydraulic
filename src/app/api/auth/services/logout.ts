import { authLogoutRepository } from "@/app/api/auth/repository/logout";
import type { AuthContext } from "@/lib/with-auth";
import type { LogoutResponse } from "@/app/api/auth/types/logout";

export const authLogoutService = {
  // logout token: the token is saved as revoked until it would have expired anyway
  async logout(auth: AuthContext): Promise<LogoutResponse> {
    await authLogoutRepository.revokeToken(auth.jti, new Date(auth.exp * 1000));
    await authLogoutRepository.deleteExpired();
    return { message: "Logged out" };
  },
};
