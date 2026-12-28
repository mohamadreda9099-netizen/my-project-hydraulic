import type { Prisma } from "@/app/generated/prisma/client";
import {
  optionalPositiveInt,
  optionalString,
  parsePagination,
  type Pagination,
} from "@/lib/http";
import { toNumber, type DecimalLike } from "@/lib/serialize";

// Every product query also loads its stock per location
export const productInclude = {
  stocks: {
    select: { locationId: true, quantity: true },
    orderBy: { locationId: "asc" },
  },
} satisfies Prisma.ProductInclude;

interface ProductRow {
  id: number;
  name: string;
  productCode: string;
  categoryId: number;
  price: DecimalLike;
  unit: string;
  stocks: { locationId: number; quantity: DecimalLike }[];
}

// Shape of a product as returned by the API (schema: Product)
export interface ProductDto {
  id: number;
  name: string;
  product_code: string;
  category_id: number;
  price: number;
  unit: string;
  stock: { location_id: number; quantity: number }[];
}

export function toProductDto(product: ProductRow): ProductDto {
  return {
    id: product.id,
    name: product.name,
    product_code: product.productCode,
    category_id: product.categoryId,
    price: toNumber(product.price),
    unit: product.unit,
    stock: product.stocks.map((stock) => ({
      location_id: stock.locationId,
      quantity: toNumber(stock.quantity),
    })),
  };
}

// GET /products?category_id=&search=&page=&limit=
export interface ListProductsQuery extends Pagination {
  categoryId?: number;
  search?: string;
}

export function parseListProductsQuery(params: URLSearchParams): ListProductsQuery {
  return {
    categoryId: optionalPositiveInt(params, "category_id"),
    search: optionalString(params, "search"),
    ...parsePagination(params),
  };
}

export type ListProductsResponse = ProductDto[];

// GET /products/{id}
export interface GetProductParams {
  id: number;
}

export type GetProductResponse = ProductDto;
