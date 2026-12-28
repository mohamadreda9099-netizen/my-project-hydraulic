import prisma from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import {
  productInclude,
  type ListProductsQuery,
} from "@/app/api/products/types/get";

export const productsGetRepository = {
  findMany({ categoryId, search, skip, take }: ListProductsQuery) {
    const where: Prisma.ProductWhereInput = {};

    if (categoryId !== undefined) where.categoryId = categoryId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { productCode: { contains: search, mode: "insensitive" } },
      ];
    }

    return prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { id: "asc" },
      skip,
      take,
    });
  },

  findById(id: number) {
    return prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
  },
};
