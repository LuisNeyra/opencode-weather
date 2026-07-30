export type TemperatureUnit = "celsius" | "fahrenheit";

export interface WeatherData {
  temperature: number;
  unit: string;
  cityDisplay: string;
}
