import prisma from "@/lib/db";
import type { Category } from "@/app/api/categories/types/get";
import type { UpdateCategoryInput } from "@/app/api/categories/types/put";

export const categoriesPutRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.category
      .count({ where: { id } })
      .then((count) => count > 0);
  },

  update(id: number, data: UpdateCategoryInput): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data,
    });
  },
};