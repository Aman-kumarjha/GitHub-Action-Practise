const displayEl = document.querySelector("#display");
const expressionEl = document.querySelector("#expression");
const messageEl = document.querySelector("#message");
const keysEl = document.querySelector("#keys");

const SYMBOLS = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  "%": "mod",
  "^": "^",
};

const state = {
  display: "0",
  stored: null,
  operator: null,
  overwrite: true,
  busy: false,
};

function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value);
  }
  if (Object.is(value, -0)) {
    return "0";
  }
  const text = String(value);
  if (text.length > 14) {
    return value.toExponential(8);
  }
  return text;
}

function render() {
  displayEl.textContent = state.display;
  keysEl.querySelectorAll("button").forEach((button) => {
    button.disabled = state.busy;
  });
}

function showMessage(text) {
  messageEl.textContent = text || "";
}

function currentNumber() {
  return Number(state.display);
}

async function requestCalculation(operand1, operand2, operator) {
  const payload = { operand1, operator };
  if (operand2 !== undefined) {
    payload.operand2 = operand2;
  }

  const response = await fetch("/api/calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || "Calculation failed");
  }

  return data.result;
}

async function runCalculation(task) {
  state.busy = true;
  showMessage("");
  render();
  try {
    return await task();
  } catch (error) {
    showMessage(error.message || "Unable to reach the calculator service");
    return undefined;
  } finally {
    state.busy = false;
    render();
  }
}

function inputDigit(digit) {
  showMessage("");
  if (state.overwrite) {
    state.display = digit === "." ? "0." : digit;
    state.overwrite = false;
    render();
    return;
  }

  if (digit === "." && state.display.includes(".")) {
    return;
  }

  if (state.display === "0" && digit !== ".") {
    state.display = digit;
  } else {
    state.display += digit;
  }
  render();
}

function clearAll() {
  state.display = "0";
  state.stored = null;
  state.operator = null;
  state.overwrite = true;
  expressionEl.textContent = "";
  showMessage("");
  render();
}

function backspace() {
  showMessage("");
  if (state.overwrite) {
    return;
  }
  if (state.display.length <= 1) {
    state.display = "0";
    state.overwrite = true;
  } else {
    state.display = state.display.slice(0, -1);
    if (state.display === "-" || state.display === "") {
      state.display = "0";
      state.overwrite = true;
    }
  }
  render();
}

async function applyUnary(operator) {
  const current = currentNumber();
  const result = await runCalculation(() => requestCalculation(current, undefined, operator));
  if (result === undefined) {
    return;
  }

  expressionEl.textContent = operator === "sqrt" ? `√(${formatNumber(current)})` : `${formatNumber(current)}%`;
  state.display = formatNumber(result);
  state.stored = result;
  state.operator = null;
  state.overwrite = true;
  render();
}

async function chooseOperator(operator) {
  if (operator === "sqrt" || operator === "percent") {
    await applyUnary(operator);
    return;
  }

  if (!Number.isFinite(currentNumber())) {
    showMessage("Enter a valid number");
    return;
  }

  if (state.operator && !state.overwrite) {
    const left = state.stored;
    const right = currentNumber();
    const pending = state.operator;
    const result = await runCalculation(() => requestCalculation(left, right, pending));
    if (result === undefined) {
      return;
    }
    state.stored = result;
    state.display = formatNumber(result);
  } else {
    state.stored = currentNumber();
  }

  state.operator = operator;
  state.overwrite = true;
  expressionEl.textContent = `${formatNumber(state.stored)} ${SYMBOLS[operator]}`;
  render();
}

async function equals() {
  if (!state.operator || state.stored === null) {
    return;
  }

  const left = state.stored;
  const right = currentNumber();
  const operator = state.operator;
  const result = await runCalculation(() => requestCalculation(left, right, operator));
  if (result === undefined) {
    return;
  }

  expressionEl.textContent = `${formatNumber(left)} ${SYMBOLS[operator]} ${formatNumber(right)} =`;
  state.display = formatNumber(result);
  state.stored = result;
  state.operator = null;
  state.overwrite = true;
  render();
}

keysEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || state.busy) {
    return;
  }

  if (button.dataset.digit) {
    inputDigit(button.dataset.digit);
  } else if (button.dataset.op) {
    chooseOperator(button.dataset.op);
  } else if (button.dataset.action === "clear") {
    clearAll();
  } else if (button.dataset.action === "backspace") {
    backspace();
  } else if (button.dataset.action === "equals") {
    equals();
  }
});

window.addEventListener("keydown", (event) => {
  if (state.busy) {
    return;
  }

  const key = event.key;
  if (/^[0-9.]$/.test(key)) {
    event.preventDefault();
    inputDigit(key);
    return;
  }

  const operators = { "+": "+", "-": "-", "*": "*", "/": "/" };
  if (operators[key]) {
    event.preventDefault();
    chooseOperator(operators[key]);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    equals();
  } else if (key === "Escape") {
    event.preventDefault();
    clearAll();
  } else if (key === "Backspace") {
    event.preventDefault();
    backspace();
  } else if (key === "%") {
    event.preventDefault();
    chooseOperator("percent");
  } else if (key === "^") {
    event.preventDefault();
    chooseOperator("^");
  } else if (key === "m" || key === "M") {
    event.preventDefault();
    chooseOperator("%");
  } else if (key === "r" || key === "R") {
    event.preventDefault();
    chooseOperator("sqrt");
  }
});
