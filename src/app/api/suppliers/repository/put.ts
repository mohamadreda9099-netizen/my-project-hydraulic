import prisma from "@/lib/db";
import type { UpdateSupplierInput } from "@/app/api/suppliers/types/put";

export const suppliersPutRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.supplier.count({ where: { id } }).then((count) => count > 0);
  },

  update(id: number, input: UpdateSupplierInput) {
    return prisma.supplier.update({
      where: { id },
      data: {
        name: input.name,
        phone: input.phone || null,
        email: input.email,
      },
    });
  },
};
