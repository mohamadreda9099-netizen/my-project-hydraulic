import { BadRequestError } from "@/lib/errors";
import { categoriesPostRepository } from "@/app/api/categories/repository/post";
import type {
  CreateCategoryInput,
  CreateCategoryResponse,
} from "@/app/api/categories/types/post";

export const categoriesPostService = {
  // POST /categories
  async create(input: CreateCategoryInput): Promise<CreateCategoryResponse> {
    const name = input?.name?.trim();
    if (!name) throw new BadRequestError("Category name is required");

    return categoriesPostRepository.create({ name });
  },
};