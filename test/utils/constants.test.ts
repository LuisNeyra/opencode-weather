import { describe, test, expect } from "bun:test";
import {
  GEOCODING_URL,
  FORECAST_URL,
  STORAGE_DIR,
  CITIES_FILE,
  SETTINGS_FILE,
} from "../../src/utils/constants";

describe("constants", () => {
  test("GEOCODING_URL", () => {
    expect(GEOCODING_URL).toBe("https://geocoding-api.open-meteo.com/v1/search");
  });
  test("FORECAST_URL", () => {
    expect(FORECAST_URL).toBe("https://api.open-meteo.com/v1/forecast");
  });
  test("STORAGE_DIR", () => {
    expect(STORAGE_DIR).toBe("weather-cli");
  });
  test("CITIES_FILE", () => {
    expect(CITIES_FILE).toBe("cities.json");
  });
  test("SETTINGS_FILE", () => {
    expect(SETTINGS_FILE).toBe("settings.json");
  });
});
