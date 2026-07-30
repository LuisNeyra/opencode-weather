import { describe, test, expect, mock, spyOn, beforeEach, afterEach } from "bun:test";
import type { Interface } from "node:readline/promises";
import type { City } from "../../src/types/City";

const mockFetch = mock();
const mockQuestion = mock(() => Promise.resolve(""));

const mockRl = { question: mockQuestion } as unknown as Interface;

function mockFetchResponse(data: unknown) {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => data,
  });
}

let consoleSpy: ReturnType<typeof spyOn>;
let logged: string[];

beforeEach(() => {
  globalThis.fetch = mockFetch;
  logged = [];
  consoleSpy = spyOn(console, "log").mockImplementation((...args: string[]) => {
    logged.push(args.join(" "));
  });
  mockFetch.mockReset();
  mockQuestion.mockReset();
});

afterEach(() => {
  consoleSpy.mockRestore();
});

describe("addCity", () => {
  test("returns null on empty query", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("  "));

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválido"))).toBe(true);
  });

  test("returns null when no cities found", async () => {
    mockQuestion.mockImplementation(() => Promise.resolve("Madrid"));
    mockFetchResponse({ results: [] });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("No se encontró"))).toBe(true);
  });

  test("adds a single result when confirmed with s", async () => {
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"))
      .mockImplementationOnce(() => Promise.resolve("s"));
    mockFetchResponse({
      results: [{ name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" }],
    });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).not.toBeNull();
    expect(result).toHaveLength(1);
    expect(result![0]!.name).toBe("Madrid");
    expect(logged.some((l) => l.includes("agregada"))).toBe(true);
  });

  test("cancels adding a single result", async () => {
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"))
      .mockImplementationOnce(() => Promise.resolve("n"));
    mockFetchResponse({
      results: [{ name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" }],
    });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("Cancelado"))).toBe(true);
  });

  test("selects from multiple results", async () => {
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"));
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("2"));
    mockFetchResponse({
      results: [
        { name: "Madrid Capital", latitude: 40.42, longitude: -3.7, country: "Spain" },
        { name: "Madrid del Sur", latitude: 39.5, longitude: -4.5, country: "Spain" },
      ],
    });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).not.toBeNull();
    expect(result).toHaveLength(1);
    expect(result![0]!.name).toBe("Madrid del Sur");
  });

  test("returns null on invalid selection from multiple", async () => {
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"))
      .mockImplementationOnce(() => Promise.resolve("abc"));
    mockFetchResponse({
      results: [
        { name: "Madrid Capital", latitude: 40.42, longitude: -3.7, country: "Spain" },
        { name: "Madrid del Sur", latitude: 39.5, longitude: -4.5, country: "Spain" },
      ],
    });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, []);

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("inválida"))).toBe(true);
  });

  test("rejects duplicate city", async () => {
    const madrid: City = { name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" };
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"))
      .mockImplementationOnce(() => Promise.resolve("s"));
    mockFetchResponse({
      results: [{ name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" }],
    });

    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, [madrid]);

    expect(result).toBeNull();
    expect(logged.some((l) => l.includes("ya está"))).toBe(true);
  });

  test("returns immutable new array", async () => {
    mockQuestion
      .mockImplementationOnce(() => Promise.resolve("Madrid"))
      .mockImplementationOnce(() => Promise.resolve("s"));
    mockFetchResponse({
      results: [{ name: "Madrid", latitude: 40.42, longitude: -3.7, country: "Spain" }],
    });

    const existing: City[] = [];
    const { addCity } = await import("../../src/actions/addCity");
    const result = await addCity(mockRl, existing);

    expect(result).not.toBe(existing);
    expect(existing).toHaveLength(0);
    expect(result).toHaveLength(1);
  });
});
