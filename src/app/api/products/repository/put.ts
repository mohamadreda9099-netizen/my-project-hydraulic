import prisma from "@/lib/db";
import { productInclude } from "@/app/api/products/types/get";
import type { UpdateProductInput } from "@/app/api/products/types/put";

export const productsPutRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.product.count({ where: { id } }).then((count) => count > 0);
  },

  categoryExists(id: number): Promise<boolean> {
    return prisma.category.count({ where: { id } }).then((count) => count > 0);
  },

  update(id: number, input: UpdateProductInput) {
    return prisma.product.update({
      where: { id },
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
