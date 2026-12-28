import prisma from "@/lib/db";

export const customersDeleteRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.customer.count({ where: { id } }).then((count) => count > 0);
  },

  countSales(customerId: number): Promise<number> {
    return prisma.sale.count({ where: { customerId } });
  },

  countPayments(customerId: number): Promise<number> {
    return prisma.payment.count({ where: { customerId } });
  },

  async delete(id: number): Promise<void> {
    await prisma.customer.delete({ where: { id } });
  },
};
