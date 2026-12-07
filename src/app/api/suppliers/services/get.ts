import { NotFoundError } from "@/lib/errors";
import { suppliersGetRepository } from "@/app/api/suppliers/repository/get";
import {
  toSupplierDto,
  type GetSupplierParams,
  type GetSupplierResponse,
  type ListSuppliersResponse,
} from "@/app/api/suppliers/types/get";
import {
  toStockMovementDto,
  type StockMovementDto,
} from "@/app/api/stock-movements/types/get";

export const suppliersGetService = {
  // GET /suppliers
  async list(): Promise<ListSuppliersResponse> {
    const suppliers = await suppliersGetRepository.findAll();
    return suppliers.map(toSupplierDto);
  },

  // GET /suppliers/{id}
  async getById({ id }: GetSupplierParams): Promise<GetSupplierResponse> {
    const supplier = await suppliersGetRepository.findById(id);
    if (!supplier) throw new NotFoundError("Supplier not found");
    return toSupplierDto(supplier);
  },

  // GET /suppliers/{id}/movements
  async listMovements({ id }: GetSupplierParams): Promise<StockMovementDto[]> {
    const supplier = await suppliersGetRepository.findById(id);
    if (!supplier) throw new NotFoundError("Supplier not found");

    const movements = await suppliersGetRepository.findMovements(id);
    return movements.map(toStockMovementDto);
  },
};
