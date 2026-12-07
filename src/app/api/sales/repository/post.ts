import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { DiscountType } from "@/app/generated/prisma/enums";
import { decrementStock } from "@/lib/stock-ops";
import { saleInclude } from "@/app/api/sales/types/get";

export interface NewSale {
  customerId: number | null;
  userId: number;
  subtotal: Prisma.Decimal;
  discountType: DiscountType | null;
  discountValue: Prisma.Decimal;
  total: Prisma.Decimal;
  paidAmount: Prisma.Decimal;
  remaining: Prisma.Decimal;
  items: {
    productId: number;
    locationId: number;
    quantity: Prisma.Decimal;
    unitPrice: Prisma.Decimal;
    lineTotal: Prisma.Decimal;
  }[];
  // total quantity to take out per product + location (already merged and sorted)
  deductions: {
    productId: number;
    locationId: number;
    quantity: Prisma.Decimal;
  }[];
}

export const salesPostRepository = {
  findProducts(ids: number[]) {
    return prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, price: true },
    });
  },

  countLocations(ids: number[]): Promise<number> {
    return prisma.location.count({ where: { id: { in: ids } } });
  },

  customerExists(id: number): Promise<boolean> {
    return prisma.customer.count({ where: { id } }).then((count) => count > 0);
  },

  // Saves the sale, takes the stock out and adds the debt to the customer
  // in ONE transaction: if anything fails nothing is saved.
  createSale(sale: NewSale) {
    return prisma.$transaction(async (tx) => {
      for (const deduction of sale.deductions) {
        await decrementStock(
          tx,
          deduction.productId,
          deduction.locationId,
          deduction.quantity,
        );
      }

      const created = await tx.sale.create({
        data: {
          customerId: sale.customerId,
          userId: sale.userId,
          subtotal: sale.subtotal,
          discountType: sale.discountType,
          discountValue: sale.discountValue,
          total: sale.total,
          paidAmount: sale.paidAmount,
          remaining: sale.remaining,
          items: {
            create: sale.items.map((item) => ({
              productId: item.productId,
              locationId: item.locationId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          },
        },
        include: saleInclude,
      });

      if (sale.customerId !== null && sale.remaining.gt(0)) {
        await tx.customer.update({
          where: { id: sale.customerId },
          data: { balance: { increment: sale.remaining } },
        });
      }

      return created;
    });
  },
};
