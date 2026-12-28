import {
  DiscountType,
  LocationType,
  MovementType,
  PaymentMethod,
  UserRole,
} from "@/app/generated/prisma/enums";

// Prisma returns Decimal objects (JSON would turn them into strings).
// The API contract says numbers, so we convert them here.
export type DecimalLike = { toNumber(): number };

export const toNumber = (value: DecimalLike): number => value.toNumber();

export const toNumberOrNull = (value: DecimalLike | null): number | null =>
  value === null ? null : value.toNumber();

// ---------------------------------------------------------------- enums
// The API uses lower case ("in", "percent", "cash"...), Prisma uses the enum names.

export const locationTypeToApi: Record<LocationType, "shop" | "warehouse"> = {
  [LocationType.SHOP]: "shop",
  [LocationType.WAREHOUSE]: "warehouse",
};

export const movementTypeToApi: Record<MovementType, "in" | "out" | "transfer"> = {
  [MovementType.INCOMING]: "in",
  [MovementType.OUTGOING]: "out",
  [MovementType.TRANSFER]: "transfer",
};

export const movementTypeFromApi = {
  in: MovementType.INCOMING,
  out: MovementType.OUTGOING,
  transfer: MovementType.TRANSFER,
} as const;

export const discountTypeToApi: Record<DiscountType, "percent" | "fixed"> = {
  [DiscountType.PERCENT]: "percent",
  [DiscountType.FIXED]: "fixed",
};

export const discountTypeFromApi = {
  percent: DiscountType.PERCENT,
  fixed: DiscountType.FIXED,
} as const;

export const paymentMethodToApi: Record<PaymentMethod, "cash" | "whish"> = {
  [PaymentMethod.CASH]: "cash",
  [PaymentMethod.WHISH]: "whish",
};

export const paymentMethodFromApi = {
  cash: PaymentMethod.CASH,
  whish: PaymentMethod.WHISH,
} as const;

export type ApiRole = "admin" | "staff";

export const userRoleToApi: Record<UserRole, ApiRole> = {
  ADMIN: "admin",
  STAFF: "staff",
};
