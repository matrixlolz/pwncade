# Timing leak

The program compares a secret with what the visitor sent, and stops at the first difference. A guess with more correct characters takes a tiny bit longer. By measuring many times, somebody can find a secret one character at a time. The same kind of leak happens when a login is faster for unknown names than for known ones.

## Where to look

- Comparisons of signatures, tokens, API keys and codes with `==`, `===`, `equals`, `strcmp` or `memcmp`.
- Webhook handlers. They compute a signature and compare it with a header.
- Logins that return early when the user does not exist, and hash the password only when they do.
- Any answer that differs a little: another message, another status code, another size. Those are easier to read than time.

## Be sure

The hole is real when the compared value is a secret and a visitor may try as often as they like. Say how serious it is: over the internet, a difference of nanoseconds is hard to measure, so this is usually a small hole. A login that skips a slow password hash leaks many milliseconds, and that is easy to measure.

## False alarms

- Password hashes checked with the library's own function (`bcrypt.compare`, `password_verify`).
- Comparing with a value that is no secret: a type, a status, a public id, `null` or an empty string.
- Tokens that are looked up in a database by their hash.
- A check of the length before a constant-time comparison. It is needed there, and the length of a signature is no secret.

## Fix it

1. Use the comparison made for secrets: `crypto.timingSafeEqual` in Node.js (with buffers of equal length, so hash both sides first), `hmac.compare_digest` in Python, `hash_equals` in PHP, `subtle.ConstantTimeCompare` in Go, `MessageDigest.isEqual` in Java.
2. In a login, compare against a dummy hash when the user does not exist, and give the same message in both cases.
3. Limit the number of attempts.

## Test the fix

Do not measure time in tests, because that fails at random. Test the behaviour: a wrong signature, a too short one and an empty one are all refused without an error, and the right one is accepted. Run the same test with the key missing or empty in the settings. Then nothing may be accepted.

More: [CWE-208](https://cwe.mitre.org/data/definitions/208.html), [Node.js: timingSafeEqual](https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b)
