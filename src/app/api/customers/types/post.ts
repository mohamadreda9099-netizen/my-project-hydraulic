import { z } from "zod";
import { requiredText } from "@/lib/validation";
import type { CustomerDto } from "@/app/api/customers/types/get";

// POST /customers body (schema: CustomerInput)
export const CreateCustomerSchema = z.object({
  name: requiredText,
  phone: z.string().trim().nullish(),
});

export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;

export type CreateCustomerResponse = CustomerDto;
