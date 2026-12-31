// Turns a list of commands into a program that reads one line at a time and has its own help.
//
//   commands({
//     'greet <name>': { help: 'say hello', run: name => `Hello, ${name}` },
//     'leave':        { help: 'go home', run: () => 'Bye' },
//   })
//
// <name> must be typed and [name] may be left out. The last one takes the rest of the line, spaces included.

export function commands(list) {
  const known = new Map(
    Object.entries(list).map(([usage, { help, run }]) => {
      const [word, ...names] = usage.split(' ');
      return [word, { usage, help, run, names }];
    }),
  );

  const width = Math.max(...Object.keys(list).map(usage => usage.length));
  const help = [...known.values()].map(command => `${command.usage.padEnd(width)}  ${command.help}`).join('\n');

  return line => {
    const [word, rest] = cut(line);
    if (word === 'help') return help;
    const command = known.get(word);
    if (!command) return `There is no "${word}" here. Type help to see what this machine can do.`;

    const values = [];
    let left = rest;
    command.names.forEach((_, i) => {
      if (i === command.names.length - 1) return values.push(left);
      const [first, others] = cut(left);
      values.push(first);
      left = others;
    });
    if (command.names.some((name, i) => name.startsWith('<') && !values[i])) return `Type it like this: ${command.usage}`;
    return command.run(...values);
  };
}

/** 'show cat.txt now' -> ['show', 'cat.txt now'] */
function cut(text) {
  const space = text.search(/\s/);
  return space < 0 ? [text, ''] : [text.slice(0, space), text.slice(space).trim()];
}
