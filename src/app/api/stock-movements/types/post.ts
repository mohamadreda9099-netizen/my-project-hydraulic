import { z } from "zod";
import { idField, quantity } from "@/lib/validation";
import type { StockMovementDto } from "@/app/api/stock-movements/types/get";

// POST /stock-movements body (schema: StockMovementInput)
//  - in       needs to_location_id (and usually supplier_id)
//  - out      needs from_location_id
//  - transfer needs both (and they must be different)
export const CreateStockMovementSchema = z
  .object({
    user_id: idField, // who did the movement
    product_id: idField,
    type: z.enum(["in", "out", "transfer"]),
    quantity,
    from_location_id: idField.nullish(),
    to_location_id: idField.nullish(),
    supplier_id: idField.nullish(),
  })
  .superRefine((movement, ctx) => {
    const needsFrom = movement.type === "out" || movement.type === "transfer";
    const needsTo = movement.type === "in" || movement.type === "transfer";

    if (needsFrom && !movement.from_location_id) {
      ctx.addIssue({
        code: "custom",
        message: `from_location_id is required for type "${movement.type}"`,
        path: ["from_location_id"],
      });
    }
    if (needsTo && !movement.to_location_id) {
      ctx.addIssue({
        code: "custom",
        message: `to_location_id is required for type "${movement.type}"`,
        path: ["to_location_id"],
      });
    }
    if (
      movement.type === "transfer"
      && movement.from_location_id
      && movement.from_location_id === movement.to_location_id
    ) {
      ctx.addIssue({
        code: "custom",
        message: "from_location_id and to_location_id must be different",
        path: ["to_location_id"],
      });
    }
  });

export type CreateStockMovementInput = z.infer<typeof CreateStockMovementSchema>;

export type CreateStockMovementResponse = StockMovementDto;
