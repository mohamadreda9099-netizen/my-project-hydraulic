import prisma from "@/lib/db";

export const locationsGetRepository = {
  findAll() {
    return prisma.location.findMany({ orderBy: { id: "asc" } });
  },
};
