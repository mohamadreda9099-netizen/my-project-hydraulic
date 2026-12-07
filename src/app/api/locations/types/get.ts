import type { LocationType } from "@/app/generated/prisma/enums";
import { locationTypeToApi } from "@/lib/serialize";

interface LocationRow {
  id: number;
  name: string;
  type: LocationType;
}

// Shape of a location as returned by the API (schema: Location)
export interface LocationDto {
  id: number;
  name: string;
  type: "shop" | "warehouse";
}

export function toLocationDto(location: LocationRow): LocationDto {
  return {
    id: location.id,
    name: location.name,
    type: locationTypeToApi[location.type],
  };
}

// GET /locations -> Location[]
export type ListLocationsResponse = LocationDto[];
