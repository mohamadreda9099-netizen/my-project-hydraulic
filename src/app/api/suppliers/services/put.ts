import { ConflictError, NotFoundError } from "@/lib/errors";
import { prismaErrorCode } from "@/lib/http";
import { suppliersPutRepository } from "@/app/api/suppliers/repository/put";
import { toSupplierDto } from "@/app/api/suppliers/types/get";
import type {
  UpdateSupplierInput,
  UpdateSupplierParams,
  UpdateSupplierResponse,
} from "@/app/api/suppliers/types/put";

export const suppliersPutService = {
  // PUT /suppliers/{id}
  async update(
    { id }: UpdateSupplierParams,
    input: UpdateSupplierInput,
  ): Promise<UpdateSupplierResponse> {
    const exists = await suppliersPutRepository.exists(id);
    if (!exists) throw new NotFoundError("Supplier not found");

    try {
      const supplier = await suppliersPutRepository.update(id, input);
      return toSupplierDto(supplier);
    } catch (err) {
      if (prismaErrorCode(err) === "P2002") {
        throw new ConflictError("Supplier email already exists");
      }
      throw err;
    }
  },
};
