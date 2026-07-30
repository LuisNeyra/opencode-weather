import type { Interface } from "node:readline/promises";

export async function askQuestion(rl: Interface, prompt: string): Promise<string> {
  return (await rl.question(prompt)).trim();
}

export async function askSelection(rl: Interface, max: number): Promise<number | null> {
  const input = (await rl.question("  Selecciona una (número): ")).trim();
  const idx = parseInt(input, 10) - 1;
  if (isNaN(idx) || idx < 0 || idx >= max) return null;
  return idx;
}

export async function pressEnter(rl: Interface): Promise<void> {
  await rl.question("\n  Presiona Enter para continuar...");
}
