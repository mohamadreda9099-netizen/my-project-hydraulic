import { NotFoundError } from "@/lib/errors";
import { salesGetRepository } from "@/app/api/sales/repository/get";
import {
  toSaleDto,
  type GetSaleParams,
  type GetSaleResponse,
  type ListSalesQuery,
  type ListSalesResponse,
} from "@/app/api/sales/types/get";

export const salesGetService = {
  // GET /sales
  async list(query: ListSalesQuery): Promise<ListSalesResponse> {
    const sales = await salesGetRepository.findMany(query);
    return sales.map(toSaleDto);
  },

  // GET /sales/{id}
  async getById({ id }: GetSaleParams): Promise<GetSaleResponse> {
    const sale = await salesGetRepository.findById(id);
    if (!sale) throw new NotFoundError("Sale not found");
    return toSaleDto(sale);
  },
};
