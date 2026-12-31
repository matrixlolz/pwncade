// Runs one toy program. This file works the same in the terminal, in the browser and for Claude.

const LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';

/** A random number generator that gives the same numbers for the same seed, so that every failure can be repeated */
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/**
 * Starts a program from a cabinet's target.js or fixed.js.
 *
 * The program gets an `arcade` object:
 *   flag              the secret the player wants
 *   random()          a number from 0 up to 1, for things that are only decoration or game rules
 *   secret(length)    letters and digits nobody can guess. Stands for the secure random function of a real language
 *
 * It gives back a function that takes one line of text and answers with text.
 */
export function start(program, seed = Math.floor(Math.random() * 2 ** 32)) {
  if (typeof program !== 'function') throw new Error('The file has to start its program with: export default function');
  const random = seeded(seed);
  const secret = (length = 16) => Array.from({ length }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('');
  const flag = `FLAG{${secret(12)}}`;
  const answer = program({ flag, random, secret });
  if (typeof answer !== 'function') throw new Error('The program must return a function that takes a line of text');

  const game = {
    moves: 0,
    won: false,
    /** Types one line into the machine and returns what it prints */
    send(line) {
      game.moves++;
      let text;
      try {
        text = answer(String(line).trim());
      } catch (error) {
        text = `The machine crashed: ${error.message}`;
      }
      if (typeof text !== 'string') text = String(text ?? '');
      if (text.includes(flag)) game.won = true;
      return text;
    },
    /** For flags the player pieced together without ever seeing them whole */
    guess(text) {
      if (String(text).includes(flag)) game.won = true;
      return game.won;
    },
  };
  return game;
}

/** What the levels in about.js mean */
export const LEVELS = { 1: 'warm-up', 2: 'normal', 3: 'hard', 4: 'boss' };
