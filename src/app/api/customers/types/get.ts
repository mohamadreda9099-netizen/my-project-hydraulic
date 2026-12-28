import {
  optionalBoolean,
  optionalString,
  parsePagination,
  type Pagination,
} from "@/lib/http";
import { toNumber, type DecimalLike } from "@/lib/serialize";

interface CustomerRow {
  id: number;
  name: string;
  phone: string | null;
  balance: DecimalLike;
  createdAt: Date;
}

// Shape of a customer as returned by the API (schema: Customer)
export interface CustomerDto {
  id: number;
  name: string;
  phone: string | null;
  balance: number; // outstanding debt
  created_at: Date;
}

export function toCustomerDto(customer: CustomerRow): CustomerDto {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    balance: toNumber(customer.balance),
    created_at: customer.createdAt,
  };
}

// GET /customers?has_debt=&search=&page=&limit=
export interface ListCustomersQuery extends Pagination {
  hasDebt?: boolean;
  search?: string;
}

export function parseListCustomersQuery(params: URLSearchParams): ListCustomersQuery {
  return {
    hasDebt: optionalBoolean(params, "has_debt"),
    search: optionalString(params, "search"),
    ...parsePagination(params),
  };
}

export type ListCustomersResponse = CustomerDto[];

// GET /customers/{id}, /customers/{id}/sales, /customers/{id}/payments
export interface GetCustomerParams {
  id: number;
}

export type GetCustomerResponse = CustomerDto;
