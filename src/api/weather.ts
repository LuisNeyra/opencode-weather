import type { City } from "../types/City";
import type { TemperatureUnit, WeatherData } from "../types/Weather";
import { FORECAST_URL } from "../utils/constants";

interface ForecastResponse {
  current: {
    temperature_2m: number;
  };
  current_units: {
    temperature_2m: string;
  };
}

export async function fetchWeather(city: City, unit: TemperatureUnit): Promise<WeatherData> {
  const unitParam = unit === "fahrenheit" ? "&temperature_unit=fahrenheit" : "";
  const url = `${FORECAST_URL}?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m${unitParam}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error HTTP ${res.status}`);

  const data = (await res.json()) as ForecastResponse;

  return {
    temperature: data.current.temperature_2m,
    unit: data.current_units.temperature_2m,
    cityDisplay: city.country ? `${city.name}, ${city.country}` : city.name,
  };
}
