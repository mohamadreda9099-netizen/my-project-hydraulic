import type { PaymentMethod } from "@/app/generated/prisma/enums";
import {
  optionalDateRange,
  optionalPositiveInt,
  parsePagination,
  type DateRange,
  type Pagination,
} from "@/lib/http";
import { paymentMethodToApi, toNumber, type DecimalLike } from "@/lib/serialize";

interface PaymentRow {
  id: number;
  customerId: number;
  saleId: number | null;
  amount: DecimalLike;
  paymentDate: Date;
  method: PaymentMethod;
  userId: number;
}

// Shape of a payment as returned by the API (schema: Payment)
export interface PaymentDto {
  id: number;
  customer_id: number;
  sale_id: number | null;
  amount: number;
  method: "cash" | "whish";
  payment_date: Date;
  user_id: number;
}

export function toPaymentDto(payment: PaymentRow): PaymentDto {
  return {
    id: payment.id,
    customer_id: payment.customerId,
    sale_id: payment.saleId,
    amount: toNumber(payment.amount),
    method: paymentMethodToApi[payment.method],
    payment_date: payment.paymentDate,
    user_id: payment.userId,
  };
}

// GET /payments?customer_id=&from_date=&to_date=&page=&limit=
export interface ListPaymentsQuery extends Pagination {
  customerId?: number;
  paymentDate?: DateRange;
}

export function parseListPaymentsQuery(params: URLSearchParams): ListPaymentsQuery {
  return {
    customerId: optionalPositiveInt(params, "customer_id"),
    paymentDate: optionalDateRange(params),
    ...parsePagination(params),
  };
}

export type ListPaymentsResponse = PaymentDto[];
