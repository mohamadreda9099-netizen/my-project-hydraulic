import prisma from "@/lib/db";

export const productsDeleteRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.product.count({ where: { id } }).then((count) => count > 0);
  },

  countMovements(productId: number): Promise<number> {
    return prisma.stockMovement.count({ where: { productId } });
  },

  countSaleItems(productId: number): Promise<number> {
    return prisma.saleItem.count({ where: { productId } });
  },

  // stock rows that still hold something
  countStockInUse(productId: number): Promise<number> {
    return prisma.stock.count({ where: { productId, quantity: { gt: 0 } } });
  },

  // empty stock rows must go first, otherwise the foreign key blocks the delete
  async deleteWithStock(id: number): Promise<void> {
    await prisma.$transaction([
      prisma.stock.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } }),
    ]);
  },
};
