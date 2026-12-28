import { ConflictError, NotFoundError } from "@/lib/errors";
import { customersDeleteRepository } from "@/app/api/customers/repository/delete";
import type { DeleteCustomerParams } from "@/app/api/customers/types/delete";

export const customersDeleteService = {
  // DELETE /customers/{id}
  async delete({ id }: DeleteCustomerParams): Promise<void> {
    const exists = await customersDeleteRepository.exists(id);
    if (!exists) throw new NotFoundError("Customer not found");

    const [sales, payments] = await Promise.all([
      customersDeleteRepository.countSales(id),
      customersDeleteRepository.countPayments(id),
    ]);
    if (sales > 0 || payments > 0) {
      throw new ConflictError("Customer has sales or payments and cannot be deleted");
    }

    await customersDeleteRepository.delete(id);
  },
};
