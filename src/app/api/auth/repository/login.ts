import prisma from "@/lib/db";

export const authLoginRepository = {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: {
        id: true, name: true, email: true, role: true, createdAt: true, passwordHash: true,
      },
    });
  },
};
