import { z } from "zod";
import { idField, money, requiredText } from "@/lib/validation";
import type { ProductDto } from "@/app/api/products/types/get";

// POST /products body (schema: ProductInput)
export const CreateProductSchema = z.object({
  name: requiredText,
  product_code: requiredText,
  category_id: idField,
  price: money,
  unit: requiredText,
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

export type CreateProductResponse = ProductDto;
