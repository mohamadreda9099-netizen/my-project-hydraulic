import prisma from "@/lib/db";
import type { UpdateCustomerInput } from "@/app/api/customers/types/put";

export const customersPutRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.customer.count({ where: { id } }).then((count) => count > 0);
  },

  // only name and phone: the balance is changed by sales and payments
  update(id: number, input: UpdateCustomerInput) {
    return prisma.customer.update({
      where: { id },
      data: {
        name: input.name,
        phone: input.phone || null,
      },
    });
  },
};
