import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import {
  saleInclude,
  type ListSalesQuery,
} from "@/app/api/sales/types/get";

export const salesGetRepository = {
  findMany({ customerId, unpaid, saleDate, skip, take }: ListSalesQuery) {
    const where: Prisma.SaleWhereInput = {};

    if (customerId !== undefined) where.customerId = customerId;
    if (unpaid === true) where.remaining = { gt: 0 };
    if (unpaid === false) where.remaining = { equals: 0 };
    if (saleDate) where.saleDate = saleDate;

    return prisma.sale.findMany({
      where,
      include: saleInclude,
      orderBy: { saleDate: "desc" },
      skip,
      take,
    });
  },

  findById(id: number) {
    return prisma.sale.findUnique({
      where: { id },
      include: saleInclude,
    });
  },
};
