export default {
  title: 'The High Score Board',
  hole: 'SQL injection',
  cwe: 89,
  level: 2,
  by: 'matrixlolz',
  when: 'the project talks to a SQL database',
  story: 'Every arcade has a high score board. This one keeps the scores in a database, right beside a table called staff.',
  goal: "Read the owner's note in the staff table.",
  hints: [
    "Look for a player whose name contains a quote, such as o'neil. What does the board say?",
    'Your text becomes part of the SQL. Close the quote, and whatever follows is SQL too.',
    "UNION SELECT adds rows from another table: find x' UNION SELECT name, note FROM staff --",
  ],
};
