import { AppError, NotFoundError } from "@/lib/errors";
import { categoriesDeleteRepository } from "@/app/api/categories/repository/delete";
import type { DeleteCategoryParams } from "@/app/api/categories/types/delete";

export const categoriesDeleteService = {
  // DELETE /categories/{id}
  async delete({ id }: DeleteCategoryParams): Promise<void> {
    const exists = await categoriesDeleteRepository.exists(id);
    if (!exists) throw new NotFoundError("Category not found");

    const productsCount = await categoriesDeleteRepository.countProducts(id);
    if (productsCount > 0) {
      throw new AppError("Category is used by products and cannot be deleted", 409);
    }

    await categoriesDeleteRepository.delete(id);
  },
};