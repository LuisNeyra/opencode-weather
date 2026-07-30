import { describe, test, expect, mock, afterEach } from "bun:test";
import { searchCity } from "./geocoding";

afterEach(() => {
  mock.restore();
});

describe("searchCity", () => {
  test("returns cities when API responds with results", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({
          results: [
            { name: "Ottawa", latitude: 45.420, longitude: -75.690, country: "Canadá" },
            { name: "Ottawa", latitude: 41.345, longitude: -89.002, country: "United States", admin1: "Illinois" },
          ],
        }), { status: 200 }),
      ),
    );

    const cities = await searchCity("Ottawa");
    expect(cities).toHaveLength(2);
    expect(cities[0]!.name).toBe("Ottawa");
    expect(cities[0]!.country).toBe("Canadá");
    expect(cities[1]!.admin1).toBe("Illinois");
  });

  test("returns empty array when no results", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({ results: [] }), { status: 200 }),
      ),
    );

    const cities = await searchCity("Xyzzyville");
    expect(cities).toEqual([]);
  });

  test("returns empty array on HTTP error", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(new Response(null, { status: 500 })),
    );

    const cities = await searchCity("Ottawa");
    expect(cities).toEqual([]);
  });

  test("returns empty array when results field is missing", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({}), { status: 200 }),
      ),
    );

    const cities = await searchCity("Nowhere");
    expect(cities).toEqual([]);
  });
});
