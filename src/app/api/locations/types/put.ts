import { z } from "zod";
import { requiredText } from "@/lib/validation";
import type { LocationDto } from "@/app/api/locations/types/get";

// PUT /locations/{id}
export interface UpdateLocationParams {
  id: number;
}

// PUT /locations/{id} body: only the name can be changed
export const UpdateLocationSchema = z.object({
  name: requiredText,
});

export type UpdateLocationInput = z.infer<typeof UpdateLocationSchema>;

export type UpdateLocationResponse = LocationDto;
