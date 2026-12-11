# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
A simple single-day queue page for small clinic reception staff and patients. It stops desk crowding and arguments about turns by giving each patient a numbered token and calling the next waiting patient in order.

## Features
- Book a token with patient `name` and `phone` (R1, R2, R3)
- Cancel a `waiting` token (R4)
- Call the next `waiting` patient (R5)
- Show all tokens with their status: `waiting`, `called`, or `cancelled`, with a **Cancel** button on each `waiting` token
- Search tokens by `name`, `phone`, or `token` number (R11)
- Show a clear message whenever an action is refused or nobody is waiting (R6)
- Save and restore token data across page refreshes using `localStorage` (R7)

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
- R2: One phone number cannot have two waiting tokens. After being called or cancelled, the patient can book again.
- R3: The daily limit is 20 patients. Cancelled tokens do not count. Called patients do count.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R5: “Call next” picks the lowest waiting token and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8: When there are no booked tokens yet, the page shows a clear message (e.g. `"No bookings yet."`) instead of an empty list, so staff know the app is working properly.
- R9: Patient name must not contain numbers (digits).
- R10: Phone number must be exactly 11 digits (no letters or special characters).
- R11: Staff can search the queue by patient name, phone number, or token number. Searching only filters what is shown on the page and does not change any saved tokens. If nothing matches, show `"No matching tokens found."`.

## Edge cases
(What can go wrong? What should the app do then?)
- **Blank or spaces-only name/phone (R1, R6):** Refuse the booking with a clear message and do not create a token.
- **Duplicate waiting phone with extra spaces (R2, R6):** Trim spaces from inputs so `" 0300-1 "` matches `"0300-1"` and is refused while a `waiting` token exists.
- **Daily limit reached with cancellations (R3, R4, R6):** When 20 non-cancelled tokens (`waiting` + `called`) exist, refuse new bookings. If a token is cancelled, a new booking is allowed and gets the next unused number (e.g., `21`), never reusing the cancelled number.
- **Cancelling a non-waiting or missing token (R4, R6):** Refuse to cancel tokens that are `called`, already `cancelled`, or do not exist, with a clear message and no state changes.
- **Calling next when nobody is waiting (R5, R6):** If the list is empty or no token has status `waiting`, refuse with a clear message and change nothing.
- **Page refresh or corrupted `localStorage` (R7):** Restoring saved tokens keeps token numbering at `highest token + 1` (not resetting to 1). If `localStorage` is empty or invalid JSON, start safely with an empty list.

## Not included
(What are we NOT building?)
- Login, SMS, automatic new day. This version is for one day only.

## Rejected ideas
- **Allowing multiple waiting tokens for the same phone number:** Rejected because it can create duplicate bookings and make the queue unfair for other patients. One phone number can only have one active `waiting` token at a time; once the previous token is `called` or `cancelled`, the patient can book again.

## Change log
- Version 1: Complete initial spec based on `client-brief.md` (goal, features, rules R1–R7, edge cases, exclusions, and rejected ideas).
- Version 2: Added R8 (show a clear `"No bookings yet."` message instead of an empty list when there are no patients).
- Version 3: Added R9 (no numbers in patient name) and R10 (phone number must be exactly 11 digits with no letters or special characters).
- Version 4: Added R11 (search tokens by name, phone, or token number) and clarified per-token Cancel button in Features.
