import { z } from "zod";
import { requiredText } from "@/lib/validation";
import type { SupplierDto } from "@/app/api/suppliers/types/get";

// POST /suppliers body (schema: SupplierInput)
export const CreateSupplierSchema = z.object({
  name: requiredText,
  phone: z.string().trim().nullish(),
  email: z.email(),
});

export type CreateSupplierInput = z.infer<typeof CreateSupplierSchema>;

export type CreateSupplierResponse = SupplierDto;
