# Template injection

A template has fixed text and gaps that the program fills in. If a visitor's text becomes part of the template instead of a value for a gap, the visitor can write gaps of their own. In a small home-made template that leaks data. In a full template engine, such as Jinja2, Twig, Freemarker or EJS, it often means running code on the server.

## Where to look

- Functions that turn a string into a template: `render_template_string`, `Template(...)`, `env.from_string`, `ejs.render`, `Handlebars.compile`, `nunjucks.renderString`, `$twig->createTemplate`, `ERB.new`.
- A first argument that is put together with `+`, an f-string or `${}`.
- Features where people write their own mail texts, invoices or pages. There the template comes from a user on purpose, so ask what the template can reach.
- Python's `text.format(user=user)` with a `text` from a visitor. `{user.__class__}` works there.

## Be sure

On your own copy, send `{{7*7}}`, or the engine's own way to write it. If the page shows `49`, the text was run as a template. In code, it is enough to show that the visitor's text reaches the template argument and not the values.

## False alarms

- `render(template, { name })` with a fixed template and the visitor's text as a value. That is the right way.
- Client-side frameworks that escape values by default.
- Missing HTML escaping is a different hole (cross-site scripting), even though it happens in the same place.

## Fix it

1. Keep templates in files or constants. Pass everything from a visitor as a value.
2. If users have to write templates, use a language without logic, or the sandbox of the engine, and hand over only the few plain values they need. Never pass whole objects such as `shop`, `user` or `config`.

## Test the fix

Send `{{7*7}}` and `{shop.safe}` (in the syntax of your engine) and expect exactly that text back.

More: [CWE-1336](https://cwe.mitre.org/data/definitions/1336.html), [PortSwigger: Server-side template injection](https://portswigger.net/web-security/server-side-template-injection)
