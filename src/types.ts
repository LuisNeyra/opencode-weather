export type TemperatureUnit = "celsius" | "fahrenheit";

export interface City {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface Config {
  defaultCity: string | null;
  savedCities: City[];
  unit: TemperatureUnit;
}

export interface WeatherData {
  temperature: number;
  unit: string;
  cityDisplay: string;
}
