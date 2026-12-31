# Missing owner check

The program checks that you are logged in, but not that the thing you ask for is yours. Changing the number in `/orders/1041` to `/orders/1040` shows somebody else's order. This is also called IDOR or broken object level authorization, and it is one of the most common holes in real applications.

## Where to look

- Every route, API method and background job that takes an id from the request: `/orders/:id`, `?invoice=`, `{"fileId": 7}`.
- For each one, find the line that loads the thing. Does the query or the next few lines mention the current user, team or tenant?
- Do not stop at reading. Update, delete, download, export and "resend email" need the same check.
- Compare neighbours. If four of five handlers check the owner, the fifth is probably the hole.

## Be sure

Take two test accounts, A and B. If B can load a thing that A made by using its id, the hole is real. A long random id makes it harder to use but does not close it, because ids end up in links, logs and mails.

## False alarms

- The thing is meant to be public, such as a product page.
- A framework policy, a row level security rule or a middleware does the check somewhere else. Open that file and make sure that it covers this route.
- The handler is only reachable for staff who may see everything. If there are roles but no rule says what this one may do, follow the neighbouring handlers and mention it in the report.

## Fix it

1. Put the owner into the query: load the order where the id matches and the owner is the current user. Then a missing check cannot be forgotten further down.
2. Answer the same way for "does not exist" and "is not yours", usually with 404.
3. If many handlers need the check, move it into one function or policy that all of them use.

## Test the fix

Write a test with two users. User B asks for user A's thing and gets 404. User A still gets it. Repeat for update and delete.

More: [CWE-639](https://cwe.mitre.org/data/definitions/639.html), [OWASP API Security: Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
