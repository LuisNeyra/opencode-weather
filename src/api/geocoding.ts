import type { City } from "../types/City";
import { GEOCODING_URL } from "../utils/constants";

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export async function searchCity(query: string): Promise<City[]> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=es&format=json`;

  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as GeocodingResponse;
  if (!data.results || data.results.length === 0) return [];

  return data.results.map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    admin1: r.admin1,
  }));
}
