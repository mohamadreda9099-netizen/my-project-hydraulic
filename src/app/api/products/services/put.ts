import { BadRequestError, ConflictError, NotFoundError } from "@/lib/errors";
import { prismaErrorCode } from "@/lib/http";
import { productsPutRepository } from "@/app/api/products/repository/put";
import { toProductDto } from "@/app/api/products/types/get";
import type {
  UpdateProductInput,
  UpdateProductParams,
  UpdateProductResponse,
} from "@/app/api/products/types/put";

export const productsPutService = {
  // PUT /products/{id}
  async update(
    { id }: UpdateProductParams,
    input: UpdateProductInput,
  ): Promise<UpdateProductResponse> {
    const exists = await productsPutRepository.exists(id);
    if (!exists) throw new NotFoundError("Product not found");

    const categoryExists = await productsPutRepository.categoryExists(
      input.category_id,
    );
    if (!categoryExists) throw new BadRequestError("Category not found");

    try {
      const product = await productsPutRepository.update(id, input);
      return toProductDto(product);
    } catch (err) {
      if (prismaErrorCode(err) === "P2002") {
        throw new ConflictError("Product code already exists");
      }
      throw err;
    }
  },
};
