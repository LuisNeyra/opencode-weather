import type { Interface } from "node:readline/promises";
import type { City } from "../types/City";
import type { Settings } from "../storage/settingsStorage";
import { fetchWeather } from "../api/weather";
import { printWeather, printError } from "../presentation/output";
import { pressEnter } from "../presentation/input";

export async function getDefaultCityWeather(
  rl: Interface,
  cities: City[],
  settings: Settings,
): Promise<void> {
  if (!settings.defaultCity) {
    printError("No hay una ciudad default configurada.");
    await pressEnter(rl);
    return;
  }
  const city = cities.find((c) => c.name === settings.defaultCity);
  if (!city) {
    printError("La ciudad default no está en la lista de ciudades guardadas.");
    await pressEnter(rl);
    return;
  }
  try {
    const weather = await fetchWeather(city, settings.unit);
    printWeather(weather);
  } catch (e) {
    printError(`Error al obtener el clima: ${(e as Error).message}`);
  }
  await pressEnter(rl);
}

export async function getAllCitiesWeather(
  rl: Interface,
  cities: City[],
  settings: Settings,
): Promise<void> {
  if (cities.length === 0) {
    printError("No hay ciudades guardadas.");
    await pressEnter(rl);
    return;
  }
  for (const city of cities) {
    try {
      const weather = await fetchWeather(city, settings.unit);
      printWeather(weather);
    } catch (e) {
      printError(`Error al obtener clima de ${city.name}: ${(e as Error).message}`);
    }
  }
  await pressEnter(rl);
}
