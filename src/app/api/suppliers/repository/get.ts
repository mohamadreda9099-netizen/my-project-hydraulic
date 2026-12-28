import prisma from "@/lib/db";

export const suppliersGetRepository = {
  findAll() {
    return prisma.supplier.findMany({ orderBy: { name: "asc" } });
  },

  findById(id: number) {
    return prisma.supplier.findUnique({ where: { id } });
  },

  // goods received from this supplier
  findMovements(supplierId: number) {
    return prisma.stockMovement.findMany({
      where: { supplierId },
      orderBy: { movementDate: "desc" },
    });
  },
};
