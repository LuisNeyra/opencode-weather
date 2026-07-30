import type { City } from "./types";

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export async function searchCity(query: string): Promise<City | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=es&format=json`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as GeocodingResponse;
  if (!data.results || data.results.length === 0) return null;

  const result = data.results[0]!;
  return {
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
  };
}
