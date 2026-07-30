import { describe, test, expect, mock } from "bun:test";
import type { Interface } from "node:readline/promises";
import { askQuestion, askSelection, pressEnter } from "../../src/presentation/input";

function createMockRl(answers: string[]): Interface {
  let callCount = 0;
  return {
    question: mock(() => {
      const answer = answers[callCount];
      callCount++;
      return Promise.resolve(answer ?? "");
    }),
  } as unknown as Interface;
}

describe("input", () => {
  test("askQuestion returns trimmed input", async () => {
    const rl = createMockRl(["  Madrid  "]);
    const result = await askQuestion(rl, "City: ");
    expect(result).toBe("Madrid");
  });

  test("askSelection returns 0-based index", async () => {
    const rl = createMockRl(["2"]);
    const result = await askSelection(rl, 5);
    expect(result).toBe(1);
  });

  test("askSelection returns null for NaN", async () => {
    const rl = createMockRl(["abc"]);
    const result = await askSelection(rl, 5);
    expect(result).toBeNull();
  });

  test("askSelection returns null for out-of-range", async () => {
    const rl = createMockRl(["10"]);
    const result = await askSelection(rl, 5);
    expect(result).toBeNull();
  });

  test("askSelection returns null for negative number", async () => {
    const rl = createMockRl(["-1"]);
    const result = await askSelection(rl, 5);
    expect(result).toBeNull();
  });

  test("pressEnter resolves", async () => {
    const rl = createMockRl([""]);
    await expect(pressEnter(rl)).resolves.toBeUndefined();
  });

  test("askSelection works at the boundary (last index)", async () => {
    const rl = createMockRl(["5"]);
    const result = await askSelection(rl, 5);
    expect(result).toBe(4);
  });
});
