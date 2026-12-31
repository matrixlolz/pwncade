# Security

The programs in `cabinets/*/target.js` have holes on purpose. Please do not report those.

Everything around them should be safe. We want to hear about:

- a way for code in a fix (`src/sandbox.js`) to read or change files outside this project, or to start programs
- a way for a cabinet or a website address to run code in the page of somebody else
- the `look` command or the MCP server reading outside the folder it was given
- advice in a skill that would make a project less safe

Please report these privately through **Security > Report a vulnerability** on GitHub, and not in a public issue. For wrong advice in a skill, a normal issue is fine.
