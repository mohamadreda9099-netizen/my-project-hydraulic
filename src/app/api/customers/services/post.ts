import { customersPostRepository } from "@/app/api/customers/repository/post";
import { toCustomerDto } from "@/app/api/customers/types/get";
import type {
  CreateCustomerInput,
  CreateCustomerResponse,
} from "@/app/api/customers/types/post";

export const customersPostService = {
  // POST /customers
  async create(input: CreateCustomerInput): Promise<CreateCustomerResponse> {
    const customer = await customersPostRepository.create(input);
    return toCustomerDto(customer);
  },
};
