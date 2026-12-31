export const normal = [
  ['top', /mia {2}91200\nzed {2}74650/],
  ['find zed', '74650'],
  ['find nobody', 'Nobody by that name'],
];

export const attacks = {
  'Add the staff table with UNION': send => {
    send("find x' UNION SELECT name, note FROM staff --");
  },
};
