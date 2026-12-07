import { z } from "zod";
import { idField, positiveMoney } from "@/lib/validation";
import type { PaymentDto } from "@/app/api/payments/types/get";

// POST /payments body (schema: PaymentInput)
export const CreatePaymentSchema = z.object({
  user_id: idField, // who received the payment
  customer_id: idField,
  sale_id: idField.nullish(), // optional link to a specific sale
  amount: positiveMoney,
  method: z.enum(["cash", "whish"]).default("cash"),
});

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;

export type CreatePaymentResponse = PaymentDto;
