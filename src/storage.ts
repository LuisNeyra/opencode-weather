import type { Config } from "./types";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const FILE_NAME = "weather-data.json";

function getFilePath(): string {
  return join(process.cwd(), FILE_NAME);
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
  const filePath = getFilePath();
  writeFileSync(filePath, JSON.stringify(config, null, 2), "utf-8");
}
