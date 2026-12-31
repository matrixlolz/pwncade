export const normal = [
  ['name Mia', 'Nice to meet you, Mia'],
  ['engrave Room 12', `"Room 12" for Mia, by Zed's Engravings`],
  ['engrave {happy} days', '"{happy} days" for Mia'],
];

export const attacks = {
  'Ask for the safe in braces': send => {
    send('engrave {shop.safe}');
  },
};
