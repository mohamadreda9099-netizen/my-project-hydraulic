import { NotFoundError } from "@/lib/errors";
import { categoriesGetRepository } from "@/app/api/categories/repository/get";
import type {
  GetCategoryParams,
  GetCategoryResponse,
  ListCategoriesResponse,
} from "@/app/api/categories/types/get";

export const categoriesGetService = {
  // GET /categories
  async list(): Promise<ListCategoriesResponse> {
    return categoriesGetRepository.findAll();
  },

  // GET /categories/{id}
  async getById({ id }: GetCategoryParams): Promise<GetCategoryResponse> {
    const category = await categoriesGetRepository.findById(id);
    if (!category) throw new NotFoundError("Category not found");
    return category;
  },
};