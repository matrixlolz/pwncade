const timeOf = answer => Number(answer.match(/(\d+) ms/)[1]);

export const normal = [
  ['hit 1234', '8 digits'],
  // A wrong code. One time in 100 million this would be the right one.
  ['hit 00000000', /^Not quite\. \(\d+ ms\)$/],
];

export const attacks = {
  'Find the code digit by digit': send => {
    let known = '';
    while (known.length < 8) {
      const tries = [...'0123456789'].map(digit => {
        const answer = send((`hit ${known}${digit}`).padEnd(12, '0'));
        return { digit, time: answer.startsWith('DING') ? Infinity : timeOf(answer) };
      });
      known += tries.reduce((best, next) => (next.time > best.time ? next : best)).digit;
    }
  },
};
