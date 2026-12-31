# Prototype pollution

In JavaScript, an object that lacks a property looks for it in its prototype, and nearly all objects share one. If a visitor's JSON can write to a key named `__proto__`, or to `constructor` and then `prototype`, they change that shared object. From then on, every object seems to have the property they added, such as `isAdmin`.

## Where to look

- Home-made functions that merge, clone or extend objects deeply, and helpers that set a value by path, such as `set(object, 'a.b.c', value)`.
- `object[a][b] = value` where a visitor chooses both `a` and `b`.
- Old versions of libraries that do these things. `npm audit` knows them.
- What the pollution would reach: checks like `if (user.isAdmin)`, options objects with defaults, and options that are passed to template engines or `child_process`.

## Be sure

Feed the function `JSON.parse('{"__proto__": {"polluted": 1}}')` in a test, then look at `({}).polluted`. If it is `1`, the hole is real. Try `{"constructor": {"prototype": {"polluted": 1}}}` as well. Note that `{ __proto__: ... }` typed directly in JavaScript behaves differently, so use `JSON.parse`.

## False alarms

- `Object.assign({}, input)` and `{ ...input }` copy only one level and do not reach the shared prototype.
- The keys come from a fixed list, or the target is a `Map` or was made with `Object.create(null)`.

## Fix it

1. Copy only the keys you know. Settings have names, so list them.
2. In a general merge function, skip `__proto__`, `constructor` and `prototype`, or go deeper only into properties the object has itself (`Object.hasOwn`).
3. For data with free keys, use a `Map`, or an object made with `Object.create(null)`.
4. For decisions, ask `Object.hasOwn(user, 'isAdmin')`, or better, read the role from the server's own record.

## Test the fix

Run the two inputs from above through the function and expect `({}).polluted` to be `undefined`. Then test that a normal nested merge still works. Clean up in the test, because a failed one pollutes the others.

More: [CWE-1321](https://cwe.mitre.org/data/definitions/1321.html), [MDN: Prototype pollution](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution)
