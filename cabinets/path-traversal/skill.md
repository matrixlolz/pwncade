# Path traversal

The program builds a file path from something the visitor typed. With `../` in the name, the path climbs out of the folder it was meant to stay in, and the visitor reads or overwrites other files: settings, keys, source code.

## Where to look

- Downloads, uploads, avatars, themes, languages, log viewers, archives that get unpacked.
- Every call that opens, reads, writes, sends or deletes a file. Where does the name come from? A name can also arrive through the database, an uploaded file's original name or an entry in a zip file.
- Home-made cleaning, such as removing `../` or checking for `..`. It is usually wrong: `....//` survives a single pass, `%2e%2e/` survives until it is decoded, Windows also accepts `..\`, and an absolute path needs no dots at all.

## Be sure

Resolve the path by hand for `../secret`, `/etc/hostname`, `....//secret` and `%2e%2e/secret`. It is a hole when the result can leave the folder. `path.join('/uploads', '../x')` gives `/x`, and Python's `os.path.join('/uploads', '/x')` gives `/x` too.

## False alarms

- The name is looked up in a list or a database table, and the path comes from there.
- The framework does the check: `express.static`, `res.sendFile` with the `root` option, Flask's `send_from_directory`.
- The visitor only picks an id that has to be a number.

## Fix it

1. Best: do not use names from visitors. Store files under random names and keep the original name in the database.
2. Otherwise resolve the full path first, and then check that it starts with the folder **and a slash**. Without the slash, `/uploads-old` passes as `/uploads`.
3. Decode once, before the check, and never after it.
4. If links could be in the folder, resolve those as well (`fs.realpath`, `os.path.realpath`).

## Test the fix

Test the four names from above and expect a refusal for each. Then test a normal file, and one with a space or a dot in its name.

More: [CWE-22](https://cwe.mitre.org/data/definitions/22.html), [OWASP: Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal)
