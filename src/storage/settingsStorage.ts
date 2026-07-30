import type { TemperatureUnit } from "../types/Weather";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { STORAGE_DIR, SETTINGS_FILE } from "../utils/constants";

export interface Settings {
  defaultCity: string | null;
  unit: TemperatureUnit;
}

const defaults: Settings = { defaultCity: null, unit: "celsius" };

function getDataDir(): string {
  const base = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");
  return join(base, STORAGE_DIR);
}

function getFilePath(): string {
  return join(getDataDir(), SETTINGS_FILE);
}

export function loadSettings(): Settings {
  const filePath = getFilePath();
  if (!existsSync(filePath)) return { ...defaults };
  try {
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as Settings;
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(settings: Settings): void {
  const dir = getDataDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(getFilePath(), JSON.stringify(settings, null, 2), "utf-8");
}
