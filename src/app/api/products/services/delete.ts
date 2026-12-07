import { ConflictError, NotFoundError } from "@/lib/errors";
import { productsDeleteRepository } from "@/app/api/products/repository/delete";
import type { DeleteProductParams } from "@/app/api/products/types/delete";

export const productsDeleteService = {
  // DELETE /products/{id}
  async delete({ id }: DeleteProductParams): Promise<void> {
    const exists = await productsDeleteRepository.exists(id);
    if (!exists) throw new NotFoundError("Product not found");

    const [movements, saleItems, stockInUse] = await Promise.all([
      productsDeleteRepository.countMovements(id),
      productsDeleteRepository.countSaleItems(id),
      productsDeleteRepository.countStockInUse(id),
    ]);

    if (movements > 0 || saleItems > 0) {
      throw new ConflictError("Product has stock movements or sales and cannot be deleted");
    }
    if (stockInUse > 0) {
      throw new ConflictError("Product still has stock and cannot be deleted");
    }

    await productsDeleteRepository.deleteWithStock(id);
  },
};
