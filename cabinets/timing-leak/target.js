import { commands } from '../../lib/commands.js';

export default function strengthTester({ flag, random }) {
  const code = Array.from({ length: 8 }, () => Math.floor(random() * 10)).join('');

  return commands({
    'hit <code>': {
      help: 'try a code of 8 digits',
      run: guess => {
        if (!/^\d{8}$/.test(guess)) return 'The code has 8 digits.';
        let time = 20;
        // On a real computer each comparison takes some nanoseconds. Here it takes 3 ms, so that you can see it.
        for (let i = 0; i < code.length; i++) {
          time += 3;
          if (guess[i] !== code[i]) return `Not quite. (${time} ms)`;
        }
        return `DING! ${flag} (${time} ms)`;
      },
    },
  });
}
