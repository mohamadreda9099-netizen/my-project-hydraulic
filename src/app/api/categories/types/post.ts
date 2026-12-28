import type { Category } from "@/app/api/categories/types/get";

// POST /categories body (schema: CategoryInput)
export interface CreateCategoryInput {
  name: string;
}

export type CreateCategoryResponse = Category;