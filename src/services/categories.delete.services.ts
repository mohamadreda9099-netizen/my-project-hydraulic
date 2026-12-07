import { AppError } from "@/lib/errors";
import { categoriesGetService } from "@/app/api/categories/services/get";
import { categoriesDeleteRepository } from "@/repository/categories.delete.repository";

export const categoriesDeleteService = {
    async delete(id: number): Promise<void> {
        await categoriesGetService.getById({ id });

        const productCount = await categoriesDeleteRepository.countProducts(id);
        if (productCount > 0) {
            throw new AppError("Category is in use by products", 409);
        }

        await categoriesDeleteRepository.delete(id);
    },
};
