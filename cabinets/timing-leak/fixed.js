import { commands } from '../../lib/commands.js';

export default function strengthTester({ flag, random }) {
  const code = Array.from({ length: 8 }, () => Math.floor(random() * 10)).join('');

  return commands({
    'hit <code>': {
      help: 'try a code of 8 digits',
      run: guess => {
        if (!/^\d{8}$/.test(guess)) return 'The code has 8 digits.';
        let time = 20;
        let right = true;
        // Always look at all the digits, and only then decide. The time is the same for every guess.
        for (let i = 0; i < code.length; i++) {
          time += 3;
          if (guess[i] !== code[i]) right = false;
        }
        return right ? `DING! ${flag} (${time} ms)` : `Not quite. (${time} ms)`;
      },
    },
  });
}
