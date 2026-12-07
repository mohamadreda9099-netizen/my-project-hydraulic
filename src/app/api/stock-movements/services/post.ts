import { BadRequestError } from "@/lib/errors";
import { movementTypeFromApi } from "@/lib/serialize";
import { stockMovementsPostRepository } from "@/app/api/stock-movements/repository/post";
import { toStockMovementDto } from "@/app/api/stock-movements/types/get";
import type {
  CreateStockMovementInput,
  CreateStockMovementResponse,
} from "@/app/api/stock-movements/types/post";

export const stockMovementsPostService = {
  // POST /stock-movements
  async create(
    input: CreateStockMovementInput,
    userId: number,
  ): Promise<CreateStockMovementResponse> {
    // keep only the fields that make sense for this type of movement
    const fromLocationId = input.type === "in" ? null : (input.from_location_id ?? null);
    const toLocationId = input.type === "out" ? null : (input.to_location_id ?? null);
    const supplierId = input.type === "in" ? (input.supplier_id ?? null) : null;

    const productExists = await stockMovementsPostRepository.productExists(
      input.product_id,
    );
    if (!productExists) throw new BadRequestError("Product not found");

    const locationIds = [
      ...new Set(
        [fromLocationId, toLocationId].filter((id): id is number => id !== null),
      ),
    ];
    const locationsCount = await stockMovementsPostRepository.countLocations(locationIds);
    if (locationsCount !== locationIds.length) {
      throw new BadRequestError("Location not found");
    }

    if (supplierId !== null) {
      const supplierExists = await stockMovementsPostRepository.supplierExists(supplierId);
      if (!supplierExists) throw new BadRequestError("Supplier not found");
    }

    // throws 409 when the source location does not have enough quantity
    const movement = await stockMovementsPostRepository.createWithStockUpdate({
      productId: input.product_id,
      type: movementTypeFromApi[input.type],
      quantity: input.quantity,
      fromLocationId,
      toLocationId,
      supplierId,
      userId,
    });

    return toStockMovementDto(movement);
  },
};
