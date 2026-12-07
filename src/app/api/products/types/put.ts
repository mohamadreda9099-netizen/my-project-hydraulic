import type { z } from "zod";
import { CreateProductSchema } from "@/app/api/products/types/post";
import type { ProductDto } from "@/app/api/products/types/get";

// PUT /products/{id}
export interface UpdateProductParams {
  id: number;
}

// PUT /products/{id} body (schema: ProductInput, same as create)
export const UpdateProductSchema = CreateProductSchema;

export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

export type UpdateProductResponse = ProductDto;
