import { NotFoundError } from "@/lib/errors";
import { customersGetRepository } from "@/app/api/customers/repository/get";
import {
  toCustomerDto,
  type GetCustomerParams,
  type GetCustomerResponse,
  type ListCustomersQuery,
  type ListCustomersResponse,
} from "@/app/api/customers/types/get";
import { toSaleDto, type SaleDto } from "@/app/api/sales/types/get";
import { toPaymentDto, type PaymentDto } from "@/app/api/payments/types/get";

export const customersGetService = {
  // GET /customers
  async list(query: ListCustomersQuery): Promise<ListCustomersResponse> {
    const customers = await customersGetRepository.findMany(query);
    return customers.map(toCustomerDto);
  },

  // GET /customers/{id}
  async getById({ id }: GetCustomerParams): Promise<GetCustomerResponse> {
    const customer = await customersGetRepository.findById(id);
    if (!customer) throw new NotFoundError("Customer not found");
    return toCustomerDto(customer);
  },

  // GET /customers/{id}/sales
  async listSales({ id }: GetCustomerParams): Promise<SaleDto[]> {
    const customer = await customersGetRepository.findById(id);
    if (!customer) throw new NotFoundError("Customer not found");

    const sales = await customersGetRepository.findSales(id);
    return sales.map(toSaleDto);
  },

  // GET /customers/{id}/payments
  async listPayments({ id }: GetCustomerParams): Promise<PaymentDto[]> {
    const customer = await customersGetRepository.findById(id);
    if (!customer) throw new NotFoundError("Customer not found");

    const payments = await customersGetRepository.findPayments(id);
    return payments.map(toPaymentDto);
  },
};
