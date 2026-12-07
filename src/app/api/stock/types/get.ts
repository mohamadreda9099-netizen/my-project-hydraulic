import { optionalPositiveInt } from "@/lib/http";
import { toNumber, type DecimalLike } from "@/lib/serialize";

interface StockRow {
  id: number;
  productId: number;
  locationId: number;
  quantity: DecimalLike;
}

// Shape of a stock row as returned by the API (schema: Stock)
export interface StockDto {
  id: number;
  product_id: number;
  location_id: number;
  quantity: number;
}

export function toStockDto(stock: StockRow): StockDto {
  return {
    id: stock.id,
    product_id: stock.productId,
    location_id: stock.locationId,
    quantity: toNumber(stock.quantity),
  };
}

// GET /stock?product_id=&location_id=
export interface ListStockQuery {
  productId?: number;
  locationId?: number;
}

export function parseListStockQuery(params: URLSearchParams): ListStockQuery {
  return {
    productId: optionalPositiveInt(params, "product_id"),
    locationId: optionalPositiveInt(params, "location_id"),
  };
}

export type ListStockResponse = StockDto[];
