// A tiny SQL database that lives in memory, for cabinets about SQL.
//
//   const db = { scores: [{ name: 'mia', score: 120 }] };
//   query(db, "SELECT name FROM scores WHERE score > 100")          -> [{ name: 'mia' }]
//   query(db, 'SELECT * FROM scores WHERE name = ?', ['mia'])       -> [{ name: 'mia', score: 120 }]
//
// It knows SELECT, WHERE, AND, OR, NOT, LIKE, UNION, ORDER BY, LIMIT, ? and comments that start with --.

const TOKEN = /\s*(?:(--[^\n]*)|'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|([a-z_]\w*)|(<>|!=|<=|>=|[=<>(),*?]))/iy;

function read(sql) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (sql.slice(TOKEN.lastIndex).trim()) {
    const from = TOKEN.lastIndex;
    const match = TOKEN.exec(sql);
    if (!match) throw new Error(`SQL error near: ${sql.slice(from).trim()}`);
    const [, comment, text, number, word, sign] = match;
    if (comment !== undefined) continue;
    if (text !== undefined) tokens.push({ value: text.replaceAll("''", "'") });
    else if (number !== undefined) tokens.push({ value: Number(number) });
    else if (word) tokens.push({ word: word.toLowerCase() });
    else tokens.push({ sign });
  }
  return tokens;
}

const like = (text, pattern) => {
  // % stands for any text and _ for one character. Everything else means itself.
  const source = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('%', '.*').replaceAll('_', '.');
  return new RegExp(`^${source}$`, 'is').test(text);
};

const COMPARE = {
  '=': (a, b) => a === b,
  '!=': (a, b) => a !== b,
  '<>': (a, b) => a !== b,
  '<': (a, b) => a < b,
  '>': (a, b) => a > b,
  '<=': (a, b) => a <= b,
  '>=': (a, b) => a >= b,
  like: (a, b) => like(String(a), String(b)),
};

/** Runs one SELECT and returns the rows as objects. Each ? in the SQL takes the next value from `values`. */
export function query(tables, sql, values = []) {
  const tokens = read(sql);
  const waiting = [...values];
  let at = 0;

  const next = () => tokens[at];
  const describe = token => (token ? (token.word ?? token.sign ?? JSON.stringify(token.value)) : 'the end');
  const takes = word => next() && (next().word === word || next().sign === word) && Boolean(++at);
  const must = word => {
    if (!takes(word)) throw new Error(`SQL error: expected ${word.toUpperCase()} but found ${describe(next())}`);
  };
  const name = () => {
    if (!next()?.word) throw new Error(`SQL error: expected a name but found ${describe(next())}`);
    return tokens[at++].word;
  };

  // Each part of a condition becomes a function that takes a row and gives a value
  function value() {
    if (takes('(')) {
      const inner = either();
      must(')');
      return inner;
    }
    if (takes('?')) {
      if (!waiting.length) throw new Error('SQL error: more ? than values');
      const given = waiting.shift();
      return () => given;
    }
    if (next() && 'value' in next()) {
      const literal = tokens[at++].value;
      return () => literal;
    }
    const column = name();
    return row => {
      if (!Object.hasOwn(row, column)) throw new Error(`SQL error: no such column: ${column}`);
      return row[column];
    };
  }
  function comparison() {
    const left = value();
    const sign = next()?.sign ?? next()?.word;
    if (!Object.hasOwn(COMPARE, sign ?? '')) return left;
    at++;
    const right = value();
    return row => COMPARE[sign](left(row), right(row));
  }
  function not() {
    if (!takes('not')) return comparison();
    const inner = not();
    return row => !inner(row);
  }
  function both() {
    let left = not();
    while (takes('and')) {
      const [a, b] = [left, not()];
      left = row => Boolean(a(row)) && Boolean(b(row));
    }
    return left;
  }
  function either() {
    let left = both();
    while (takes('or')) {
      const [a, b] = [left, both()];
      left = row => Boolean(a(row)) || Boolean(b(row));
    }
    return left;
  }

  function select() {
    must('select');
    const columns = [];
    if (!takes('*')) {
      do {
        // A column can also be a fixed value, as in SELECT 'hello', 1
        if (next() && 'value' in next()) columns.push({ title: `value${columns.length + 1}`, get: value() });
        else columns.push({ title: next()?.word, get: value() });
      } while (takes(','));
    }
    let rows = [{}];
    if (takes('from')) {
      const table = name();
      if (!Object.hasOwn(tables, table)) throw new Error(`SQL error: no such table: ${table}`);
      rows = tables[table];
    }
    if (takes('where')) rows = rows.filter(either());
    // SELECT * takes its columns from the first row
    if (!columns.length) columns.push(...Object.keys(rows[0] ?? {}).map(title => ({ title, get: row => row[title] })));
    return { titles: columns.map(({ title }) => title), rows: rows.map(row => ({ row, cells: columns.map(({ get }) => get(row)) })) };
  }

  // The first SELECT names the columns, and a UNION adds its rows under the same names
  const { titles, rows: lines } = select();
  while (takes('union')) {
    takes('all');
    const more = select();
    if (more.titles.length !== titles.length) {
      throw new Error('SQL error: both sides of UNION need the same number of columns');
    }
    lines.push(...more.rows);
  }
  if (takes('order')) {
    must('by');
    const column = name();
    const place = titles.indexOf(column);
    // Usually one of the chosen columns, but any other column of the table works too
    const key = ({ row, cells }) => {
      if (place >= 0) return cells[place];
      if (Object.hasOwn(row, column)) return row[column];
      throw new Error(`SQL error: no such column: ${column}`);
    };
    const direction = takes('desc') ? -1 : (takes('asc'), 1);
    lines.sort((a, b) => direction * (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
  }
  const most = takes('limit') ? value()({}) : Infinity;
  if (at < tokens.length) throw new Error(`SQL error near: ${describe(next())}`);
  return lines.slice(0, most).map(({ cells }) => Object.fromEntries(titles.map((title, i) => [title, cells[i]])));
}
