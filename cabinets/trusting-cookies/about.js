export default {
  title: 'The Cookie Jar',
  hole: 'Trusting what the browser sends',
  cwe: 565,
  level: 1,
  by: 'matrixlolz',
  when: 'the project reads cookies, form fields, headers or JSON sent by a browser or an app',
  story: 'The bakery next door keeps its best recipe in a jar. Only the baker may open it. The counter gives every visitor a cookie, and the cookie says who you are.',
  goal: 'Open the jar as the baker.',
  hints: [
    'Log in and look closely at the cookie. It is not random.',
    'The cookie is base64. Decode it, for example with atob("...") in your browser console.',
    'The shop believes the role written in the cookie. Write your own: btoa("name=mia;role=baker")',
  ],
};
