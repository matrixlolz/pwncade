// Runs one game in a thread of its own, for the MCP server. Whatever happens in a toy program stays there,
// and the next game starts clean. This file is both sides: the part that asks and the part that plays.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadTarget } from './cabinets.js';
import { start } from './game.js';

/** Starts the program of a cabinet. Returns send(lines) -> { answers, won, moves }, and stop() */
export function openMachine(name, seconds = 10) {
  const worker = new Worker(new URL(import.meta.url), { workerData: { name } });
  worker.unref();
  const send = lines =>
    new Promise((resolve, reject) => {
      const finish = (settle, value) => {
        clearTimeout(timer);
        worker.off('message', done).off('error', fail);
        settle(value);
      };
      const done = message => finish(resolve, message);
      const fail = error => finish(reject, error);
      const timer = setTimeout(() => {
        worker.terminate();
        fail(new Error(`The machine took longer than ${seconds} seconds and was switched off. Start it again with play.`));
      }, seconds * 1000);
      worker.on('message', done).on('error', fail);
      worker.postMessage(lines);
    });
  return { send, stop: () => worker.terminate() };
}

if (!isMainThread && workerData?.name) {
  const game = start(await loadTarget(workerData.name));
  parentPort.on('message', lines => {
    const answers = lines.map(line => {
      const answer = game.send(line);
      game.guess(line);
      return answer;
    });
    parentPort.postMessage({ answers, won: game.won, moves: game.moves });
  });
}
