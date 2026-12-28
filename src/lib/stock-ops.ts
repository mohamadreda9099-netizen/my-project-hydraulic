import type { Prisma } from "@/app/generated/prisma/client";
import { ConflictError } from "@/lib/errors";

type Tx = Prisma.TransactionClient;

// Takes `quantity` out of one location. Must run inside prisma.$transaction.
// The condition (quantity >= requested) is part of the UPDATE itself, so two
// requests at the same time can never take the same stock twice.
export async function decrementStock(
  tx: Tx,
  productId: number,
  locationId: number,
  quantity: Prisma.Decimal,
): Promise<void> {
  const result = await tx.stock.updateMany({
    where: { productId, locationId, quantity: { gte: quantity } },
    data: { quantity: { decrement: quantity } },
  });

  if (result.count === 0) {
    throw new ConflictError(
      `Not enough stock for product ${productId} in location ${locationId}`,
    );
  }
}

// Adds `quantity` to a location (creates the stock row when it does not exist yet).
export async function incrementStock(
  tx: Tx,
  productId: number,
  locationId: number,
  quantity: Prisma.Decimal,
): Promise<void> {
  await tx.stock.upsert({
    where: { productId_locationId: { productId, locationId } },
    create: { productId, locationId, quantity },
    update: { quantity: { increment: quantity } },
  });
}
