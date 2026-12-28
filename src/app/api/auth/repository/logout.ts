import prisma from "@/lib/db";

export const authLogoutRepository = {
  // saves the token id so the token cannot be used again
  async revokeToken(jti: string, expiresAt: Date) {
    await prisma.revokedToken.upsert({
      where: { jti },
      create: { jti, expiresAt },
      update: {},
    });
  },

  // a revoked token that already expired is useless, so we can forget it
  async deleteExpired() {
    await prisma.revokedToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  },

  async isRevoked(jti: string): Promise<boolean> {
    const found = await prisma.revokedToken.findUnique({ where: { jti }, select: { id: true } });
    return found !== null;
  },
};
