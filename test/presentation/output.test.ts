import { describe, test, expect, spyOn, beforeEach, afterEach } from "bun:test";
import type { Settings } from "../../src/storage/settingsStorage";
import type { WeatherData } from "../../src/types/Weather";
import type { City } from "../../src/types/City";
import {
  printBanner,
  printWeather,
  printSuccess,
  printError,
  printInfo,
  printCityList,
} from "../../src/presentation/output";

let spy: ReturnType<typeof spyOn>;
let logged: string[];

beforeEach(() => {
  logged = [];
  spy = spyOn(console, "log").mockImplementation((...args: string[]) => {
    logged.push(args.join(" "));
  });
});

afterEach(() => {
  spy.mockRestore();
});

describe("output", () => {
  test("printBanner shows title and unit symbol", () => {
    const settings: Settings = { defaultCity: "Madrid", unit: "celsius" };
    printBanner(settings, 3);
    expect(logged.some((l) => l.includes("WEATHER CLI"))).toBe(true);
    expect(logged.some((l) => l.includes("°C"))).toBe(true);
  });

  test("printBanner shows fahrenheit symbol", () => {
    const settings: Settings = { defaultCity: null, unit: "fahrenheit" };
    printBanner(settings, 0);
    expect(logged.some((l) => l.includes("°F"))).toBe(true);
  });

  test("printBanner shows city count", () => {
    const settings: Settings = { defaultCity: null, unit: "celsius" };
    printBanner(settings, 5);
    expect(logged.some((l) => l.includes("(5)"))).toBe(true);
  });

  test("printWeather shows city and temperature", () => {
    const data: WeatherData = {
      temperature: 22.5,
      unit: "°C",
      cityDisplay: "Madrid, Spain",
    };
    printWeather(data);
    const all = logged.join("\n");
    expect(all).toContain("Madrid, Spain");
    expect(all).toContain("22.5°C");
  });

  test("printSuccess wraps in green", () => {
    printSuccess("OK!");
    expect(logged.join("")).toContain("\x1b[32m");
    expect(logged.join("")).toContain("OK!");
  });

  test("printError wraps in red", () => {
    printError("Error!");
    expect(logged.join("")).toContain("\x1b[31m");
    expect(logged.join("")).toContain("Error!");
  });

  test("printInfo wraps in yellow", () => {
    printInfo("Info!");
    expect(logged.join("")).toContain("\x1b[33m");
    expect(logged.join("")).toContain("Info!");
  });

  test("printCityList prints cities numbered", () => {
    const cities: City[] = [
      { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" },
      { name: "Tokyo", latitude: 35.68, longitude: 139.69 },
    ];
    printCityList(cities);
    const all = logged.join("\n");
    expect(all).toContain("1. Madrid, Spain");
    expect(all).toContain("2. Tokyo");
  });

  test("printCityList with empty list prints error", () => {
    printCityList([]);
    const all = logged.join("\n");
    expect(all).toContain("No hay ciudades guardadas");
  });
});
