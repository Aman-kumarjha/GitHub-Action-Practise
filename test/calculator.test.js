const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { calculate } = require("../src/calculator");

describe("calculate", () => {
  it("adds numbers", () => {
    assert.deepEqual(calculate({ operand1: 2, operand2: 3, operator: "+" }), {
      ok: true,
      result: 5,
    });
  });

  it("subtracts numbers", () => {
    assert.deepEqual(calculate({ operand1: 10, operand2: 4, operator: "-" }), {
      ok: true,
      result: 6,
    });
  });

  it("multiplies numbers", () => {
    assert.deepEqual(calculate({ operand1: 6, operand2: 7, operator: "*" }), {
      ok: true,
      result: 42,
    });
  });

  it("divides numbers", () => {
    assert.deepEqual(calculate({ operand1: 8, operand2: 2, operator: "/" }), {
      ok: true,
      result: 4,
    });
  });

  it("calculates the modulus", () => {
    assert.deepEqual(calculate({ operand1: 10, operand2: 3, operator: "%" }), {
      ok: true,
      result: 1,
    });
  });

  it("raises a number to a power", () => {
    assert.deepEqual(calculate({ operand1: 2, operand2: 10, operator: "^" }), {
      ok: true,
      result: 1024,
    });
  });

  it("calculates a square root", () => {
    assert.deepEqual(calculate({ operand1: 9, operator: "sqrt" }), {
      ok: true,
      result: 3,
    });
  });

  it("converts a number to a percentage", () => {
    assert.deepEqual(calculate({ operand1: 50, operator: "percent" }), {
      ok: true,
      result: 0.5,
    });
  });

  it("calculates one number as a percentage of another", () => {
    assert.deepEqual(calculate({ operand1: 25, operand2: 200, operator: "percent" }), {
      ok: true,
      result: 50,
    });
  });

  it("accepts numeric strings and operator symbols", () => {
    assert.deepEqual(calculate({ operand1: "12", operand2: "3", operator: "×" }), {
      ok: true,
      result: 36,
    });
    assert.deepEqual(calculate({ operand1: "9", operator: "√" }), {
      ok: true,
      result: 3,
    });
  });

  it("rounds binary floating-point noise", () => {
    assert.deepEqual(calculate({ operand1: 0.1, operand2: 0.2, operator: "+" }), {
      ok: true,
      result: 0.3,
    });
  });

  it("rejects division by zero", () => {
    assert.deepEqual(calculate({ operand1: 5, operand2: 0, operator: "/" }), {
      ok: false,
      error: "Division by zero",
    });
  });

  it("rejects modulus by zero", () => {
    assert.deepEqual(calculate({ operand1: 5, operand2: 0, operator: "%" }), {
      ok: false,
      error: "Modulus by zero",
    });
  });

  it("rejects the square root of a negative number", () => {
    assert.equal(calculate({ operand1: -4, operator: "sqrt" }).ok, false);
  });

  it("rejects an invalid operator", () => {
    assert.deepEqual(calculate({ operand1: 1, operand2: 2, operator: "foo" }), {
      ok: false,
      error: "Invalid operator",
    });
  });

  it("rejects a missing operator", () => {
    assert.equal(calculate({ operand1: 1, operand2: 2 }).ok, false);
  });

  it("rejects a missing operand", () => {
    assert.equal(calculate({ operand2: 2, operator: "+" }).error, "operand1 is required");
    assert.equal(calculate({ operand1: 2, operator: "+" }).error, "operand2 is required");
  });

  it("rejects invalid numbers", () => {
    assert.equal(calculate({ operand1: "abc", operand2: 1, operator: "+" }).ok, false);
    assert.equal(calculate({ operand1: true, operand2: 1, operator: "+" }).ok, false);
    assert.equal(calculate({ operand1: "", operand2: 1, operator: "+" }).error, "operand1 is required");
  });

  it("rejects a non-finite result", () => {
    assert.equal(calculate({ operand1: 2, operand2: 1024, operator: "^" }).ok, false);
  });
});
