# Calculator

A small calculator web app. The browser UI sends each calculation to an Express REST API, and the math lives in a plain Node.js module that is covered by automated tests.

## Requirements

- Node.js 18 or newer

## Setup

```bash
npm install
```

## Run

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

The server reads `process.env.PORT` and falls back to `3000`:

```bash
# Windows PowerShell
$env:PORT = 4000; npm start
```

Development mode restarts the server when source files change:

```bash
npm run dev
```

## Test

```bash
npm test
```

## API

`POST /api/calculate`

```json
{ "operand1": 8, "operand2": 2, "operator": "+" }
```

```json
{ "result": 10 }
```

| Operator | Meaning | Example |
| --- | --- | --- |
| `+` | Addition | 8 + 2 = 10 |
| `-` | Subtraction | 8 - 2 = 6 |
| `*` | Multiplication | 8 * 2 = 16 |
| `/` | Division | 8 / 2 = 4 |
| `%` | Modulus | 8 % 3 = 2 |
| `^` | Exponent | 2 ^ 5 = 32 |
| `sqrt` | Square root of operand1 | √16 = 4 |
| `percent` | operand1 / 100, or operand1 percent of operand2 | 25% = 0.25, 10% of 80 = 8 |

Symbols such as `×`, `÷`, `√`, `mod`, and `**` are accepted as well.

Errors return HTTP 400 and a JSON message:

```json
{ "error": "Division by zero" }
```

The API rejects missing inputs, invalid numbers, unknown operators, division or modulus by zero, the square root of a negative number, non-finite results, and malformed JSON.

## Project layout

```text
src/calculator.js          Pure calculation logic
src/routes/calculate.js    POST /api/calculate
src/app.js                 Express app and static files
src/server.js              Starts the server
public/                    HTML, CSS, and vanilla JavaScript
test/                      Unit and API tests
```

## Keyboard

Digits and `+ - * /` work as expected. `Enter` calculates, `Backspace` deletes, and `Esc` clears. `%` is percentage, `^` is power, `m` is modulus, and `r` is square root.
