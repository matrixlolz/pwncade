# Unchecked amounts

The program does arithmetic with a number from the visitor without asking whether that number makes sense. A negative quantity turns a price into a refund. `NaN` slips through every comparison, because `NaN > 10` and `NaN < 10` are both false. Huge numbers overflow, and tiny fractions round in somebody's favour.

## Where to look

- Everything that moves money, points, stock, votes or time: transfers, carts, refunds, coupons, bookings.
- The line where text becomes a number (`Number`, `parseInt`, `int`, `strconv.Atoi`). What happens to `-1`, `0`, `0.001`, `1e9`, `NaN`, `Infinity` and an empty string?
- Checks that only look at one side, such as `if (amount > balance) refuse`. A negative amount passes.
- Transfers between two accounts. Is moving `-50` from A to B the same as stealing 50 from B? Is sending money to yourself harmless?

## Be sure

Work through the sums with `-1` and with `NaN` on paper, or in a unit test. It is a hole when somebody ends up with more than they should have, or somebody else with less.

## False alarms

- A schema or a form library already refuses the value before this code runs. Check that it sets a minimum as well as a type.
- The database has a constraint, such as `CHECK (balance >= 0)`, and the program handles the error. That stops the worst, but a negative purchase can still create tokens.

## Fix it

1. Decide what is allowed and refuse the rest: usually a whole number, at least 1, at most a sensible maximum. If the project may need parts of a unit, ask, or say what you assumed.
2. Do it at the door, before any arithmetic, and on the server. A `min="1"` in the form only helps honest visitors.
3. Count money in whole cents, not in fractions.
4. Add a database constraint as a second lock.

## Test the fix

Test `-1`, `0`, `0.5`, `NaN`, `1e9` and an empty value. Each one has to be refused and must not change any balance. Then test a normal purchase.

More: [CWE-1284](https://cwe.mitre.org/data/definitions/1284.html), [OWASP: Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
