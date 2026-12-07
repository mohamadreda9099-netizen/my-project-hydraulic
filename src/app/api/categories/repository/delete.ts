import prisma from "@/lib/db";

export const categoriesDeleteRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.category
      .count({ where: { id } })
      .then((count) => count > 0);
  },

  countProducts(categoryId: number): Promise<number> {
    return prisma.product.count({ where: { categoryId } });
  },

  async delete(id: number): Promise<void> {
    await prisma.category.delete({ where: { id } });
  },
};