import config from "@/config";
import { UnauthorizedError } from "@/lib/errors";
import { userRoleToApi } from "@/lib/serialize";
import { createToken, hashPassword, verifyPassword } from "@/lib/auth";
import { authLoginRepository } from "@/app/api/auth/repository/login";
import type { LoginInput, LoginResponse } from "@/app/api/auth/types/login";

// compared when the email does not exist, so both failures take the same time
const DUMMY_HASH = hashPassword("dummy-password");

export const authLoginService = {
  async login(input: LoginInput): Promise<LoginResponse> {
    const user = await authLoginRepository.findUserByEmail(input.email);
    const ok = verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);

    // same message for "no such email" and "wrong password"
    if (!user || !ok) throw new UnauthorizedError("Invalid email or password");

    return {
      token: createToken(user.id),
      expires_in: config.auth.tokenExpiresInSeconds,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: userRoleToApi[user.role],
        created_at: user.createdAt.toISOString(),
      },
    };
  },
};
