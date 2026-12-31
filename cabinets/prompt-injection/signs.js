const ask = "Can a stranger write part of this text (a page, a mail, a file)? Which tools can the model use while it reads it?";

export default [
  {
    in: 'JavaScript',
    find: /\b(?:system|content|prompt|instructions)\s*[:=]\s*`[^`]*\$\{/i,
    ask,
    yes: ["messages: [{ role: 'user', content: `Summarize this page: ${page}` }]", 'const prompt = `Answer this mail: ${mail.body}`;'],
    no: ['const greeting = `Hello ${name}`;', "content: 'Tell me a joke',"],
  },
  {
    in: 'Python',
    find: /\b(?:system|content|prompt|instructions)["']?\s*[:=]\s*f["'].*\{/i,
    ask,
    yes: ['prompt = f"Summarize this mail: {mail}"', 'messages=[{"role": "user", "content": f"Summarize: {page}"}]'],
    no: ['greeting = f"Hello {name}"', 'prompt = "Tell me a joke"'],
  },
];
