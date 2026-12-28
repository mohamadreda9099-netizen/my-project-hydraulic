import type { Category } from "@/app/api/categories/types/get";

export interface UpdateCategoryParams {
    id: number;
}

export interface UpdateCategoryInput {
    name: string;
}

export type UpdateCategoryResponse = Category;
