import { NotFoundError } from "@/lib/errors";
import { productsGetRepository } from "@/app/api/products/repository/get";
import {
  toProductDto,
  type GetProductParams,
  type GetProductResponse,
  type ListProductsQuery,
  type ListProductsResponse,
} from "@/app/api/products/types/get";

export const productsGetService = {
  // GET /products
  async list(query: ListProductsQuery): Promise<ListProductsResponse> {
    const products = await productsGetRepository.findMany(query);
    return products.map(toProductDto);
  },

  // GET /products/{id}
  async getById({ id }: GetProductParams): Promise<GetProductResponse> {
    const product = await productsGetRepository.findById(id);
    if (!product) throw new NotFoundError("Product not found");
    return toProductDto(product);
  },
};
