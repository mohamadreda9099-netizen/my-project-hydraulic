import prisma from "@/lib/db";
import type { UpdateLocationInput } from "@/app/api/locations/types/put";

export const locationsPutRepository = {
  exists(id: number): Promise<boolean> {
    return prisma.location.count({ where: { id } }).then((count) => count > 0);
  },

  update(id: number, input: UpdateLocationInput) {
    return prisma.location.update({
      where: { id },
      data: { name: input.name },
    });
  },
};
