import type { Interface } from "node:readline/promises";
import type { City } from "../types/City";
import { searchCity } from "../api/geocoding";
import { cityDisplay } from "../utils/format";
import { printSuccess, printError, printInfo } from "../presentation/output";
import { askQuestion, askSelection, pressEnter } from "../presentation/input";

export async function addCity(rl: Interface, cities: City[]): Promise<City[] | null> {
  const query = await askQuestion(rl, "\n  Nombre de la ciudad: ");
  if (!query) {
    printError("Nombre inválido.");
    await pressEnter(rl);
    return null;
  }

  const results = await searchCity(query);
  if (results.length === 0) {
    printError("No se encontró ninguna ciudad con ese nombre.");
    await pressEnter(rl);
    return null;
  }

  let chosen: City;
  if (results.length === 1) {
    chosen = results[0]!;
    printInfo(`Se encontró: ${cityDisplay(chosen)}`);
    const confirm = (await askQuestion(rl, "  ¿Agregar? (s/n): ")).toLowerCase();
    if (confirm !== "s" && confirm !== "si" && confirm !== "y" && confirm !== "yes") {
      printInfo("Cancelado.");
      await pressEnter(rl);
      return null;
    }
  } else {
    console.log(`\n  Se encontraron ${results.length} ciudades:`);
    for (let i = 0; i < results.length; i++) {
      console.log(`  ${i + 1}. ${cityDisplay(results[i]!)}`);
    }
    const idx = await askSelection(rl, results.length);
    if (idx === null) {
      printError("Opción inválida.");
      await pressEnter(rl);
      return null;
    }
    chosen = results[idx]!;
  }

  if (cities.some((c) => c.name === chosen.name)) {
    printInfo(`${cityDisplay(chosen)} ya está en la lista.`);
    await pressEnter(rl);
    return null;
  }

  printSuccess(`${cityDisplay(chosen)} agregada.`);
  await pressEnter(rl);
  return [...cities, chosen];
}
