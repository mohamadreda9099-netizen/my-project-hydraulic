import { ConflictError } from "@/lib/errors";
import { prismaErrorCode } from "@/lib/http";
import { suppliersPostRepository } from "@/app/api/suppliers/repository/post";
import { toSupplierDto } from "@/app/api/suppliers/types/get";
import type {
  CreateSupplierInput,
  CreateSupplierResponse,
} from "@/app/api/suppliers/types/post";

export const suppliersPostService = {
  // POST /suppliers
  async create(input: CreateSupplierInput): Promise<CreateSupplierResponse> {
    try {
      const supplier = await suppliersPostRepository.create(input);
      return toSupplierDto(supplier);
    } catch (err) {
      if (prismaErrorCode(err) === "P2002") {
        throw new ConflictError("Supplier email already exists");
      }
      throw err;
    }
  },
};
