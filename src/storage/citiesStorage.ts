import type { City } from "../types/City";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { STORAGE_DIR, CITIES_FILE } from "../utils/constants";

function getDataDir(): string {
  const base = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");
  return join(base, STORAGE_DIR);
}

function getFilePath(): string {
  return join(getDataDir(), CITIES_FILE);
}

export function loadCities(): City[] {
  const filePath = getFilePath();
  if (!existsSync(filePath)) return [];
  try {
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as City[];
  } catch {
    return [];
  }
}

export function saveCities(cities: City[]): void {
  const dir = getDataDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(getFilePath(), JSON.stringify(cities, null, 2), "utf-8");
}
