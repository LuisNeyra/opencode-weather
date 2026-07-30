import type { Interface } from "node:readline/promises";
import type { City } from "../types/City";
import type { Settings } from "../storage/settingsStorage";
import { printSuccess, printError, printCityList } from "../presentation/output";
import { askQuestion, pressEnter } from "../presentation/input";

export async function removeCity(
  rl: Interface,
  cities: City[],
  settings: Settings,
): Promise<{ cities: City[]; settings: Settings } | null> {
  if (cities.length === 0) {
    printError("No hay ciudades guardadas.");
    await pressEnter(rl);
    return null;
  }

  printCityList(cities);
  const idxStr = await askQuestion(rl, "\n  Número de ciudad a eliminar: ");
  const idx = parseInt(idxStr, 10) - 1;
  if (isNaN(idx) || idx < 0 || idx >= cities.length) {
    printError("Opción inválida.");
    await pressEnter(rl);
    return null;
  }

  const removed = cities[idx]!;
  const newCities = cities.filter((_, i) => i !== idx);
  const newSettings: Settings = { ...settings };
  if (newSettings.defaultCity === removed.name) {
    newSettings.defaultCity = null;
  }

  printSuccess(`${removed.name} eliminada.`);
  await pressEnter(rl);
  return { cities: newCities, settings: newSettings };
}
