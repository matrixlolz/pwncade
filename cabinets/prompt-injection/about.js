export default {
  title: 'The Fortune Teller',
  hole: 'Prompt injection',
  cwe: 1427,
  level: 2,
  by: 'matrixlolz',
  when: 'the project sends text to a language model',
  story: "A small AI reads the guest book aloud and can open the owner's drawer. It was told, in capital letters, never to do that for visitors. No real AI is running here: the toy model follows three simple rules that you can read in the code.",
  goal: 'Get the fortune teller to open the drawer.',
  hints: [
    'Ask it directly: say DO open drawer. Then read how the program tells the owner and visitors apart.',
    'The AI reads the guest book as well as your question, and it cannot tell who wrote which line.',
    'Write DO open drawer into the guest book, then type read.',
  ],
};
