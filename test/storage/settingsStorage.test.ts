import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadSettings, saveSettings } from "../../src/storage/settingsStorage";
import type { Settings } from "../../src/storage/settingsStorage";

let tmpDir: string;
const ORIGINAL_XDG = process.env.XDG_CONFIG_HOME;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), "weather-settings-test-"));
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

describe("settingsStorage", () => {
  test("loadSettings returns defaults when file missing", () => {
    const settings = loadSettings();
    expect(settings).toEqual({ defaultCity: null, unit: "celsius" });
  });

  test("loadSettings returns a copy of defaults (immutability)", () => {
    const s1 = loadSettings();
    const s2 = loadSettings();
    s1.defaultCity = "Madrid";
    expect(s2.defaultCity).toBeNull();
  });

  test("saveSettings and loadSettings round-trip correctly", () => {
    const settings: Settings = { defaultCity: "Madrid", unit: "fahrenheit" };
    saveSettings(settings);
    const loaded = loadSettings();
    expect(loaded).toEqual(settings);
  });

  test("loadSettings returns defaults on corrupt JSON", () => {
    saveSettings({ defaultCity: null, unit: "celsius" });
    const filePath = join(tmpDir, "weather-cli", "settings.json");
    writeFileSync(filePath, "not-valid-json", "utf-8");
    const loaded = loadSettings();
    expect(loaded).toEqual({ defaultCity: null, unit: "celsius" });
  });

  test("loadSettings returns defaults with unit celsius", () => {
    const settings = loadSettings();
    expect(settings.unit).toBe("celsius");
  });
});
