const ask = 'Is this value a key to something? Then it has to come from the secure random function.';

export default [
  {
    in: 'JavaScript',
    find: /(?:token|secret|password|otp|pin|code|session|nonce|salt|key|ticket|coupon|invite)\w*\s*[:=].*\bMath\.random\(\)/i,
    ask,
    yes: ['const resetToken = Math.random().toString(36).slice(2);', 'code: Math.floor(Math.random() * 1e6),'],
    no: ['const color = colors[Math.floor(Math.random() * colors.length)];', "const token = crypto.randomBytes(32).toString('hex');"],
  },
  {
    in: 'Python',
    find: /(?:token|secret|password|otp|pin|code|session|nonce|salt|key|ticket|coupon|invite)\w*\s*=.*\brandom\.(?:random|randint|choice|choices|randrange|sample|getrandbits)\(/i,
    ask,
    yes: ["reset_token = ''.join(random.choices(letters, k=20))", 'code = random.randint(100000, 999999)'],
    no: ['delay = random.randint(1, 5)', 'token = secrets.token_urlsafe(32)'],
  },
  {
    in: 'PHP',
    find: /\$\w*(?:token|secret|password|otp|pin|code|session|nonce|salt|key|ticket|coupon|invite)\w*\s*=.*\b(?:rand|mt_rand|uniqid|lcg_value|str_shuffle|time)\(/i,
    ask,
    yes: ['$token = md5(uniqid());', '$code = rand(1000, 9999);'],
    no: ['$token = bin2hex(random_bytes(16));', '$color = $colors[rand(0, 5)];'],
  },
];
