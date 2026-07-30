import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { loadCities, saveCities } from "../storage/citiesStorage";
import { loadSettings, saveSettings } from "../storage/settingsStorage";
import { printBanner, printSuccess, printError } from "./output";
import { askQuestion, pressEnter } from "./input";
import { getDefaultCityWeather, getAllCitiesWeather } from "../actions/getWeather";
import { addCity } from "../actions/addCity";
import { removeCity } from "../actions/removeCity";
import { setDefaultCity } from "../actions/setDefaultCity";

export async function run(): Promise<void> {
  const rl = createInterface({ input: stdin, output: stdout });
  let cities = loadCities();
  let settings = loadSettings();
  let running = true;

  while (running) {
    printBanner(settings, cities.length);
    const option = await askQuestion(rl, "  Selecciona una opción: ");
    cities = loadCities();
    settings = loadSettings();

    switch (option) {
      case "1":
        await getDefaultCityWeather(rl, cities, settings);
        break;

      case "2":
        await getAllCitiesWeather(rl, cities, settings);
        break;

      case "3": {
        const result = await addCity(rl, cities);
        if (result) {
          saveCities(result);
          cities = result;
        }
        break;
      }

      case "4": {
        const result = await removeCity(rl, cities, settings);
        if (result) {
          cities = result.cities;
          settings = result.settings;
          saveCities(cities);
          saveSettings(settings);
        }
        break;
      }

      case "5": {
        const result = await setDefaultCity(rl, cities, settings);
        if (result) {
          settings = result;
          saveSettings(settings);
        }
        break;
      }

      case "8": {
        settings.unit = settings.unit === "celsius" ? "fahrenheit" : "celsius";
        saveSettings(settings);
        const symbol = settings.unit === "celsius" ? "°C" : "°F";
        printSuccess(`Unidad cambiada a ${symbol}.`);
        await pressEnter(rl);
        break;
      }

      case "9":
        running = false;
        break;

      default:
        printError("Opción inválida.");
        await pressEnter(rl);
    }
  }

  rl.close();
}
