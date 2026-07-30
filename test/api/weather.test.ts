import { describe, test, expect, mock, beforeEach, afterEach } from "bun:test";
import { fetchWeather } from "../../src/api/weather";
import type { City } from "../../src/types/City";

const madrid: City = {
  name: "Madrid",
  latitude: 40.42,
  longitude: -3.7,
  country: "Spain",
};
const tokyo: City = {
  name: "Tokyo",
  latitude: 35.68,
  longitude: 139.69,
};

const mockFetch = mock();

beforeEach(() => {
  globalThis.fetch = mockFetch;
});

afterEach(() => {
  mockFetch.mockReset();
});

describe("fetchWeather", () => {
  test("returns weather data in celsius", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 22.5 },
        current_units: { temperature_2m: "°C" },
      }),
    });

    const data = await fetchWeather(madrid, "celsius");
    expect(data.temperature).toBe(22.5);
    expect(data.unit).toBe("°C");
    expect(data.cityDisplay).toBe("Madrid, Spain");
  });

  test("returns weather data in fahrenheit", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 72 },
        current_units: { temperature_2m: "°F" },
      }),
    });

    const data = await fetchWeather(madrid, "fahrenheit");
    expect(data.temperature).toBe(72);
    expect(data.unit).toBe("°F");
  });

  test("includes fahrenheit param in URL when unit is fahrenheit", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 72 },
        current_units: { temperature_2m: "°F" },
      }),
    });

    await fetchWeather(madrid, "fahrenheit");
    const url = mockFetch.mock.calls[0]![0] as string;
    expect(url).toContain("temperature_unit=fahrenheit");
  });

  test("throws on HTTP error", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });

    expect(fetchWeather(madrid, "celsius")).rejects.toThrow("Error HTTP 500");
  });

  test("cityDisplay uses just name when country is absent", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 20 },
        current_units: { temperature_2m: "°C" },
      }),
    });

    const data = await fetchWeather(tokyo, "celsius");
    expect(data.cityDisplay).toBe("Tokyo");
  });
});
