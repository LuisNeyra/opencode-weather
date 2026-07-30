import { describe, test, expect, mock, spyOn, beforeEach, afterEach } from "bun:test";
import type { Interface } from "node:readline/promises";
import type { City } from "../../src/types/City";
import type { Settings } from "../../src/storage/settingsStorage";

const mockFetch = mock();

const mockQuestion = mock(() => Promise.resolve(""));
const mockRl = { question: mockQuestion } as unknown as Interface;

let consoleSpy: ReturnType<typeof spyOn>;
let logged: string[];

const madrid: City = { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" };
const tokyo: City = { name: "Tokyo", latitude: 35.68, longitude: 139.69 };

beforeEach(() => {
  globalThis.fetch = mockFetch;
  logged = [];
  consoleSpy = spyOn(console, "log").mockImplementation((...args: string[]) => {
    logged.push(args.join(" "));
  });
  mockFetch.mockReset();
  mockQuestion.mockReset();
});

afterEach(() => {
  consoleSpy.mockRestore();
});

describe("getDefaultCityWeather", () => {
  test("prints error when no default city set", async () => {
    const settings: Settings = { defaultCity: null, unit: "celsius" };
    const { getDefaultCityWeather } = await import("../../src/actions/getWeather");

    await getDefaultCityWeather(mockRl, [madrid], settings);

    expect(logged.some((l) => l.includes("No hay una ciudad default"))).toBe(true);
  });

  test("prints error when default city not in list", async () => {
    const settings: Settings = { defaultCity: "Barcelona", unit: "celsius" };
    const { getDefaultCityWeather } = await import("../../src/actions/getWeather");

    await getDefaultCityWeather(mockRl, [madrid], settings);

    expect(logged.some((l) => l.includes("no está en la lista"))).toBe(true);
  });

  test("fetches and prints weather successfully", async () => {
    const settings: Settings = { defaultCity: "Madrid", unit: "celsius" };
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 22 },
        current_units: { temperature_2m: "°C" },
      }),
    });

    const { getDefaultCityWeather } = await import("../../src/actions/getWeather");
    await getDefaultCityWeather(mockRl, [madrid], settings);

    expect(logged.some((l) => l.includes("Madrid, Spain"))).toBe(true);
    expect(logged.some((l) => l.includes("22"))).toBe(true);
    expect(logged.some((l) => l.includes("°C"))).toBe(true);
  });

  test("handles API error gracefully", async () => {
    const settings: Settings = { defaultCity: "Madrid", unit: "celsius" };
    mockFetch.mockResolvedValue({ ok: false, status: 500 });

    const { getDefaultCityWeather } = await import("../../src/actions/getWeather");
    await getDefaultCityWeather(mockRl, [madrid], settings);

    expect(logged.some((l) => l.includes("Error al obtener el clima"))).toBe(true);
  });
});

describe("getAllCitiesWeather", () => {
  test("prints error when no cities", async () => {
    const { getAllCitiesWeather } = await import("../../src/actions/getWeather");

    await getAllCitiesWeather(mockRl, [], { defaultCity: null, unit: "celsius" });

    expect(logged.some((l) => l.includes("No hay ciudades guardadas"))).toBe(true);
  });

  test("fetches and prints weather for all cities", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 20 },
        current_units: { temperature_2m: "°C" },
      }),
    });

    const { getAllCitiesWeather } = await import("../../src/actions/getWeather");
    await getAllCitiesWeather(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(logged.some((l) => l.includes("Madrid, Spain"))).toBe(true);
    expect(logged.some((l) => l.includes("Tokyo"))).toBe(true);
  });

  test("continues on per-city API error", async () => {
    mockFetch
      .mockImplementationOnce(() => Promise.resolve({ ok: false, status: 500 }))
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            current: { temperature_2m: 25 },
            current_units: { temperature_2m: "°C" },
          }),
        }),
      );

    const { getAllCitiesWeather } = await import("../../src/actions/getWeather");
    await getAllCitiesWeather(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(logged.some((l) => l.includes("Madrid"))).toBe(true);
    expect(logged.some((l) => l.includes("25"))).toBe(true);
  });
});
