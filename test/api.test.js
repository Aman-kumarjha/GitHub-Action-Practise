const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");

describe("POST /api/calculate", () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    server = await new Promise((resolve) => {
      const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (!server) {
      return;
    }
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  async function post(body, options = {}) {
    return fetch(`${baseUrl}/api/calculate`, {
      method: "POST",
      headers: options.headers || { "Content-Type": "application/json" },
      body: options.raw !== undefined ? options.raw : JSON.stringify(body),
    });
  }

  it("returns results for every supported operation", async () => {
    const cases = [
      [{ operand1: 8, operand2: 2, operator: "+" }, 10],
      [{ operand1: 8, operand2: 2, operator: "-" }, 6],
      [{ operand1: 8, operand2: 2, operator: "*" }, 16],
      [{ operand1: 8, operand2: 2, operator: "/" }, 4],
      [{ operand1: 8, operand2: 3, operator: "%" }, 2],
      [{ operand1: 2, operand2: 5, operator: "^" }, 32],
      [{ operand1: 16, operator: "sqrt" }, 4],
      [{ operand1: 25, operator: "percent" }, 0.25],
      [{ operand1: 10, operand2: 80, operator: "percent" }, 8],
    ];

    for (const [body, expected] of cases) {
      const response = await post(body);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { result: expected });
    }
  });

  it("returns 400 for division by zero", async () => {
    const response = await post({ operand1: 1, operand2: 0, operator: "/" });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Division by zero" });
  });

  it("returns 400 for modulus by zero", async () => {
    const response = await post({ operand1: 1, operand2: 0, operator: "%" });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Modulus by zero" });
  });

  it("returns 400 for an invalid operator", async () => {
    const response = await post({ operand1: 1, operand2: 2, operator: "nope" });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, "Invalid operator");
  });

  it("returns 400 when inputs are missing or invalid", async () => {
    const missing = await post({});
    assert.equal(missing.status, 400);

    const invalid = await post({ operand1: "twelve", operand2: 1, operator: "+" });
    assert.equal(invalid.status, 400);
    assert.match((await invalid.json()).error, /valid number/);
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await post(null, {
      raw: "{",
      headers: { "Content-Type": "application/json" },
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Malformed JSON request" });
  });

  it("serves the calculator page", async () => {
    const response = await fetch(baseUrl);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Calculator/);
    assert.match(html, /\/script.js/);
  });
});
