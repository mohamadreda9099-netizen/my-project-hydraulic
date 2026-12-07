import { stockMovementsGetRepository } from "@/app/api/stock-movements/repository/get";
import {
  toStockMovementDto,
  type ListStockMovementsQuery,
  type ListStockMovementsResponse,
} from "@/app/api/stock-movements/types/get";

export const stockMovementsGetService = {
  // GET /stock-movements
  async list(query: ListStockMovementsQuery): Promise<ListStockMovementsResponse> {
    const movements = await stockMovementsGetRepository.findMany(query);
    return movements.map(toStockMovementDto);
  },
};
