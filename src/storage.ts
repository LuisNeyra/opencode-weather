import type { Config } from "./types";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

function getDataDir(): string {
  const base = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");
  return join(base, "weather-cli");
}

function getFilePath(): string {
  return join(getDataDir(), "weather-data.json");
}

export function loadConfig(): Config {
  const filePath = getFilePath();
  if (!existsSync(filePath)) {
    return { defaultCity: null, savedCities: [], unit: "celsius" };
  }
  try {
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as Config;
  } catch {
    return { defaultCity: null, savedCities: [], unit: "celsius" };
  }
}

export function saveConfig(config: Config): void {
  const dir = getDataDir();
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  const filePath = getFilePath();
  writeFileSync(filePath, JSON.stringify(config, null, 2), "utf-8");
}
