import prisma from "@/lib/db";

export const suppliersDeleteRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.supplier.count({ where: { id } }).then((count) => count > 0);
  },

  countMovements(supplierId: number): Promise<number> {
    return prisma.stockMovement.count({ where: { supplierId } });
  },

  async delete(id: number): Promise<void> {
    await prisma.supplier.delete({ where: { id } });
  },
};
