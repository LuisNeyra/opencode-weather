import { describe, test, expect, mock, beforeEach, afterEach } from "bun:test";
import { searchCity } from "../../src/api/geocoding";

const mockFetch = mock();

beforeEach(() => {
  globalThis.fetch = mockFetch;
});

afterEach(() => {
  mockFetch.mockReset();
});

describe("searchCity", () => {
  test("returns cities on successful response", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            name: "Madrid",
            latitude: 40.42,
            longitude: -3.7,
            country: "Spain",
            admin1: "Comunidad de Madrid",
          },
          {
            name: "Madrid de los Montes",
            latitude: 39.5,
            longitude: -4.5,
            country: "Spain",
          },
        ],
      }),
    });

    const cities = await searchCity("Madrid");
    expect(cities).toHaveLength(2);
    expect(cities[0]!.name).toBe("Madrid");
    expect(cities[0]!.country).toBe("Spain");
    expect(cities[0]!.admin1).toBe("Comunidad de Madrid");
    expect(cities[1]!.name).toBe("Madrid de los Montes");
  });

  test("returns empty array on HTTP error", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });

    const cities = await searchCity("Madrid");
    expect(cities).toEqual([]);
  });

  test("returns empty array when no results", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    });

    const cities = await searchCity("Nowhere");
    expect(cities).toEqual([]);
  });

  test("returns empty array when results field missing", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });

    const cities = await searchCity("Nowhere");
    expect(cities).toEqual([]);
  });

  test("encodes the query parameter in the URL", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    });

    await searchCity("San José");
    const url = mockFetch.mock.calls[0]![0] as string;
    expect(url).toContain("name=San%20Jos%C3%A9");
    expect(url).toContain("count=5");
    expect(url).toContain("language=es");
    expect(url).toContain("format=json");
  });
});
