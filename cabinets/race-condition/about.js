export default {
  title: 'The Coupon Slot',
  hole: 'Race condition',
  cwe: 367,
  level: 2,
  by: 'matrixlolz',
  when: 'the project has things that may happen only once or only so often',
  story: 'The coupon WELCOME gives you 10 tokens, once. The prize costs 100. The slot is a bit slow: it checks a coupon right away, but pays out only when you wait.',
  goal: 'Buy the prize.',
  hints: [
    'Insert the coupon, wait, and insert it again. Now it has been used. When exactly was it marked?',
    'Checking and paying are two separate steps. What if a second coupon is checked before the first one is paid?',
    'Insert WELCOME ten times in a row, and only then type wait.',
  ],
};
