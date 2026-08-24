import {
  buildStepSearch,
  parseStepParam,
  positionToIndex,
  serializeStepParam,
  type DemoPosition,
} from "@/lib/step-url";

const TOTAL = 18;

describe("parseStepParam", () => {
  it("returns a step position for a valid number", () => {
    expect(parseStepParam("4", TOTAL)).toEqual({ kind: "step", stepNumber: 4 });
    expect(parseStepParam("1", TOTAL)).toEqual({ kind: "step", stepNumber: 1 });
    expect(parseStepParam("18", TOTAL)).toEqual({ kind: "step", stepNumber: 18 });
  });

  it("recognises the welcome and finish sentinels", () => {
    expect(parseStepParam("welcome", TOTAL)).toEqual({ kind: "welcome" });
    expect(parseStepParam("FINISH", TOTAL)).toEqual({ kind: "finish" });
  });

  it("falls back to the welcome card for anything unusable", () => {
    for (const raw of [
      null,
      undefined,
      "",
      "  ",
      "0",
      "-3",
      "19",
      "99999",
      "4.5",
      "four",
      "3; DROP TABLE",
      "<script>",
      "NaN",
      "Infinity",
    ]) {
      expect(parseStepParam(raw, TOTAL)).toEqual({ kind: "welcome" });
    }
  });

  it("ignores surrounding whitespace and case", () => {
    expect(parseStepParam("  7  ", TOTAL)).toEqual({ kind: "step", stepNumber: 7 });
    expect(parseStepParam(" Welcome ", TOTAL)).toEqual({ kind: "welcome" });
  });
});

describe("serializeStepParam", () => {
  it("round-trips every position", () => {
    const positions: DemoPosition[] = [
      { kind: "welcome" },
      { kind: "finish" },
      { kind: "step", stepNumber: 6 },
    ];
    for (const position of positions) {
      expect(parseStepParam(serializeStepParam(position), TOTAL)).toEqual(position);
    }
  });
});

describe("buildStepSearch", () => {
  it("sets the step parameter", () => {
    expect(buildStepSearch("", { kind: "step", stepNumber: 3 })).toBe("?step=3");
  });

  it("preserves unrelated parameters such as campaign tags", () => {
    const search = buildStepSearch("?utm_source=deck&ref=abc", {
      kind: "step",
      stepNumber: 8,
    });
    const params = new URLSearchParams(search);
    expect(params.get("utm_source")).toBe("deck");
    expect(params.get("ref")).toBe("abc");
    expect(params.get("step")).toBe("8");
  });

  it("replaces an existing step value rather than appending one", () => {
    expect(buildStepSearch("?step=2", { kind: "step", stepNumber: 5 })).toBe("?step=5");
  });
});

describe("positionToIndex", () => {
  it("converts a step number to a zero-based index", () => {
    expect(positionToIndex({ kind: "step", stepNumber: 1 }, TOTAL)).toBe(0);
    expect(positionToIndex({ kind: "step", stepNumber: 18 }, TOTAL)).toBe(17);
  });

  it("clamps out-of-range values instead of returning an invalid index", () => {
    expect(positionToIndex({ kind: "step", stepNumber: 99 }, TOTAL)).toBe(17);
    expect(positionToIndex({ kind: "step", stepNumber: -1 }, TOTAL)).toBe(0);
  });

  it("maps the welcome and finish positions to the first step", () => {
    expect(positionToIndex({ kind: "welcome" }, TOTAL)).toBe(0);
    expect(positionToIndex({ kind: "finish" }, TOTAL)).toBe(0);
  });
});
