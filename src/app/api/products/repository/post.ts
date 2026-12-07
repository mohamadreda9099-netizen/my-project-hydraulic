import prisma from "@/lib/db";
import { productInclude } from "@/app/api/products/types/get";
import type { CreateProductInput } from "@/app/api/products/types/post";

export const productsPostRepository = {
  categoryExists(id: number): Promise<boolean> {
    return prisma.category.count({ where: { id } }).then((count) => count > 0);
  },

  create(input: CreateProductInput) {
    return prisma.product.create({
      data: {
        name: input.name,
        productCode: input.product_code,
        categoryId: input.category_id,
        price: input.price,
        unit: input.unit,
      },
      include: productInclude,
    });
  },
};
