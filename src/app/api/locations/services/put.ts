import { ConflictError, NotFoundError } from "@/lib/errors";
import { prismaErrorCode } from "@/lib/http";
import { locationsPutRepository } from "@/app/api/locations/repository/put";
import { toLocationDto } from "@/app/api/locations/types/get";
import type {
  UpdateLocationInput,
  UpdateLocationParams,
  UpdateLocationResponse,
} from "@/app/api/locations/types/put";

export const locationsPutService = {
  // PUT /locations/{id}
  async update(
    { id }: UpdateLocationParams,
    input: UpdateLocationInput,
  ): Promise<UpdateLocationResponse> {
    const exists = await locationsPutRepository.exists(id);
    if (!exists) throw new NotFoundError("Location not found");

    try {
      const location = await locationsPutRepository.update(id, input);
      return toLocationDto(location);
    } catch (err) {
      if (prismaErrorCode(err) === "P2002") {
        throw new ConflictError("Location name already exists");
      }
      throw err;
    }
  },
};
