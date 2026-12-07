import type { Prisma } from "@/app/generated/prisma/client";
import type { DiscountType } from "@/app/generated/prisma/enums";
import {
  optionalBoolean,
  optionalDateRange,
  optionalPositiveInt,
  parsePagination,
  type DateRange,
  type Pagination,
} from "@/lib/http";
import {
  discountTypeToApi,
  toNumber,
  toNumberOrNull,
  type DecimalLike,
} from "@/lib/serialize";

// Every sale query also loads its items
export const saleInclude = {
  items: { orderBy: { id: "asc" } },
} satisfies Prisma.SaleInclude;

interface SaleItemRow {
  id: number;
  productId: number;
  locationId: number;
  quantity: DecimalLike;
  unitPrice: DecimalLike;
  lineTotal: DecimalLike;
}

interface SaleRow {
  id: number;
  customerId: number | null;
  userId: number;
  saleDate: Date;
  subtotal: DecimalLike;
  discountType: DiscountType | null;
  discountValue: DecimalLike | null;
  total: DecimalLike;
  paidAmount: DecimalLike;
  remaining: DecimalLike;
  items: SaleItemRow[];
}

// Shape of a sale as returned by the API (schema: Sale)
export interface SaleDto {
  id: number;
  customer_id: number | null;
  user_id: number;
  sale_date: Date;
  subtotal: number;
  discount_type: "percent" | "fixed" | null;
  discount_value: number;
  total: number;
  paid_amount: number;
  remaining: number;
  items: {
    id: number;
    product_id: number;
    location_id: number;
    quantity: number;
    unit_price: number;
    line_total: number;
  }[];
}

export function toSaleDto(sale: SaleRow): SaleDto {
  return {
    id: sale.id,
    customer_id: sale.customerId,
    user_id: sale.userId,
    sale_date: sale.saleDate,
    subtotal: toNumber(sale.subtotal),
    discount_type: sale.discountType === null
      ? null
      : discountTypeToApi[sale.discountType],
    discount_value: toNumberOrNull(sale.discountValue) ?? 0,
    total: toNumber(sale.total),
    paid_amount: toNumber(sale.paidAmount),
    remaining: toNumber(sale.remaining),
    items: sale.items.map((item) => ({
      id: item.id,
      product_id: item.productId,
      location_id: item.locationId,
      quantity: toNumber(item.quantity),
      unit_price: toNumber(item.unitPrice),
      line_total: toNumber(item.lineTotal),
    })),
  };
}

// GET /sales?customer_id=&unpaid=&from_date=&to_date=&page=&limit=
export interface ListSalesQuery extends Pagination {
  customerId?: number;
  unpaid?: boolean;
  saleDate?: DateRange;
}

export function parseListSalesQuery(params: URLSearchParams): ListSalesQuery {
  return {
    customerId: optionalPositiveInt(params, "customer_id"),
    unpaid: optionalBoolean(params, "unpaid"),
    saleDate: optionalDateRange(params),
    ...parsePagination(params),
  };
}

export type ListSalesResponse = SaleDto[];

// GET /sales/{id}
export interface GetSaleParams {
  id: number;
}

export type GetSaleResponse = SaleDto;
