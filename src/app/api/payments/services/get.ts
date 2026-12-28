import { paymentsGetRepository } from "@/app/api/payments/repository/get";
import {
  toPaymentDto,
  type ListPaymentsQuery,
  type ListPaymentsResponse,
} from "@/app/api/payments/types/get";

export const paymentsGetService = {
  // GET /payments
  async list(query: ListPaymentsQuery): Promise<ListPaymentsResponse> {
    const payments = await paymentsGetRepository.findMany(query);
    return payments.map(toPaymentDto);
  },
};
