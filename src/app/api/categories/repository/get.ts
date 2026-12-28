import prisma from "@/lib/db";
import type { Category } from "@/app/generated/prisma/client";

export const categoriesGetRepository = {
  findAll(): Promise<Category[]> {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
    });
  },

  findById(id: number): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { id },
    });
  },
};