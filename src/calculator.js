const BINARY_OPERATORS = new Set(["+", "-", "*", "/", "%", "^"]);

const OPERATOR_ALIASES = {
  "+": "+",
  "-": "-",
  "*": "*",
  x: "*",
  "×": "*",
  "/": "/",
  "÷": "/",
  "%": "%",
  mod: "%",
  "^": "^",
  "**": "^",
  sqrt: "sqrt",
  "√": "sqrt",
  percent: "percent",
};

function fail(error) {
  return { ok: false, error };
}

function roundResult(value) {
  if (Object.is(value, -0)) {
    return 0;
  }
  return Number(value.toPrecision(12));
}

function parseNumber(value, name, required) {
  if (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "")
  ) {
    if (!required) {
      return { ok: true, value: undefined };
    }
    return fail(`${name} is required`);
  }

  if (typeof value === "boolean" || typeof value === "object") {
    return fail(`${name} must be a valid number`);
  }

  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) {
    return fail(`${name} must be a valid number`);
  }

  return { ok: true, value: number };
}

function normalizeOperator(operator) {
  if (typeof operator !== "string") {
    return null;
  }
  return OPERATOR_ALIASES[operator.trim().toLowerCase()] || OPERATOR_ALIASES[operator.trim()] || null;
}

/**
 * Calculate a result from two operands and an operator.
 * Square root is unary. Percentage uses operand2 when it is provided:
 * operand1 percent of operand2. Otherwise it divides operand1 by 100.
 */
function calculate({ operand1, operand2, operator } = {}) {
  if (operator === undefined || operator === null || operator === "") {
    return fail("Operator is required");
  }

  const op = normalizeOperator(operator);
  if (!op) {
    return fail("Invalid operator");
  }

  const left = parseNumber(operand1, "operand1", true);
  if (!left.ok) {
    return left;
  }

  const rightIsOptional = op === "sqrt" || op === "percent";
  const right = parseNumber(operand2, "operand2", !rightIsOptional && BINARY_OPERATORS.has(op));
  if (!right.ok) {
    return right;
  }

  if (BINARY_OPERATORS.has(op) && right.value === undefined) {
    return fail("operand2 is required");
  }

  let result;

  switch (op) {
    case "+":
      result = left.value + right.value;
      break;
    case "-":
      result = left.value - right.value;
      break;
    case "*":
      result = left.value * right.value;
      break;
    case "/":
      if (right.value === 0) {
        return fail("Division by zero");
      }
      result = left.value / right.value;
      break;
    case "%":
      if (right.value === 0) {
        return fail("Modulus by zero");
      }
      result = left.value % right.value;
      break;
    case "^":
      result = left.value ** right.value;
      break;
    case "sqrt":
      if (left.value < 0) {
        return fail("Square root of a negative number is not supported");
      }
      result = Math.sqrt(left.value);
      break;
    case "percent":
      result =
        right.value === undefined ? left.value / 100 : (left.value / 100) * right.value;
      break;
    default:
      return fail("Invalid operator");
  }

  if (!Number.isFinite(result)) {
    return fail("Result is not a finite number");
  }

  return { ok: true, result: roundResult(result) };
}

module.exports = {
  calculate,
};
