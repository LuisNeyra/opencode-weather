import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadConfig, saveConfig } from "./storage";

let tmpDir: string;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), "weather-test-"));
  process.env.XDG_CONFIG_HOME = tmpDir;
});

afterEach(() => {
  delete process.env.XDG_CONFIG_HOME;
  rmSync(tmpDir, { recursive: true, force: true });
});

describe("loadConfig", () => {
  test("returns defaults when file does not exist", () => {
    const cfg = loadConfig();
    expect(cfg.defaultCity).toBeNull();
    expect(cfg.savedCities).toEqual([]);
    expect(cfg.unit).toBe("celsius");
  });

  test("returns defaults when JSON is corrupted", () => {
    const dir = join(tmpDir, "weather-cli");
    const file = join(dir, "weather-data.json");
    writeFileSync(file, "not-json", "utf-8");
    const cfg = loadConfig();
    expect(cfg.defaultCity).toBeNull();
    expect(cfg.unit).toBe("celsius");
  });

  test("reads saved data", () => {
    const data = {
      defaultCity: "Ottawa",
      savedCities: [{ name: "Ottawa", latitude: 45.42, longitude: -75.69, country: "Canadá" }],
      unit: "fahrenheit" as const,
    };
    saveConfig(data);
    const cfg = loadConfig();
    expect(cfg.defaultCity).toBe("Ottawa");
    expect(cfg.savedCities).toHaveLength(1);
    expect(cfg.savedCities[0]!.name).toBe("Ottawa");
    expect(cfg.unit).toBe("fahrenheit");
  });
});

describe("saveConfig", () => {
  test("creates directory and writes file", () => {
    const cfg = {
      defaultCity: null,
      savedCities: [
        { name: "London", latitude: 51.5, longitude: -0.13, country: "UK" },
      ],
      unit: "celsius" as const,
    };
    saveConfig(cfg);
    const filePath = join(tmpDir, "weather-cli", "weather-data.json");
    expect(existsSync(filePath)).toBeTrue();
    const raw = JSON.parse(readFileSync(filePath, "utf-8"));
    expect(raw.defaultCity).toBeNull();
    expect(raw.savedCities).toHaveLength(1);
    expect(raw.savedCities[0]!.name).toBe("London");
  });
});
