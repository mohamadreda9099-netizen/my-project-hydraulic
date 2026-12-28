import type { MovementType } from "@/app/generated/prisma/enums";
import {
  optionalDateRange,
  optionalPositiveInt,
  optionalString,
  parsePagination,
  type DateRange,
  type Pagination,
} from "@/lib/http";
import { BadRequestError } from "@/lib/errors";
import {
  movementTypeFromApi,
  movementTypeToApi,
  toNumber,
  type DecimalLike,
} from "@/lib/serialize";

interface StockMovementRow {
  id: number;
  productId: number;
  type: MovementType;
  quantity: DecimalLike;
  fromLocationId: number | null;
  toLocationId: number | null;
  supplierId: number | null;
  movementDate: Date;
  userId: number;
}

// Shape of a stock movement as returned by the API (schema: StockMovement)
export interface StockMovementDto {
  id: number;
  product_id: number;
  type: "in" | "out" | "transfer";
  quantity: number;
  from_location_id: number | null;
  to_location_id: number | null;
  supplier_id: number | null;
  movement_date: Date;
  user_id: number;
}

export function toStockMovementDto(movement: StockMovementRow): StockMovementDto {
  return {
    id: movement.id,
    product_id: movement.productId,
    type: movementTypeToApi[movement.type],
    quantity: toNumber(movement.quantity),
    from_location_id: movement.fromLocationId,
    to_location_id: movement.toLocationId,
    supplier_id: movement.supplierId,
    movement_date: movement.movementDate,
    user_id: movement.userId,
  };
}

// GET /stock-movements?product_id=&type=&from_date=&to_date=&page=&limit=
export interface ListStockMovementsQuery extends Pagination {
  productId?: number;
  type?: MovementType;
  movementDate?: DateRange;
}

export function parseListStockMovementsQuery(
  params: URLSearchParams,
): ListStockMovementsQuery {
  const rawType = optionalString(params, "type");
  if (rawType !== undefined && !Object.hasOwn(movementTypeFromApi, rawType)) {
    throw new BadRequestError("type must be in, out or transfer");
  }

  return {
    productId: optionalPositiveInt(params, "product_id"),
    type: rawType === undefined
      ? undefined
      : movementTypeFromApi[rawType as keyof typeof movementTypeFromApi],
    movementDate: optionalDateRange(params),
    ...parsePagination(params),
  };
}

export type ListStockMovementsResponse = StockMovementDto[];
