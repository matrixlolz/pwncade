import { commands } from '../../lib/commands.js';
import { query } from '../../lib/mini-sql.js';

export default function highScoreBoard({ flag }) {
  const database = {
    scores: [
      { name: 'mia', score: 91200 },
      { name: 'zed', score: 74650 },
      { name: "o'neil", score: 12 },
    ],
    staff: [{ name: 'owner', note: `The key is under the mat. ${flag}` }],
  };

  const print = rows => rows.map(row => `${row.name}  ${row.score}`).join('\n') || 'Nobody by that name has played here.';

  return commands({
    'top': {
      help: 'show the best players',
      run: () => print(query(database, 'SELECT name, score FROM scores ORDER BY score DESC LIMIT 2')),
    },
    'find <player>': {
      help: 'look up one player',
      // The ? keeps the SQL and the visitor's text apart, so the text can never become SQL
      run: player => print(query(database, 'SELECT name, score FROM scores WHERE name = ?', [player])),
    },
  });
}
