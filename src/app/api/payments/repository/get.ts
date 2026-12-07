import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ListPaymentsQuery } from "@/app/api/payments/types/get";

export const paymentsGetRepository = {
  findMany({ customerId, paymentDate, skip, take }: ListPaymentsQuery) {
    const where: Prisma.PaymentWhereInput = {};

    if (customerId !== undefined) where.customerId = customerId;
    if (paymentDate) where.paymentDate = paymentDate;

    return prisma.payment.findMany({
      where,
      orderBy: { paymentDate: "desc" },
      skip,
      take,
    });
  },
};
