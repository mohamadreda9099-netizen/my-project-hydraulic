import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ListStockQuery } from "@/app/api/stock/types/get";

export const stockGetRepository = {
  findMany({ productId, locationId }: ListStockQuery) {
    const where: Prisma.StockWhereInput = {};

    if (productId !== undefined) where.productId = productId;
    if (locationId !== undefined) where.locationId = locationId;

    return prisma.stock.findMany({
      where,
      orderBy: [{ productId: "asc" }, { locationId: "asc" }],
    });
  },
};
