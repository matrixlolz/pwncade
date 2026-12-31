# Trusting what the browser sends

A program asks the browser something that the server should decide: who the user is, whether they are an admin, what a thing costs. Cookies, hidden form fields, headers and JSON bodies are all written by the visitor, and any visitor can change them.

## Where to look

- Every place that reads a role, a user id, a price, a discount or a "verified" flag. Trace it back. Does it come from the request, or from the server's own session or database?
- Cookies that hold readable data: JSON, base64, `key=value`. Base64 hides nothing.
- Tokens that are decoded but not verified, such as `jwt.decode` where `jwt.verify` was meant.
- Update endpoints that pass the whole request body to the database. A visitor can add `"role": "admin"` to the body.

## Be sure

It is a hole when a visitor can change the value, and changing it gives them something: another account, more rights, a lower price. Follow the value from the request to the decision and check that nothing on the way replaces or verifies it.

## False alarms

- The value is only used for display, such as a theme or a language.
- The cookie is signed and the signature is checked before use (`req.signedCookies`, Flask's `session`, Rails' signed or encrypted cookies).
- The server reads the role from the request but checks it against its own record.

## Fix it

1. Keep the fact on the server. The cookie should hold only a long random session id.
2. If the browser has to carry the data, sign it with HMAC and verify the signature first. Give it an expiry date.
3. Look up prices and roles in the database when they are needed. Never accept them from the request.
4. When saving a request body, name the fields that may be saved.

## Test the fix

Write a test that sends the changed value (a cookie with `role=admin`, a body with a lower price) and expects a refusal. Then test that a normal login still works.

More: [CWE-565](https://cwe.mitre.org/data/definitions/565.html), [OWASP: Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)
