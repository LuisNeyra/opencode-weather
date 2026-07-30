import { describe, test, expect } from "bun:test";
import { cityDisplay } from "../../src/utils/format";

describe("cityDisplay", () => {
  test("city with name, country, and admin1", () => {
    expect(
      cityDisplay({
        name: "Toronto",
        country: "Canada",
        admin1: "Ontario",
        latitude: 43.65,
        longitude: -79.38,
      }),
    ).toBe("Toronto, Canada (Ontario)");
  });

  test("city with name and country only", () => {
    expect(
      cityDisplay({
        name: "Madrid",
        country: "Spain",
        latitude: 40.42,
        longitude: -3.7,
      }),
    ).toBe("Madrid, Spain");
  });

  test("city with name only", () => {
    expect(
      cityDisplay({
        name: "Tokyo",
        latitude: 35.68,
        longitude: 139.69,
      }),
    ).toBe("Tokyo");
  });

  test("city with name and admin1 but no country", () => {
    expect(
      cityDisplay({
        name: "Somewhere",
        admin1: "Region",
        latitude: 0,
        longitude: 0,
      }),
    ).toBe("Somewhere (Region)");
  });
});
