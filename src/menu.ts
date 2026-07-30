import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { Config } from "./types";
import { loadConfig, saveConfig } from "./storage";
import { searchCity } from "./geocoding";
import { fetchWeather } from "./forecast";

function showBanner(config: Config): void {
  const unitSymbol = config.unit === "celsius" ? "°C" : "°F";
  const cityCount = config.savedCities.length;

  console.log(`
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
════════════════════════════════════════`);
}

function showWeatherResult(cityDisplay: string, temperature: number, unit: string): void {
  console.log(`
════════════════════════════════════════
  ${cityDisplay}
  ${temperature}${unit}
════════════════════════════════════════`);
}

function listCities(config: Config): void {
  if (config.savedCities.length === 0) {
    console.log("\n  No hay ciudades guardadas.");
    return;
  }
  console.log("\n  Ciudades guardadas:");
  for (let i = 0; i < config.savedCities.length; i++) {
    const c = config.savedCities[i]!;
    const display = c.country ? `${c.name}, ${c.country}` : c.name;
    console.log(`  ${i + 1}. ${display}`);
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
          console.log("\n  No hay una ciudad default configurada.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const city = config.savedCities.find((c) => c.name === config.defaultCity);
        if (!city) {
          console.log("\n  La ciudad default no está en la lista de ciudades guardadas.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        try {
          const weather = await fetchWeather(city, config.unit);
          showWeatherResult(weather.cityDisplay, weather.temperature, weather.unit);
        } catch (e) {
          console.log(`\n  Error al obtener el clima: ${(e as Error).message}`);
        }
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "2": {
        if (config.savedCities.length === 0) {
          console.log("\n  No hay ciudades guardadas.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        for (const city of config.savedCities) {
          try {
            const weather = await fetchWeather(city, config.unit);
            showWeatherResult(weather.cityDisplay, weather.temperature, weather.unit);
          } catch (e) {
            console.log(`\n  Error al obtener clima de ${city.name}: ${(e as Error).message}`);
          }
        }
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "3": {
        const query = await rl.question("\n  Nombre de la ciudad: ");
        if (!query.trim()) {
          console.log("\n  Nombre inválido.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const city = await searchCity(query.trim());
        if (!city) {
          console.log("\n  No se encontró ninguna ciudad con ese nombre.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const displayName = city.country ? `${city.name}, ${city.country}` : city.name;
        const alreadyExists = config.savedCities.some((c) => c.name === city.name);
        if (alreadyExists) {
          console.log(`\n  ${displayName} ya está en la lista.`);
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        config.savedCities.push(city);
        saveConfig(config);
        console.log(`\n  ${displayName} agregada.`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "4": {
        if (config.savedCities.length === 0) {
          console.log("\n  No hay ciudades guardadas.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        listCities(config);
        const idxStr = await rl.question("\n  Número de ciudad a eliminar: ");
        const idx = parseInt(idxStr.trim(), 10) - 1;
        if (isNaN(idx) || idx < 0 || idx >= config.savedCities.length) {
          console.log("\n  Opción inválida.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const removed = config.savedCities.splice(idx, 1)[0]!;
        if (config.defaultCity === removed.name) {
          config.defaultCity = null;
        }
        saveConfig(config);
        console.log(`\n  ${removed.name} eliminada.`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "5": {
        if (config.savedCities.length === 0) {
          console.log("\n  No hay ciudades guardadas. Agrega una primero.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        listCities(config);
        const idxStr = await rl.question("\n  Número de ciudad default: ");
        const idx = parseInt(idxStr.trim(), 10) - 1;
        if (isNaN(idx) || idx < 0 || idx >= config.savedCities.length) {
          console.log("\n  Opción inválida.");
          await rl.question("\n  Presiona Enter para continuar...");
          break;
        }
        const chosen = config.savedCities[idx]!;
        config.defaultCity = chosen.name;
        saveConfig(config);
        const display = chosen.country ? `${chosen.name}, ${chosen.country}` : chosen.name;
        console.log(`\n  Ciudad default: ${display}`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "8": {
        config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
        saveConfig(config);
        const symbol = config.unit === "celsius" ? "°C" : "°F";
        console.log(`\n  Unidad cambiada a ${symbol}.`);
        await rl.question("\n  Presiona Enter para continuar...");
        break;
      }

      case "9":
        running = false;
        break;

      default:
        console.log("\n  Opción inválida.");
        await rl.question("\n  Presiona Enter para continuar...");
    }
  }

  rl.close();
}
