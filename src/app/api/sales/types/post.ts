import { z } from "zod";
import { idField, money, quantity } from "@/lib/validation";
import type { SaleDto } from "@/app/api/sales/types/get";

// one line of the sale (schema: SaleItemInput)
const SaleItemSchema = z.object({
  product_id: idField,
  location_id: idField, // where the product is sold from
  quantity,
});

// POST /sales body (schema: SaleInput)
// line_total, subtotal, total and remaining are calculated by the server
export const CreateSaleSchema = z
  .object({
    user_id: idField, // who made the sale
    customer_id: idField.nullish(),
    discount_type: z.enum(["percent", "fixed"]).nullish(),
    discount_value: money.default(0),
    paid_amount: money,
    items: z.array(SaleItemSchema).min(1).max(200),
  })
  .superRefine((sale, ctx) => {
    if (sale.discount_value > 0 && !sale.discount_type) {
      ctx.addIssue({
        code: "custom",
        message: "discount_type is required when discount_value is greater than 0",
        path: ["discount_type"],
      });
    }
    if (sale.discount_type === "percent" && sale.discount_value > 100) {
      ctx.addIssue({
        code: "custom",
        message: "a percent discount cannot be greater than 100",
        path: ["discount_value"],
      });
    }
  });

export type CreateSaleInput = z.infer<typeof CreateSaleSchema>;

export type CreateSaleResponse = SaleDto;
