import { describe, test, expect } from "bun:test";
import { cyan, yellow, green, red, magenta } from "../../src/utils/colors";

describe("colors", () => {
  test("cyan wraps text and resets", () => {
    expect(cyan("hello")).toBe("\x1b[36mhello\x1b[0m");
  });
  test("yellow wraps text and resets", () => {
    expect(yellow("hello")).toBe("\x1b[33mhello\x1b[0m");
  });
  test("green wraps text and resets", () => {
    expect(green("hello")).toBe("\x1b[32mhello\x1b[0m");
  });
  test("red wraps text and resets", () => {
    expect(red("hello")).toBe("\x1b[31mhello\x1b[0m");
  });
  test("magenta wraps text and resets", () => {
    expect(magenta("hello")).toBe("\x1b[35mhello\x1b[0m");
  });
  test("reset is always at the end", () => {
    expect(cyan("x").endsWith("\x1b[0m")).toBe(true);
  });
});
