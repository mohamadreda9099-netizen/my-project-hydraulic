import prisma from "@/lib/db";
import type { CreateCustomerInput } from "@/app/api/customers/types/post";

export const customersPostRepository = {
  // balance starts at 0 (database default)
  create(input: CreateCustomerInput) {
    return prisma.customer.create({
      data: {
        name: input.name,
        phone: input.phone || null,
      },
    });
  },
};
