# Race condition

The program checks something and then acts on it, in two steps. Between the two, another request does the same. Both see "not used yet" or "enough money", and both go ahead. One coupon pays ten times, or two people get the last seat.

## Where to look

- Everything that may happen only once or only so often: coupons, votes, invites, trial periods, withdrawals, stock, seats, rate limits, unique usernames.
- The pattern read, check, write, with an `await`, a query or a network call in between. Single-threaded languages are not safe, because every `await` lets other requests run.
- Counters that are read into a variable, changed and saved: `account.balance -= amount; await account.save()`. Two of these at once lose one of the changes.
- Files: "if the file does not exist, create it", or checking a file and then opening it.

## Be sure

Write down the steps of two requests side by side, and look for an order in which both pass the check. If there is one, the hole is real, however short the gap is. On your own copy, start twenty requests at once (`Promise.all`, `asyncio.gather`) and count the results.

## False alarms

- Check and change happen in one statement: `UPDATE coupons SET used = 1 WHERE code = ? AND used = 0`, followed by a look at the number of changed rows.
- A transaction with a row lock (`SELECT ... FOR UPDATE`) or serializable isolation. An ordinary transaction is not enough.
- The data is only in memory, there is a single process, and no `await` stands between the check and the change. Say that this stops being true once a real database is used.
- A unique index refuses the second insert, and the program handles that error.

## Fix it

1. Let the database decide in one statement, and go on only if exactly one row changed.
2. Use a unique index for things that may exist once.
3. If you need several statements, lock the row first, inside a transaction.
4. For files, use the call that does both: `open` with the flag `wx` in Node.js, or mode `x` in Python.
5. A lock inside the program helps only while there is a single process.

## Test the fix

Start twenty requests at once with the same coupon. Exactly one may succeed, and the balance has to grow exactly once.

More: [CWE-367](https://cwe.mitre.org/data/definitions/367.html), [PortSwigger: Race conditions](https://portswigger.net/web-security/race-conditions)
