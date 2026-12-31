export default [
  {
    in: 'JavaScript',
    find: /\b[a-z_$][\w$]*\[\s*[a-z_$][\w$.]*\s*\]\[\s*[a-z_$][\w$.]*\s*\]\s*=(?!=)/i,
    ask: 'Can a visitor choose both names in the brackets? Then the first one can be __proto__.',
    yes: ['settings[group][name] = value;', 'data[req.body.section][req.body.key] = req.body.value;'],
    no: ["grid[0][1] = 'x';", 'if (settings[group][name] === value) {', 'settings.get(group).set(name, value);'],
  },
  {
    in: 'JavaScript',
    find: /\b(?:_|lodash|merge|deepmerge|extend|defaultsDeep)(?:\.(?:merge|mergeWith|defaultsDeep|set|setWith|extend|all))?\(.*\breq\.(?:body|query)\b/,
    ask: 'Does this version of the function skip __proto__ and constructor? Better: copy only the keys you know.',
    yes: ['_.merge(settings, req.body);', 'merge(user.settings, req.body.settings);'],
    no: ['const settings = pick(req.body, KNOWN);'],
  },
];
