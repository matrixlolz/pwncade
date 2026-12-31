const ask = 'Text is glued into this SQL. Can any of it come from a visitor, also by way of the database?';

export default [
  {
    in: 'JavaScript',
    find: /(?:^|[(=:,\s])`\s*(?:SELECT\b.+\bFROM\b|INSERT\s+INTO\b|UPDATE\b.+\bSET\b|DELETE\s+FROM\b).*\$\{/i,
    ask,
    yes: ["db.query(`SELECT * FROM users WHERE name = '${name}'`)", 'const sql = `DELETE FROM carts WHERE id = ${id}`;'],
    no: ['await sql`SELECT * FROM users WHERE id = ${id}`', 'console.log(`Select ${n} items from the list`);'],
  },
  {
    in: 'JavaScript',
    find: /['"]\s*(?:SELECT\b.+\bFROM\b|INSERT\s+INTO\b|UPDATE\b.+\bSET\b|DELETE\s+FROM\b).*['"]\s*\+/i,
    ask,
    yes: ['const sql = "SELECT * FROM users WHERE id = " + id;'],
    no: ["db.query('SELECT * FROM users WHERE id = ?', [id]);"],
  },
  {
    in: 'Python',
    find: /\bf["']{1,3}\s*(?:SELECT\b.+\bFROM\b|INSERT\s+INTO\b|UPDATE\b.+\bSET\b|DELETE\s+FROM\b).*\{/i,
    ask,
    yes: ["cur.execute(f\"SELECT * FROM users WHERE name = '{name}'\")"],
    no: ['cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))'],
  },
  {
    in: 'Python',
    find: /["']\s*(?:SELECT\b.+\bFROM\b|INSERT\s+INTO\b|UPDATE\b.+\bSET\b|DELETE\s+FROM\b).*["']\s*(?:%|\+|\.format\()/i,
    ask,
    yes: ['cur.execute("SELECT * FROM users WHERE id = %s" % user_id)', 'cur.execute("DELETE FROM carts WHERE id = {}".format(cart))'],
    no: ['cur.execute("SELECT * FROM users WHERE id = %s", [user_id])'],
  },
  {
    in: 'PHP',
    find: /["']\s*(?:SELECT\b.+\bFROM\b|INSERT\s+INTO\b|UPDATE\b.+\bSET\b|DELETE\s+FROM\b).*(?:\$\w|["']\s*\.)/i,
    ask,
    yes: ['$db->query("SELECT * FROM users WHERE id = $id");', "$db->query('SELECT * FROM users WHERE id = ' . $id);"],
    no: ["$db->prepare('SELECT * FROM users WHERE id = ?');"],
  },
];
