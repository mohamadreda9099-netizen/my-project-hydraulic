import type { z } from "zod";
import { CreateCustomerSchema } from "@/app/api/customers/types/post";
import type { CustomerDto } from "@/app/api/customers/types/get";

// PUT /customers/{id}
export interface UpdateCustomerParams {
  id: number;
}

// PUT /customers/{id} body (schema: CustomerInput). The balance is not editable here.
export const UpdateCustomerSchema = CreateCustomerSchema;

export type UpdateCustomerInput = z.infer<typeof UpdateCustomerSchema>;

export type UpdateCustomerResponse = CustomerDto;
