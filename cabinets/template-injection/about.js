export default {
  title: 'The Name Plate Machine',
  hole: 'Template injection',
  cwe: 1336,
  level: 2,
  by: 'matrixlolz',
  when: 'the project fills in templates on the server, such as pages, mails or invoices',
  story: 'This machine engraves name plates and fills in {customer.name} and {shop.name} for you. The shop keeps more than its name in there.',
  goal: 'Get the machine to engrave the combination of the shop safe.',
  hints: [
    'Engrave the text "made by {shop.name}" and see what comes out.',
    'Your text is not only printed. The machine also fills in the braces you typed.',
    'The program shows what else is in the shop. Try engrave {shop.safe}',
  ],
};
