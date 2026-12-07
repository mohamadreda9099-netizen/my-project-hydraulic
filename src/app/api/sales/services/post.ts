import { Prisma } from "@/app/generated/prisma/client";
import { BadRequestError } from "@/lib/errors";
import { discountTypeFromApi } from "@/lib/serialize";
import { salesPostRepository } from "@/app/api/sales/repository/post";
import { toSaleDto } from "@/app/api/sales/types/get";
import type { CreateSaleInput, CreateSaleResponse } from "@/app/api/sales/types/post";

const Decimal = Prisma.Decimal;

export const salesPostService = {
  // POST /sales
  async create(input: CreateSaleInput, userId: number): Promise<CreateSaleResponse> {
    // 1) products and locations must exist
    const productIds = [...new Set(input.items.map((item) => item.product_id))];
    const locationIds = [...new Set(input.items.map((item) => item.location_id))];

    const products = await salesPostRepository.findProducts(productIds);
    if (products.length !== productIds.length) {
      throw new BadRequestError("One or more products do not exist");
    }

    const locationsCount = await salesPostRepository.countLocations(locationIds);
    if (locationsCount !== locationIds.length) {
      throw new BadRequestError("One or more locations do not exist");
    }

    // 2) the server calculates every amount (the price is the product price today)
    const priceByProduct = new Map(products.map((product) => [product.id, product.price]));

    const items = input.items.map((item) => {
      const unitPrice = new Decimal(priceByProduct.get(item.product_id) ?? 0);
      const quantity = new Decimal(item.quantity).toDecimalPlaces(3);
      return {
        productId: item.product_id,
        locationId: item.location_id,
        quantity,
        unitPrice,
        lineTotal: unitPrice.mul(quantity).toDecimalPlaces(2),
      };
    });

    const subtotal = items.reduce((sum, item) => sum.add(item.lineTotal), new Decimal(0));

    const discountValue = new Decimal(input.discount_value).toDecimalPlaces(2);
    let discountAmount = new Decimal(0);
    if (input.discount_type === "percent") {
      discountAmount = subtotal.mul(discountValue).div(100).toDecimalPlaces(2);
    } else if (input.discount_type === "fixed") {
      discountAmount = discountValue;
    }
    if (discountAmount.gt(subtotal)) {
      throw new BadRequestError("The discount cannot be greater than the subtotal");
    }

    const total = subtotal.sub(discountAmount);
    const paidAmount = new Decimal(input.paid_amount).toDecimalPlaces(2);
    if (paidAmount.gt(total)) {
      throw new BadRequestError("paid_amount cannot be greater than the sale total");
    }
    const remaining = total.sub(paidAmount);

    // 3) the customer is required when the sale is not fully paid
    const customerId = input.customer_id ?? null;
    if (remaining.gt(0) && customerId === null) {
      throw new BadRequestError(
        "customer_id is required when paid_amount is less than the total",
      );
    }
    if (customerId !== null) {
      const customerExists = await salesPostRepository.customerExists(customerId);
      if (!customerExists) throw new BadRequestError("Customer not found");
    }

    // 4) the same product from the same location can appear in two lines:
    //    merge them, and sort so two sales never lock stock rows in a different order
    const merged = new Map<
      string,
      { productId: number; locationId: number; quantity: Prisma.Decimal }
    >();
    for (const item of items) {
      const key = `${item.productId}:${item.locationId}`;
      const current = merged.get(key);
      merged.set(key, {
        productId: item.productId,
        locationId: item.locationId,
        quantity: current ? current.quantity.add(item.quantity) : item.quantity,
      });
    }
    const deductions = [...merged.values()].sort(
      (a, b) => a.productId - b.productId || a.locationId - b.locationId,
    );

    // 5) save everything (throws 409 when a location does not have enough stock)
    const sale = await salesPostRepository.createSale({
      customerId,
      userId,
      subtotal,
      discountType: input.discount_type
        ? discountTypeFromApi[input.discount_type]
        : null,
      discountValue: input.discount_type ? discountValue : new Decimal(0),
      total,
      paidAmount,
      remaining,
      items,
      deductions,
    });

    return toSaleDto(sale);
  },
};
