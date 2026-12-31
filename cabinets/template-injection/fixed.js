import { commands } from '../../lib/commands.js';

/** Fills in a template: fill('Hi {you.name}', { you: { name: 'Mia' } }) -> 'Hi Mia' */
const fill = (template, values) =>
  template.replace(/\{([\w.]+)\}/g, (braces, path) => path.split('.').reduce((value, key) => value?.[key], values) ?? braces);

export default function namePlates({ flag }) {
  const customer = { name: 'visitor' };
  const shop = { name: "Zed's Engravings", safe: flag };

  return commands({
    'name <name>': {
      help: 'say what you are called',
      run: name => {
        customer.name = name;
        return `Nice to meet you, ${name}.`;
      },
    },
    'engrave <text>': {
      help: 'make a name plate with your text on it',
      // The template is always the same. The visitor's text is one of the values that go into it.
      run: text => fill('"{text}" for {customer.name}, by {shop.name}', { text, customer, shop }),
    },
  });
}
