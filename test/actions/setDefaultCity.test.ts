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

describe("setDefaultCity", () => {
  test("returns null when no cities", async () => {
    const { setDefaultCity } = await import("../../src/actions/setDefaultCity");
    const result = await setDefaultCity(mockRl, [], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("No hay ciudades guardadas"))).toBe(true);
  });

  test("sets default city at valid index", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("2"));

    const { setDefaultCity } = await import("../../src/actions/setDefaultCity");
    const result = await setDefaultCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).not.toBeNull();
    expect(result!.defaultCity).toBe("Tokyo");
  });

  test("returns null on invalid index (NaN)", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("abc"));

    const { setDefaultCity } = await import("../../src/actions/setDefaultCity");
    const result = await setDefaultCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválida"))).toBe(true);
  });

  test("returns null on out-of-range index", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("10"));

    const { setDefaultCity } = await import("../../src/actions/setDefaultCity");
    const result = await setDefaultCity(mockRl, [madrid, tokyo], { defaultCity: null, unit: "celsius" });

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválida"))).toBe(true);
  });

  test("returns new settings object (immutable)", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("1"));

    const settings: Settings = { defaultCity: null, unit: "celsius" };
    const { setDefaultCity } = await import("../../src/actions/setDefaultCity");
    const result = await setDefaultCity(mockRl, [madrid], settings);

    expect(result).not.toBe(settings);
    expect(settings.defaultCity).toBeNull();
    expect(result!.defaultCity).toBe("Madrid");
  });
});
