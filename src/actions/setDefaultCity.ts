import type { Interface } from "node:readline/promises";
import type { City } from "../types/City";
import type { Settings } from "../storage/settingsStorage";
import { cityDisplay } from "../utils/format";
import { printSuccess, printError, printCityList } from "../presentation/output";
import { askQuestion, pressEnter } from "../presentation/input";

export async function setDefaultCity(
  rl: Interface,
  cities: City[],
  settings: Settings,
): Promise<Settings | null> {
  if (cities.length === 0) {
    printError("No hay ciudades guardadas. Agrega una primero.");
    await pressEnter(rl);
    return null;
  }

  printCityList(cities);
  const idxStr = await askQuestion(rl, "\n  Número de ciudad default: ");
  const idx = parseInt(idxStr, 10) - 1;
  if (isNaN(idx) || idx < 0 || idx >= cities.length) {
    printError("Opción inválida.");
    await pressEnter(rl);
    return null;
  }

  const chosen = cities[idx]!;
  printSuccess(`Ciudad default: ${cityDisplay(chosen)}`);
  await pressEnter(rl);
  return { ...settings, defaultCity: chosen.name };
}
