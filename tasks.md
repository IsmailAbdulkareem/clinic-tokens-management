# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [ ] Task 1 (R1, R2, R3, R6): Create `logic.js` with `createClinic({ limit, tokens })`, `getTokens()`, and `book({ name, phone })` (trim inputs, validate non-empty name/phone, block duplicate `waiting` phone, enforce limit of non-cancelled tokens, assign `max + 1`). Check: Run `tests.html` and verify `T1`, `T2`, `T3`, `T4` pass.
- [ ] Task 2 (R4, R6): Implement `cancel(token)` in `logic.js` so only `"waiting"` tokens can be cancelled and cancelled numbers are never reused. Check: Run `tests.html` and verify `T5` and `T6` pass.
- [ ] Task 3 (R5, R6): Implement `callNext()` in `logic.js` to pick the lowest `"waiting"` token, mark it `"called"`, or return `{ ok: false, error }` when nobody is waiting. Check: Run `tests.html` and verify `T7` and `T8` pass (all `T1`–`T8` green).
- [ ] Task 4 (R1, R4, R5, R6): Build `index.html` and `style.css` with the booking form (name, phone), "Call next" button, clear message area, and token list container, loading `logic.js` and `ui.js` with normal `<script>` tags. Check: Open `index.html` in a browser and confirm all controls and layout render cleanly with no console errors.
- [ ] Task 5 (R1–R6): Create `ui.js` to connect the form, "Call next" button, and per-token "Cancel" buttons to `createClinic()`, re-render the list with statuses, and show clear error messages when refused. Check: Book, cancel, call next, and trigger each refusal in the browser; verify UI updates and messages appear without changing state on refusal.
- [ ] Task 6 (R7): Add `localStorage` save/load in `ui.js` (with safe fallback on empty or invalid JSON) so tokens and token numbering persist across page refreshes. Check: Book, cancel, and call tokens in `index.html`, refresh the page, and verify all tokens, statuses, and the next token number remain intact.
