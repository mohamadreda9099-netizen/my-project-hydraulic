import { NotFoundError } from "@/lib/errors";
import { customersPutRepository } from "@/app/api/customers/repository/put";
import { toCustomerDto } from "@/app/api/customers/types/get";
import type {
  UpdateCustomerInput,
  UpdateCustomerParams,
  UpdateCustomerResponse,
} from "@/app/api/customers/types/put";

export const customersPutService = {
  // PUT /customers/{id}
  async update(
    { id }: UpdateCustomerParams,
    input: UpdateCustomerInput,
  ): Promise<UpdateCustomerResponse> {
    const exists = await customersPutRepository.exists(id);
    if (!exists) throw new NotFoundError("Customer not found");

    const customer = await customersPutRepository.update(id, input);
    return toCustomerDto(customer);
  },
};
