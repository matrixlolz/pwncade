# Guessable random numbers

The program needs something nobody can guess, such as a reset link, a session id or a coupon, and makes it with a random function that was built for games and statistics. Those functions are fast and look random, but their next numbers can be worked out from a few earlier ones. Values built from the time, a counter or a user id are guessable too.

## Where to look

- Everything that works like a key: password reset tokens, session ids, API keys, invite links, one-time codes, upload names that are meant to be secret, encryption keys, salts and nonces.
- How each one is made. Bad signs: `Math.random`, Python's `random`, PHP's `rand`, `mt_rand` and `uniqid`, Java's `java.util.Random`, Go's `math/rand`, the current time, a hash of the time or of the user id.
- How long it is. A code with 6 digits is only safe if somebody counts the attempts.

## Be sure

Ask two questions. What does a stranger get when they guess it? How many guesses does that take? If the value opens an account or a file, and it comes from one of the functions above, the hole is real.

## False alarms

- Random numbers for games, colours, test data, waiting times and load balancing.
- Ids that are only names, where a separate check decides who may see the thing.
- Hashing does not rescue a weak source. `sha256(time)` has as many possible values as there are times.

## Fix it

1. Use the secure function of the language: `crypto.randomBytes` or `crypto.randomUUID` in Node.js, `secrets.token_urlsafe` in Python, `random_bytes` in PHP, `SecureRandom` in Java and Ruby, `crypto/rand` in Go.
2. Take at least 16 bytes for anything that must not be guessed.
3. Short codes that people type need an expiry time and a limit on wrong attempts.
4. Use each reset or invite token once, then delete it.

## Test the fix

A weak token also looks random, so a test that compares two tokens proves nothing. Replace the weak function (such as `Math.random`) with one that always gives the same number. If the token becomes the same every time, the hole is there. After the fix it has to stay different.

Then test the rules around it: the token has the expected length, a used or old token is refused, and the sixth wrong code is refused even if it is right.

More: [CWE-338](https://cwe.mitre.org/data/definitions/338.html), [OWASP: Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
