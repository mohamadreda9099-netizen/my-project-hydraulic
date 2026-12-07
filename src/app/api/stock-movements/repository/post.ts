import prisma from "@/lib/db";
import { Prisma } from "@/app/generated/prisma/client";
import type { MovementType } from "@/app/generated/prisma/enums";
import { decrementStock, incrementStock } from "@/lib/stock-ops";

export interface NewStockMovement {
  productId: number;
  type: MovementType;
  quantity: number;
  fromLocationId: number | null;
  toLocationId: number | null;
  supplierId: number | null;
  userId: number;
}

export const stockMovementsPostRepository = {
  productExists(id: number): Promise<boolean> {
    return prisma.product.count({ where: { id } }).then((count) => count > 0);
  },

  supplierExists(id: number): Promise<boolean> {
    return prisma.supplier.count({ where: { id } }).then((count) => count > 0);
  },

  countLocations(ids: number[]): Promise<number> {
    return prisma.location.count({ where: { id: { in: ids } } });
  },

  // Moves the stock and saves the movement in ONE transaction:
  // if anything fails (for example not enough stock) nothing is saved.
  createWithStockUpdate(data: NewStockMovement) {
    const quantity = new Prisma.Decimal(data.quantity).toDecimalPlaces(3);

    return prisma.$transaction(async (tx) => {
      if (data.fromLocationId !== null) {
        await decrementStock(tx, data.productId, data.fromLocationId, quantity);
      }
      if (data.toLocationId !== null) {
        await incrementStock(tx, data.productId, data.toLocationId, quantity);
      }

      return tx.stockMovement.create({
        data: {
          productId: data.productId,
          type: data.type,
          quantity,
          fromLocationId: data.fromLocationId,
          toLocationId: data.toLocationId,
          supplierId: data.supplierId,
          userId: data.userId,
        },
      });
    });
  },
};
