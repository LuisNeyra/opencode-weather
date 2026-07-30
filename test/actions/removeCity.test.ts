import { describe, test, expect, mock, spyOn, beforeEach, afterEach } from "bun:test";
import type { Interface } from "node:readline/promises";
import type { City } from "../../src/types/City";
import type { Settings } from "../../src/storage/settingsStorage";

const mockQuestion = mock(() => Promise.resolve(""));
const mockRl = { question: mockQuestion } as unknown as Interface;

let consoleSpy: ReturnType<typeof spyOn>;
let logged: string[];

const madrid: City = { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" };
const tokyo: City = { name: "Tokyo", latitude: 35.68, longitude: 139.69 };

beforeEach(() => {
  logged = [];
  consoleSpy = spyOn(console, "log").mockImplementation((...args: string[]) => {
    logged.push(args.join(" "));
  });
  mockQuestion.mockReset();
});

afterEach(() => {
  consoleSpy.mockRestore();
});

describe("removeCity", () => {
  test("returns null when no cities", async () => {
    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  test("removes city at valid index", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("2"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).not.toBeNull();
    expect(result!.cities).toHaveLength(1);
    expect(result!.cities[0]!.name).toBe("Madrid");
    expect(logged.some((l) => l.includes("eliminada"))).toBe(true);
  });

  test("clears defaultCity when removed city was default", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("1"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid, tokyo], {
      defaultCity: "Madrid",
      unit: "celsius",
    });

    expect(result).not.toBeNull();
    expect(result!.settings.defaultCity).toBeNull();
  });

  test("preserves defaultCity when different city removed", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("2"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid, tokyo], {
      defaultCity: "Madrid",
      unit: "celsius",
    });

    expect(result).not.toBeNull();
    expect(result!.settings.defaultCity).toBe("Madrid");
  });

  test("returns null on invalid index (NaN)", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("abc"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválida"))).toBe(true);
  });

  test("returns null on out-of-range index", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("10"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválida"))).toBe(true);
  });

  test("returns empty array when removing the only city", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("1"));

    const { removeCity } = await import("../../src/actions/removeCity");
    const result = await removeCity(mockRl, [madrid], { defaultCity: null, unit: "celsius" });

    expect(result).not.toBeNull();
    expect(result!.cities).toEqual([]);
  });
});
