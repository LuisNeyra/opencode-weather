import type { City } from "../types/City";

export function cityDisplay(city: City): string {
  let label = city.name;
  if (city.country) label += `, ${city.country}`;
  if (city.admin1) label += ` (${city.admin1})`;
  return label;
}
