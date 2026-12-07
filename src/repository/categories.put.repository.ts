import prisma from "@/lib/db";
import type { Category } from "@/app/api/categories/types/get";
import type { UpdateCategoryInput } from "@/types/categories.put.types";

export const categoriesPutRepository = {
    update(id: number, data: UpdateCategoryInput): Promise<Category> {
        return prisma.category.update({
            where: { id },
            data,
        });
    },
};
