import type { City } from "../types/City";
import { cityDisplay } from "../utils/format";

export function formatSavedCity(city: City): string {
  return cityDisplay(city);
}
