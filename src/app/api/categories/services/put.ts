import { BadRequestError, NotFoundError } from "@/lib/errors";
import { categoriesPutRepository } from "@/app/api/categories/repository/put";
import type {
  UpdateCategoryInput,
  UpdateCategoryParams,
  UpdateCategoryResponse,
} from "@/app/api/categories/types/put";

export const categoriesPutService = {
  // PUT /categories/{id}
  async update(
    { id }: UpdateCategoryParams,
    input: UpdateCategoryInput,
  ): Promise<UpdateCategoryResponse> {
    const name = input?.name?.trim();
    if (!name) throw new BadRequestError("Category name is required");

    const exists = await categoriesPutRepository.exists(id);
    if (!exists) throw new NotFoundError("Category not found");

    return categoriesPutRepository.update(id, { name });
  },
};