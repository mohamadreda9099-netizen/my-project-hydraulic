import { locationsGetRepository } from "@/app/api/locations/repository/get";
import {
  toLocationDto,
  type ListLocationsResponse,
} from "@/app/api/locations/types/get";

export const locationsGetService = {
  // GET /locations
  async list(): Promise<ListLocationsResponse> {
    const locations = await locationsGetRepository.findAll();
    return locations.map(toLocationDto);
  },
};
