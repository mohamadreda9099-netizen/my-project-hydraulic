import prisma from "@/lib/db";

export const authAuthenticateRepository = {
  // the role is read from the database on every request, so a role change
  // (or a deleted user) takes effect immediately
  findUserById(id: number) {
    return prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  },
};
