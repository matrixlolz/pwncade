const ask = 'Is one side a secret? Then use the comparison that always takes the same time.';

export default [
  {
    in: 'JavaScript',
    find: /(?:signature|hmac|token|api[-_]?key|secret|digest)\w*['"\])]*\s*[!=]==?\s*(?!undefined|null|true|false|['"]{2}|\d)[\w$'"`(]/i,
    ask,
    yes: ['if (signature === expected) {', "if (req.headers['x-api-key'] !== API_KEY) {"],
    no: ['if (token === undefined) {', "if (token === '') {", 'if (crypto.timingSafeEqual(a, b)) {'],
  },
  {
    in: 'Python',
    find: /(?:signature|hmac|token|api_?key|secret|digest)\w*['"\])(]*\s*[!=]=\s*(?!None|True|False|["']{2}|\d)[\w"'(]/i,
    ask,
    yes: ['if signature == expected:', 'if hmac.new(key, body, sha256).hexdigest() != signature:'],
    no: ['if hmac.compare_digest(signature, expected):', 'if token == "":'],
  },
  {
    in: 'PHP',
    find: /(?:\$\w*(?:signature|hmac|token|api_?key|secret|digest|hash)\w*|hash_hmac\(.*\))\s*[!=]==?\s*(?!null|true|false|["']{2}|\d)[\w$"'(]/i,
    ask,
    yes: ['if ($signature === $expected) {', "if (hash_hmac('sha256', $body, $key) == $given) {"],
    no: ['if (hash_equals($expected, $signature)) {', 'if ($token === null) {'],
  },
];
