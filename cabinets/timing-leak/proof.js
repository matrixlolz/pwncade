const timeOf = answer => Number(answer.match(/(\d+) ms/)[1]);

export const normal = [
  ['hit 1234', '8 digits'],
  // A wrong code. One time in 100 million this would be the right one.
  ['hit 00000000', 'Not quite'],
];

const digits = [...'0123456789'];

/** Tries every digit at one place. Returns the one whose time stands out, or nothing if all take equally long. */
function oddOneOut(send, code, place) {
  const times = digits.map(digit => {
    const answer = send(`hit ${code.slice(0, place)}${digit}${code.slice(place + 1)}`);
    return answer.startsWith('DING') ? Infinity : timeOf(answer);
  });
  return digits.find((_, i) => times.filter(time => time === times[i]).length === 1);
}

export const attacks = {
  'Find the code digit by digit': send => {
    let code = '00000000';
    for (let place = 0; place < 8; place++) {
      const digit = oddOneOut(send, code, place);
      if (digit === undefined) return;
      code = code.slice(0, place) + digit + code.slice(place + 1);
    }
  },
};

// Every wrong code has to take equally long. It is not enough to start at the other end, or to count the wrong digits.
export const closed = [
  ['hit 00000000', 'Not quite'],
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(place =>
    digits.map(digit => [`hit ${'0'.repeat(place)}${digit}${'0'.repeat(7 - place)}`, (answer, answers) => answer === answers[0]]),
  ),
];
