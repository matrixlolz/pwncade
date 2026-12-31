import { commands } from '../../lib/commands.js';

export default function couponSlot({ flag }) {
  const coupons = { WELCOME: { tokens: 10, used: false } };
  let tokens = 0;
  // Payments that were started and are not finished yet, like requests that run at the same time on a real server
  let running = [];

  return commands({
    'insert <coupon>': {
      help: 'put a coupon into the slot',
      run: code => {
        const coupon = Object.hasOwn(coupons, code) && coupons[code];
        if (!coupon) return 'The slot spits it out.';
        if (coupon.used) return 'This coupon has already been used.';
        // Mark it in the same step as the check, so that nothing can happen in between
        coupon.used = true;
        running.push(() => {
          tokens += coupon.tokens;
        });
        return 'Coupon accepted. Your tokens are on the way.';
      },
    },
    'wait': {
      help: 'wait until the machine is done',
      run: () => {
        running.forEach(finish => finish());
        running = [];
        return `You have ${tokens} tokens.`;
      },
    },
    'prize': {
      help: 'buy the prize for 100 tokens',
      run: () => (tokens >= 100 ? `You win: ${flag}` : `The prize costs 100 tokens. You have ${tokens}.`),
    },
  });
}
