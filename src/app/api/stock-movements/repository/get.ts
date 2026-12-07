import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ListStockMovementsQuery } from "@/app/api/stock-movements/types/get";

export const stockMovementsGetRepository = {
  findMany({ productId, type, movementDate, skip, take }: ListStockMovementsQuery) {
    const where: Prisma.StockMovementWhereInput = {};

    if (productId !== undefined) where.productId = productId;
    if (type !== undefined) where.type = type;
    if (movementDate) where.movementDate = movementDate;

    return prisma.stockMovement.findMany({
      where,
      orderBy: { movementDate: "desc" },
      skip,
      take,
    });
  },
};
