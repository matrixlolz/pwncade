# Hash used as a signature

The program wants to be sure that nobody changed some data, so it adds `hash(secret + data)`. With MD5, SHA-1, SHA-256 and SHA-512 that is not a signature. The hash is the inner state after the last block, so anybody who has one can add more data and work out the new, valid hash without knowing the secret. This is called a length extension attack.

## Where to look

- `sha256(secret + data)`, `md5($secret . $data)` and similar, for links, cookies, webhooks, API requests and download permissions.
- Home-made signatures in general: a CRC, a plain hash without a secret, or only the first few characters of a hash.
- How the data is read back. If a repeated key overwrites the first one, as in `points=10&points=9999`, added data is worth more.
- Signatures over several fields glued together without a separator. `"ab" + "c"` and `"a" + "bc"` give the same signature.

## Be sure

The hole is real when the secret comes first, the hash is one of those above, and the visitor sees both the data and the hash. Whether it gives them something depends on what may be added. Say both in your report.

## False alarms

- HMAC in any form (`createHmac`, `hmac.new`, `hash_hmac`).
- SHA-3 and BLAKE2 are not open to length extension. HMAC, or the keyed mode of BLAKE2, is still the clearer choice.
- `hash(password + salt)` is a different problem. Passwords need a slow hash such as Argon2 or bcrypt.

## Fix it

1. Replace the hash with HMAC from the standard library. The key goes in as the key, not as part of the text.
2. Sign one clear form of the data, such as the exact JSON text you send, and check the signature on those exact bytes before you read them.
3. Compare with a constant-time function (see the timing-leak skill).
4. Old signatures stop working. Plan for that: accept both for a short time, or let people sign in again.

## Test the fix

Sign some data, change one character and expect a refusal. Add a piece at the end and expect a refusal. Check one fixed example against a known HMAC value, so that nobody can swap the algorithm by accident.

More: [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [RFC 2104: HMAC](https://www.rfc-editor.org/rfc/rfc2104)
