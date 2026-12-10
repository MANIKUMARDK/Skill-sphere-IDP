import test from "node:test";
import assert from "node:assert/strict";
import { classify } from "../src/classification.js";

test("classifies all nine performance and potential combinations", () => {
  const expected = [
    ["low-low", "Low Performance – Low Potential"],
    ["low-medium", "Low Performance – Medium Potential"],
    ["low-high", "Low Performance – High Potential"],
    ["medium-low", "Medium Performance – Low Potential"],
    ["medium-medium", "Medium Performance – Medium Potential"],
    ["medium-high", "Medium Performance – High Potential"],
    ["high-low", "High Performance – Low Potential"],
    ["high-medium", "High Performance – Medium Potential"],
    ["high-high", "High Performance – High Potential"]
  ];

  expected.forEach(([key, name], index) => {
    const performanceScore = Math.floor(index / 3) + 1;
    const potentialScore = (index % 3) + 1;
    const result = classify(performanceScore, potentialScore);
    assert.equal(result.key, key);
    assert.equal(result.name, name);
  });
});

test("rejects scores outside the supported integer scale", () => {
  assert.throws(() => classify(0, 1), RangeError);
  assert.throws(() => classify(2, 4), RangeError);
  assert.throws(() => classify(1.5, 2), RangeError);
});
