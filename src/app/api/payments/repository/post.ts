import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { PaymentMethod } from "@/app/generated/prisma/enums";
import { BadRequestError } from "@/lib/errors";

export interface NewPayment {
  customerId: number;
  saleId: number | null;
  amount: Prisma.Decimal;
  method: PaymentMethod;
  userId: number;
}

export const paymentsPostRepository = {
  customerExists(id: number): Promise<boolean> {
    return prisma.customer.count({ where: { id } }).then((count) => count > 0);
  },

  findSale(id: number) {
    return prisma.sale.findUnique({
      where: { id },
      select: { id: true, customerId: true },
    });
  },

  // Reduces the customer balance (and the sale remaining when the payment is linked
  // to a sale) and saves the payment in ONE transaction.
  // The "enough balance" condition is part of the UPDATE itself, so it is safe
  // even when two payments arrive at the same time.
  createPayment(payment: NewPayment) {
    return prisma.$transaction(async (tx) => {
      const customer = await tx.customer.updateMany({
        where: { id: payment.customerId, balance: { gte: payment.amount } },
        data: { balance: { decrement: payment.amount } },
      });
      if (customer.count === 0) {
        throw new BadRequestError("The payment is greater than the customer balance");
      }

      if (payment.saleId !== null) {
        const sale = await tx.sale.updateMany({
          where: {
            id: payment.saleId,
            customerId: payment.customerId,
            remaining: { gte: payment.amount },
          },
          data: {
            remaining: { decrement: payment.amount },
            paidAmount: { increment: payment.amount },
          },
        });
        if (sale.count === 0) {
          throw new BadRequestError(
            "The payment is greater than what is still remaining on the sale",
          );
        }
      }

      return tx.payment.create({
        data: {
          customerId: payment.customerId,
          saleId: payment.saleId,
          amount: payment.amount,
          method: payment.method,
          userId: payment.userId,
        },
      });
    });
  },
};
