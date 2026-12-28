import type { z } from "zod";
import { CreateSupplierSchema } from "@/app/api/suppliers/types/post";
import type { SupplierDto } from "@/app/api/suppliers/types/get";

// PUT /suppliers/{id}
export interface UpdateSupplierParams {
  id: number;
}

// PUT /suppliers/{id} body (schema: SupplierInput, same as create)
export const UpdateSupplierSchema = CreateSupplierSchema;

export type UpdateSupplierInput = z.infer<typeof UpdateSupplierSchema>;

export type UpdateSupplierResponse = SupplierDto;
