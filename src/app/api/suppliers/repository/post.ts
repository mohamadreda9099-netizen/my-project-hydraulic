import prisma from "@/lib/db";
import type { CreateSupplierInput } from "@/app/api/suppliers/types/post";

export const suppliersPostRepository = {
  create(input: CreateSupplierInput) {
    return prisma.supplier.create({
      data: {
        name: input.name,
        phone: input.phone || null,
        email: input.email,
      },
    });
  },
};
