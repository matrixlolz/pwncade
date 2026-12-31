# SQL injection

The program glues text from the visitor into a SQL command. A quote in that text ends the value early, and the rest is run as SQL. The visitor can read other tables, log in without a password or change data.

## Where to look

- SQL built with `+`, `${}`, f-strings, `%`, `.format`, `sprintf` or `.`.
- "Raw" functions of an ORM: `$queryRawUnsafe`, `knex.raw`, `sequelize.query`, Django's `extra` and `raw`, SQLAlchemy's `text` with an f-string, Rails' `where("name = '#{name}'")`.
- Parts that cannot be a parameter: table names, column names, `ORDER BY` and `ASC`/`DESC`. They are often glued in even where the values are safe.
- Values that come from the database itself. A name that was saved safely becomes dangerous when a later query glues it in.

## Be sure

Follow the text from the visitor to the query. If it arrives without being bound as a parameter, turned into a number or compared with a fixed list, the hole is real. On your own test database, a name with one quote, such as `o'neil`, is enough to show it: the query breaks.

## False alarms

- Tagged templates that bind values for you, such as `` sql`... ${id}` `` in postgres.js or `prisma.$queryRaw`. The name matters: `$queryRawUnsafe` does not.
- The glued part is a constant from the program, or a list of `?` marks.

## Fix it

1. Use parameters: `WHERE name = ?` with the value passed separately. This works in every language and every driver.
2. For column names and sort order, look the visitor's word up in a fixed list and use the program's own spelling.
3. Escaping by hand is not a fix. Somebody will forget it once.
4. Give the program's database user only the rights it needs, so that a missed hole costs less.

## Test the fix

Search for `o'neil` and expect the right person. Search for `x' OR '1'='1` and expect nothing. Both should run without an error.

More: [CWE-89](https://cwe.mitre.org/data/definitions/89.html), [OWASP: Query Parameterization](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html)
