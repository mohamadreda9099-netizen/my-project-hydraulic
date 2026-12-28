import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ListCustomersQuery } from "@/app/api/customers/types/get";
import { saleInclude } from "@/app/api/sales/types/get";

export const customersGetRepository = {
  findMany({ hasDebt, search, skip, take }: ListCustomersQuery) {
    const where: Prisma.CustomerWhereInput = {};

    if (hasDebt === true) where.balance = { gt: 0 };
    if (hasDebt === false) where.balance = { equals: 0 };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    return prisma.customer.findMany({
      where,
      orderBy: { id: "asc" },
      skip,
      take,
    });
  },

  findById(id: number) {
    return prisma.customer.findUnique({ where: { id } });
  },

  // what this customer bought
  findSales(customerId: number) {
    return prisma.sale.findMany({
      where: { customerId },
      include: saleInclude,
      orderBy: { saleDate: "desc" },
    });
  },

  // what this customer paid
  findPayments(customerId: number) {
    return prisma.payment.findMany({
      where: { customerId },
      orderBy: { paymentDate: "desc" },
    });
  },
};
