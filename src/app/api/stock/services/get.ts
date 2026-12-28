import { stockGetRepository } from "@/app/api/stock/repository/get";
import {
  toStockDto,
  type ListStockQuery,
  type ListStockResponse,
} from "@/app/api/stock/types/get";

export const stockGetService = {
  // GET /stock
  async list(query: ListStockQuery): Promise<ListStockResponse> {
    const rows = await stockGetRepository.findMany(query);
    return rows.map(toStockDto);
  },
};
