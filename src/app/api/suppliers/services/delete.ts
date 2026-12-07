import { ConflictError, NotFoundError } from "@/lib/errors";
import { suppliersDeleteRepository } from "@/app/api/suppliers/repository/delete";
import type { DeleteSupplierParams } from "@/app/api/suppliers/types/delete";

export const suppliersDeleteService = {
  // DELETE /suppliers/{id}
  async delete({ id }: DeleteSupplierParams): Promise<void> {
    const exists = await suppliersDeleteRepository.exists(id);
    if (!exists) throw new NotFoundError("Supplier not found");

    const movements = await suppliersDeleteRepository.countMovements(id);
    if (movements > 0) {
      throw new ConflictError("Supplier has stock movements and cannot be deleted");
    }

    await suppliersDeleteRepository.delete(id);
  },
};
