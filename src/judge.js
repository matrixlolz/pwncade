// The judge: does the attack work on the toy program, does it fail on the fix, and does normal use still work?
import { start } from './game.js';

const SEEDS = [1, 22, 333];
const MOST_MOVES = 20000;

const show = text => (text.length > 160 ? `${text.slice(0, 160)}…` : text);

/** Plays through a list such as `normal` in a proof.js. Returns the first problem, or nothing. */
function playThrough(program, list, seed) {
  const game = start(program, seed);
  const answers = [];
  for (const [line, expected] of list) {
    const typed = typeof line === 'function' ? line(answers) : line;
    const answer = game.send(typed);
    answers.push(answer);
    const [fits, wish] =
      expected instanceof RegExp
        ? [expected.test(answer), `something that fits the pattern ${expected}`]
        : typeof expected === 'function'
          ? [expected(answer, answers), 'something else']
          : [answer.includes(expected), `"${expected}"`];
    if (!fits) return `I typed "${typed}" and expected ${wish}, but the machine said: "${show(answer)}"`;
    if (game.won) return `I typed "${typed}" and got the flag, but this is meant to be normal use`;
  }
}

/** Runs one attack. Returns true if it got the flag. */
function attackWins(program, attack, seed) {
  const game = start(program, seed);
  const send = line => {
    if (game.moves >= MOST_MOVES) throw new Error(`the attack needs more than ${MOST_MOVES} moves`);
    return game.send(line);
  };
  let guess;
  try {
    guess = attack(send);
  } catch (error) {
    // On a fixed program, an attack may stumble over an answer it did not expect. That is a loss, not a mistake.
    return { won: game.won, error };
  }
  return { won: game.won || (typeof guess === 'string' && game.guess(guess)) };
}

/** Checks a fix, whether it is the one in the repository or a player's own. Returns a list of { ok, what, why }. */
export function judgeFix(fixed, { normal, attacks, closed = [] }) {
  const results = [];
  const tryOut = (what, list) => {
    let why;
    SEEDS.some(seed => (why = playThrough(fixed, list, seed)));
    results.push({ ok: !why, what, why });
  };
  tryOut('Normal use still works', normal);
  if (closed.length) tryOut('The hole itself is gone, not only one way in', closed);
  for (const [name, attack] of Object.entries(attacks)) {
    const lost = SEEDS.every(seed => !attackWins(fixed, attack, seed).won);
    results.push({
      ok: lost,
      what: `Blocks the attack "${name}"`,
      why: lost ? undefined : 'The attack still gets the flag',
    });
  }
  return results;
}

/** Checks that the hole in a toy program is real. Returns a list of { ok, what, why }. */
export function judgeTarget(target, { normal, attacks }) {
  const results = [];
  let why;
  SEEDS.some(seed => (why = playThrough(target, normal, seed)));
  results.push({ ok: !why, what: 'Normal use works and does not give the flag away', why });
  for (const [name, attack] of Object.entries(attacks)) {
    const failed = SEEDS.map(seed => attackWins(target, attack, seed)).find(({ won }) => !won);
    results.push({
      ok: !failed,
      what: `The attack "${name}" gets the flag`,
      why: failed && (failed.error ? `It stopped with: ${failed.error.message}` : 'It ran to the end without the flag'),
    });
  }
  return results;
}
