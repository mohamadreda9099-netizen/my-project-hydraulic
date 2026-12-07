// Shape of a category as returned by the API (schema: Category)
export interface Category {
  id: number;
  name: string;
}

// GET /categories -> Category[]
export type ListCategoriesResponse = Category[];

// GET /categories/{id}
export interface GetCategoryParams {
  id: number;
}

export type GetCategoryResponse = Category;