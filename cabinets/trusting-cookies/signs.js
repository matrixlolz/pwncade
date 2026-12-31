export default [
  {
    in: 'JavaScript',
    find: /\breq(?:uest)?\.(?:cookies|body|query|headers)(?:\.|\[['"])(?:is_?)?(?:admin|role|staff|permissions?|user_?id|price|total|discount)\b/i,
    ask: 'The visitor writes this value. Does it decide who they are, what they may do or what they pay?',
    yes: ["if (req.cookies.role === 'admin') {", 'const price = req.body.price;', "if (req.headers['is_admin']) {"],
    no: ["if (req.user.role === 'admin') {", "if (req.signedCookies.role === 'admin') {", 'const color = req.cookies.theme;'],
  },
  {
    in: 'JavaScript',
    find: /\bjwt\.decode\(/,
    ask: 'decode only reads the token. Is there a jwt.verify before the content is trusted?',
    yes: ['const user = jwt.decode(token);'],
    no: ['const user = jwt.verify(token, key);'],
  },
  {
    in: 'Python',
    find: /\brequest\.(?:cookies|args|form|json|COOKIES|POST|GET)(?:\.get\(|\[)\s*['"](?:is_?)?(?:admin|role|staff|permissions?|user_?id|price|total|discount)['"]/,
    ask: 'The visitor writes this value. Does it decide who they are, what they may do or what they pay?',
    yes: ["if request.cookies.get('role') == 'admin':", "price = request.form['price']"],
    no: ["if session.get('role') == 'admin':", "theme = request.cookies.get('theme')"],
  },
  {
    in: 'PHP',
    find: /\$_(?:COOKIE|POST|GET|REQUEST)\[\s*['"](?:is_?)?(?:admin|role|staff|permissions?|user_?id|price|total|discount)['"]/i,
    ask: 'The visitor writes this value. Does it decide who they are, what they may do or what they pay?',
    yes: ["if ($_COOKIE['role'] === 'admin') {", "$price = $_POST['price'];"],
    no: ["if ($_SESSION['role'] === 'admin') {", "$theme = $_COOKIE['theme'];"],
  },
];
