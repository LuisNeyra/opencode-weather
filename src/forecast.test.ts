import { describe, test, expect, mock, afterEach } from "bun:test";
import { fetchWeather } from "./forecast";
import type { City } from "./types";

const ottawa: City = {
  name: "Ottawa",
  latitude: 45.42,
  longitude: -75.69,
  country: "Canadá",
};

afterEach(() => {
  mock.restore();
});

describe("fetchWeather", () => {
  test("returns temperature in Celsius by default", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({
          current: { temperature_2m: 22.5 },
          current_units: { temperature_2m: "°C" },
        }), { status: 200 }),
      ),
    );

    const data = await fetchWeather(ottawa, "celsius");
    expect(data.temperature).toBe(22.5);
    expect(data.unit).toBe("°C");
    expect(data.cityDisplay).toBe("Ottawa, Canadá");
  });

  test("returns temperature in Fahrenheit", async () => {
    globalThis.fetch = mock((url: string) => {
      const hasFahrenheit = url.includes("temperature_unit=fahrenheit");
      return Promise.resolve(
        new Response(JSON.stringify({
          current: { temperature_2m: hasFahrenheit ? 72.5 : 22.5 },
          current_units: { temperature_2m: hasFahrenheit ? "°F" : "°C" },
        }), { status: 200 }),
      );
    });

    const data = await fetchWeather(ottawa, "fahrenheit");
    expect(data.temperature).toBe(72.5);
    expect(data.unit).toBe("°F");
  });

  test("throws on HTTP error", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(new Response(null, { status: 500 })),
    );

    expect(fetchWeather(ottawa, "celsius")).rejects.toThrow("Error HTTP 500");
  });

  test("shows city name when no country", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({
          current: { temperature_2m: 30 },
          current_units: { temperature_2m: "°C" },
        }), { status: 200 }),
      ),
    );

    const city: City = { name: "Springfield", latitude: 39.78, longitude: -89.65 };
    const data = await fetchWeather(city, "celsius");
    expect(data.cityDisplay).toBe("Springfield");
  });
});
