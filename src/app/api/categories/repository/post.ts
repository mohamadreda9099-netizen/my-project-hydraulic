import prisma from "@/lib/db";
import type { Category } from "@/app/generated/prisma/client";
import type { CreateCategoryInput } from "@/app/api/categories/types/post";

export const categoriesPostRepository = {
  create(data: CreateCategoryInput): Promise<Category> {
    return prisma.category.create({ data });
  },
};