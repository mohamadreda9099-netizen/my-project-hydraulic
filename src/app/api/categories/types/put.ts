import type { Category } from "./get";

// PUT /categories/{id}
export interface UpdateCategoryParams {
  id: number;
}

// PUT /categories/{id} body (schema: CategoryInput)
export interface UpdateCategoryInput {
  name: string;
}

export type UpdateCategoryResponse = Category;