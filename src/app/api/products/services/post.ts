import { BadRequestError, ConflictError } from "@/lib/errors";
import { prismaErrorCode } from "@/lib/http";
import { productsPostRepository } from "@/app/api/products/repository/post";
import { toProductDto } from "@/app/api/products/types/get";
import type {
  CreateProductInput,
  CreateProductResponse,
} from "@/app/api/products/types/post";

export const productsPostService = {
  // POST /products
  async create(input: CreateProductInput): Promise<CreateProductResponse> {
    const categoryExists = await productsPostRepository.categoryExists(
      input.category_id,
    );
    if (!categoryExists) throw new BadRequestError("Category not found");

    try {
      const product = await productsPostRepository.create(input);
      return toProductDto(product);
    } catch (err) {
      if (prismaErrorCode(err) === "P2002") {
        throw new ConflictError("Product code already exists");
      }
      throw err;
    }
  },
};
