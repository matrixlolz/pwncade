const ask = "Is a visitor's text part of the template here, or only a value that goes into it?";

export default [
  {
    in: 'Python',
    find: /(?<!def )\brender_template_string\((?!\s*(?:"[^"]*"|'[^']*'|[A-Z_]+)\s*[,)])/,
    ask,
    yes: ['return render_template_string("Hello " + name)', 'return render_template_string(f"Hello {name}")'],
    no: [
      'return render_template_string("Hello {{ name }}", name=name)',
      "return render_template('hello.html', name=name)",
      'def render_template_string(source, **context):',
    ],
  },
  {
    in: 'Python',
    find: /\b(?:Template|from_string)\((?!\s*(?:"[^"]*"|'[^']*')\s*\)).*\brequest\./,
    ask,
    yes: ["Template(request.form['text']).render()", "env.from_string(request.args['text'])"],
    no: ["Template('Hello {{ name }}').render(name=request.form['name'])"],
  },
  {
    in: 'JavaScript',
    find: /\b(?:ejs\.render|pug\.compile|pug\.render|Handlebars\.compile|nunjucks\.renderString|[Mm]ustache\.render|_\.template)\(\s*(?:req\.|`[^`]*\$\{|(?:'[^']*'|"[^"]*")\s*\+)/,
    ask,
    yes: ['ejs.render(req.body.text);', 'Handlebars.compile(`Hello ${name}`);', "nunjucks.renderString('Hello ' + name);"],
    no: ["ejs.render('Hello <%= name %>', { name: req.body.name });", "Handlebars.compile('Hello {{name}}');"],
  },
];
