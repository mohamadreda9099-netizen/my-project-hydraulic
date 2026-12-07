import { Prisma } from "@/app/generated/prisma/client";
import { BadRequestError, NotFoundError } from "@/lib/errors";
import { paymentMethodFromApi } from "@/lib/serialize";
import { paymentsPostRepository } from "@/app/api/payments/repository/post";
import { toPaymentDto } from "@/app/api/payments/types/get";
import type {
  CreatePaymentInput,
  CreatePaymentResponse,
} from "@/app/api/payments/types/post";

export const paymentsPostService = {
  // POST /payments
  async create(
    input: CreatePaymentInput,
    userId: number,
  ): Promise<CreatePaymentResponse> {
    const customerExists = await paymentsPostRepository.customerExists(input.customer_id);
    if (!customerExists) throw new NotFoundError("Customer not found");

    const saleId = input.sale_id ?? null;
    if (saleId !== null) {
      const sale = await paymentsPostRepository.findSale(saleId);
      if (!sale) throw new NotFoundError("Sale not found");
      if (sale.customerId !== input.customer_id) {
        throw new BadRequestError("This sale does not belong to the customer");
      }
    }

    // throws 400 when the amount is more than the customer owes
    const payment = await paymentsPostRepository.createPayment({
      customerId: input.customer_id,
      saleId,
      amount: new Prisma.Decimal(input.amount).toDecimalPlaces(2),
      method: paymentMethodFromApi[input.method],
      userId,
    });

    return toPaymentDto(payment);
  },
};
