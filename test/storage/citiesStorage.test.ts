import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadCities, saveCities } from "../../src/storage/citiesStorage";
import type { City } from "../../src/types/City";

let tmpDir: string;
const ORIGINAL_XDG = process.env.XDG_CONFIG_HOME;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), "weather-cities-test-"));
  process.env.XDG_CONFIG_HOME = tmpDir;
});

afterEach(() => {
  rmSync(tmpDir, { recursive: true, force: true });
  if (ORIGINAL_XDG === undefined) {
    delete process.env.XDG_CONFIG_HOME;
  } else {
    process.env.XDG_CONFIG_HOME = ORIGINAL_XDG;
  }
});

describe("citiesStorage", () => {
  test("loadCities returns empty array when file missing", () => {
    expect(loadCities()).toEqual([]);
  });

  test("saveCities and loadCities round-trip correctly", () => {
    const cities: City[] = [
      { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" },
      { name: "Tokyo", latitude: 35.68, longitude: 139.69 },
    ];
    saveCities(cities);
    const loaded = loadCities();
    expect(loaded).toEqual(cities);
  });

  test("loadCities returns empty array on corrupt JSON", () => {
    saveCities([]);
    const filePath = join(tmpDir, "weather-cli", "cities.json");
    writeFileSync(filePath, "not-valid-json", "utf-8");
    expect(loadCities()).toEqual([]);
  });

  test("saveCities creates config directory if missing", () => {
    saveCities([]);
    const dir = join(tmpDir, "weather-cli");
    expect(existsSync(dir)).toBe(true);
  });

  test("saveCities writes valid JSON", () => {
    const cities: City[] = [
      { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" },
    ];
    saveCities(cities);
    const filePath = join(tmpDir, "weather-cli", "cities.json");
    const raw = readFileSync(filePath, "utf-8");
    expect(JSON.parse(raw)).toEqual(cities);
  });
});
