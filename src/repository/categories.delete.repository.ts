import prisma from "@/lib/db";

export const categoriesDeleteRepository = {
    countProducts(categoryId: number): Promise<number> {
        return prisma.product.count({
            where: { categoryId },
        });
    },

    async delete(categoryId: number): Promise<void> {
        await prisma.category.delete({
            where: { id: categoryId },
        });
    },
};
