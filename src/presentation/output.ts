import type { City } from "../types/City";
import type { Settings } from "../storage/settingsStorage";
import type { WeatherData } from "../types/Weather";
import { cyan, yellow, green, red, magenta } from "../utils/colors";
import { cityDisplay } from "../utils/format";

const menuColors = [cyan, yellow, green, magenta];

function coloredLabel(key: string, label: string, index: number): string {
  const color = menuColors[index % menuColors.length]!;
  return color(`  ${key}. ${label}`);
}

export function printBanner(settings: Settings, cityCount: number): void {
  const unitSymbol = settings.unit === "celsius" ? "°C" : "°F";

  console.log(`
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════`);
  console.log(coloredLabel("1", "Clima de ciudad default", 0));
  console.log(coloredLabel("2", `Clima de todas las ciudades (${cityCount})`, 1));
  console.log(coloredLabel("3", "Buscar y agregar ciudad", 2));
  console.log(coloredLabel("4", "Eliminar ciudad", 3));
  console.log(coloredLabel("5", "Establecer ciudad default", 0));
  console.log(coloredLabel("8", `Ajustes (${unitSymbol})`, 1));
  console.log(coloredLabel("9", "Salir", 2));
  console.log("════════════════════════════════════════");
}

export function printWeather(data: WeatherData): void {
  console.log(`
════════════════════════════════════════
  ${data.cityDisplay}
  ${yellow(`${data.temperature}${data.unit}`)}
════════════════════════════════════════`);
}

export function printSuccess(msg: string): void {
  console.log(`\n  ${green(msg)}`);
}

export function printError(msg: string): void {
  console.log(`\n  ${red(msg)}`);
}

export function printInfo(msg: string): void {
  console.log(`\n  ${yellow(msg)}`);
}

export function printCityList(cities: City[]): void {
  if (cities.length === 0) {
    printError("No hay ciudades guardadas.");
    return;
  }
  console.log("\n  Ciudades guardadas:");
  for (let i = 0; i < cities.length; i++) {
    console.log(`  ${i + 1}. ${cityDisplay(cities[i]!)}`);
  }
}
