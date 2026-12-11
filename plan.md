# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html`: The clinic token page structure (booking form, "Call next" button, status/error message area, search bar, and token list), loading `logic.js` and `ui.js` with normal `<script>` tags.
- `style.css`: Clean, readable styling for the form, buttons, search bar, status badges (`waiting`, `called`, `cancelled`), and error messages.
- `logic.js`: Pure business rules only (`createClinic`, `book`, `cancel`, `callNext`, `getTokens`, `getEmptyMessage`), enforcing `R1`–`R6`, `R8`. Does not touch the DOM or `localStorage`.
- `ui.js`: Handles button/form events, validates UI input rules (`R9`: no numbers in name, `R10`: 11-digit phone with no letters/special characters), filters the displayed queue via search (`R11`), displays clear error/status messages (`R6`), renders the token list with per-token `"Cancel"` buttons on `"waiting"` items (or `"No bookings yet."` when empty, `R8`), and saves/loads tokens in `localStorage` (`R7`).
- `tests.html`, `test-tool.js`, `tests.js`: Existing test runner and tests `T1`–`T8` (unchanged).

## Data
(What do we save, and what does it look like?)
- In `logic.js` (and saved as JSON in `localStorage` under a single key like `"clinic_tokens"` in `ui.js` for `R7`):
  - `tokens`: an array of token objects, e.g. `[{ token: 1, name: "Ali", phone: "0300-1", status: "waiting" }]`
  - `status` is always `"waiting"`, `"called"`, or `"cancelled"`.
  - Next token number is computed as `(max existing token) + 1` (or `1` if empty), so cancelled numbers are never reused (`R1`, `R4`) and numbering survives page refresh (`R7`).

## Functions
(Which function follows which rule?)
- `createClinic({ limit = 20, tokens = [] })`: Initializes clinic state with optional `limit` (`R3`) and restored `tokens` (`R7`), and returns the four API methods below.
- `book({ name, phone })`: Follows `R1`, `R2`, `R3`, `R4`, `R6` — trims `name` and `phone`, rejects blank inputs, rejects if `phone` already has a `waiting` token, rejects if non-cancelled count (`waiting` + `called`) reached `limit`, assigns `maxToken + 1`, and returns `{ ok: true, token }` or `{ ok: false, error }`.
- `cancel(token)`: Follows `R4`, `R6` — finds the token, rejects if missing or not `"waiting"`, marks it `"cancelled"`, and returns `{ ok: true }` or `{ ok: false, error }`.
- `callNext()`: Follows `R5`, `R6` — picks the lowest-numbered `"waiting"` token, marks it `"called"`, and returns `{ ok: true, token }` or `{ ok: false, error }` if nobody is waiting.
- `getTokens()`: Returns a safe copy of all token objects (`[{ token, name, phone, status }]`) for rendering and saving (`R7`).
- `getEmptyMessage()`: Follows `R8` — returns `"No bookings yet."` when there are no booked tokens, or `""` when at least one token exists.

## How we will test
- Open `tests.html` in the browser and verify `T1`–`T8` plus `T9` (`R8`) and `T10` (`R1`, `R6`) all pass.
- Manually test `index.html` in the browser: book patients, test blank inputs, duplicate waiting phone, 20-patient limit + cancellation, cancelling non-waiting tokens, calling next until empty, and refreshing the page to confirm `localStorage` persistence (`R1`–`R7`).
