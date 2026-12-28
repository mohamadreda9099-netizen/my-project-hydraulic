import { BadRequestError } from "@/lib/errors";
import { categoriesGetService } from "@/app/api/categories/services/get";
import { categoriesPutRepository } from "@/repository/categories.put.repository";
import type {
    UpdateCategoryInput,
    UpdateCategoryParams,
    UpdateCategoryResponse,
} from "@/types/categories.put.types";

export const categoriesPutService = {
    async update(
        { id }: UpdateCategoryParams,
        input: UpdateCategoryInput,
    ): Promise<UpdateCategoryResponse> {
        const name = input.name.trim();
        if (!name) throw new BadRequestError("Category name is required");

        await categoriesGetService.getById({ id });
        return categoriesPutRepository.update(id, { name });
    },
};
