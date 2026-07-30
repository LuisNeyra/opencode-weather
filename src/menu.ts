import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { City, Config } from "./types";
import { loadConfig, saveConfig } from "./storage";
import { searchCity } from "./geocoding";
import { fetchWeather } from "./forecast";
import { cyan, yellow, green, red } from "./colors";

function cityDisplay(city: City): string {
  let label = city.name;
  if (city.country) label += `, ${city.country}`;
  if (city.admin1) label += ` (${city.admin1})`;
  return label;
}

function showBanner(config: Config): void {
  const unitSymbol = config.unit === "celsius" ? "°C" : "°F";
  const cityCount = config.savedCities.length;

  console.log(cyan(`
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (${cityCount})
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  8. Ajustes (${unitSymbol})
  9. Salir
════════════════════════════════════════`));
}

function showWeatherResult(cityLabel: string, temperature: number, unit: string): void {
  console.log(`
════════════════════════════════════════
  ${cityLabel}
  ${yellow(`${temperature}${unit}`)}
════════════════════════════════════════`);
}

function listCities(config: Config): void {
  if (config.savedCities.length === 0) {
    console.log(`\n  ${red("No hay ciudades guardadas.")}`);
    return;
  }
  console.log("\n  Ciudades guardadas:");
  for (let i = 0; i < config.savedCities.length; i++) {
    console.log(`  ${i + 1}. ${cityDisplay(config.savedCities[i]!)}`);
  }
}

export async function run(): Promise<void> {
  const rl = createInterface({ input: stdin, output: stdout });
  let config = loadConfig();
  let running = true;

  while (running) {
    showBanner(config);
    const option = (await rl.question("  Selecciona una opción: ")).trim();

    switch (option) {
      case "1": {
        if (!config.defaultCity) {
          console.log(`\n  ${red("No hay una ciudad default configurada.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const city = config.savedCities.find((c) => c.name === config.defaultCity);
        if (!city) {
          console.log(`\n  ${red("La ciudad default no está en la lista de ciudades guardadas.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        try {
          const weather = await fetchWeather(city, config.unit);
          showWeatherResult(weather.cityDisplay, weather.temperature, weather.unit);
        } catch (e) {
          console.log(`\n  ${red(`Error al obtener el clima: ${(e as Error).message}`)}`);
        }
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "2": {
        if (config.savedCities.length === 0) {
          console.log(`\n  ${red("No hay ciudades guardadas.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        for (const city of config.savedCities) {
          try {
            const weather = await fetchWeather(city, config.unit);
            showWeatherResult(weather.cityDisplay, weather.temperature, weather.unit);
          } catch (e) {
            console.log(`\n  ${red(`Error al obtener clima de ${city.name}: ${(e as Error).message}`)}`);
          }
        }
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "3": {
        const query = await rl.question("\n  Nombre de la ciudad: ");
        if (!query.trim()) {
          console.log(`\n  ${red("Nombre inválido.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const cities = await searchCity(query.trim());
        if (cities.length === 0) {
          console.log(`\n  ${red("No se encontró ninguna ciudad con ese nombre.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }

        let chosen: City;
        if (cities.length === 1) {
          chosen = cities[0]!;
          const label = cityDisplay(chosen);
          console.log(`\n  Se encontró: ${label}`);
          const confirm = (await rl.question("  ¿Agregar? (s/n): ")).trim().toLowerCase();
          if (confirm !== "s" && confirm !== "si" && confirm !== "y" && confirm !== "yes") {
            console.log(`\n  ${yellow("Cancelado.")}`);
            await rl.question("\n  Presiona Enter para continuar...");
            break;
          }
        } else {
          console.log(`\n  Se encontraron ${cities.length} ciudades:`);
          for (let i = 0; i < cities.length; i++) {
            console.log(`  ${i + 1}. ${cityDisplay(cities[i]!)}`);
          }
          const idxStr = await rl.question("\n  Selecciona una (número): ");
          const idx = parseInt(idxStr.trim(), 10) - 1;
          if (isNaN(idx) || idx < 0 || idx >= cities.length) {
            console.log(`\n  ${red("Opción inválida.")}`);
            await rl.question("\n  Presiona Enter para continuar...");
            break;
          }
          chosen = cities[idx]!;
        }

        const alreadyExists = config.savedCities.some((c) => c.name === chosen.name);
        if (alreadyExists) {
          console.log(`\n  ${yellow(`${cityDisplay(chosen)} ya está en la lista.`)}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }

        config.savedCities.push(chosen);
        saveConfig(config);
        console.log(`\n  ${green(`${cityDisplay(chosen)} agregada.`)}`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "4": {
        if (config.savedCities.length === 0) {
          console.log(`\n  ${red("No hay ciudades guardadas.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        listCities(config);
        const idxStr = await rl.question("\n  Número de ciudad a eliminar: ");
        const idx = parseInt(idxStr.trim(), 10) - 1;
        if (isNaN(idx) || idx < 0 || idx >= config.savedCities.length) {
          console.log(`\n  ${red("Opción inválida.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const removed = config.savedCities.splice(idx, 1)[0]!;
        if (config.defaultCity === removed.name) {
          config.defaultCity = null;
        }
        saveConfig(config);
        console.log(`\n  ${green(`${removed.name} eliminada.`)}`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "5": {
        if (config.savedCities.length === 0) {
          console.log(`\n  ${red("No hay ciudades guardadas. Agrega una primero.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        listCities(config);
        const idxStr = await rl.question("\n  Número de ciudad default: ");
        const idx = parseInt(idxStr.trim(), 10) - 1;
        if (isNaN(idx) || idx < 0 || idx >= config.savedCities.length) {
          console.log(`\n  ${red("Opción inválida.")}`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const chosen = config.savedCities[idx]!;
        config.defaultCity = chosen.name;
        saveConfig(config);
        console.log(`\n  ${green(`Ciudad default: ${cityDisplay(chosen)}`)}`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "8": {
        config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
        saveConfig(config);
        const symbol = config.unit === "celsius" ? "°C" : "°F";
        console.log(`\n  ${green(`Unidad cambiada a ${symbol}.`)}`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "9":
        running = false;
        break;

      default:
        console.log(`\n  ${red("Opción inválida.")}`);
        await rl.question("\n  Presiona Enter para continuar...");
    }
  }

  rl.close();
}
