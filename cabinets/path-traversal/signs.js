export default [
  {
    in: 'JavaScript',
    find: /\b(?:readFile|createReadStream|sendFile|download|unlink|writeFile|createWriteStream|rm)(?:Sync)?\((?!.*\broot\s*:).*\breq\.(?:params|query|body|path|url|files?)\b/,
    ask: 'Can this name contain ../ or start with a slash? Is the full path checked after it was put together?',
    yes: ["res.sendFile('/data/' + req.params.name);", 'fs.readFileSync(`./uploads/${req.query.file}`);'],
    no: ["res.sendFile(req.params.name, { root: '/data' });", "fs.readFileSync('./settings.json');"],
  },
  {
    in: 'JavaScript',
    find: /\bpath\.(?:join|resolve)\(.*\breq\.(?:params|query|body|path|url|files?)\b/,
    ask: 'path.join does not stop ../ from climbing out. Is the result checked against the folder?',
    yes: ['const file = path.join(UPLOADS, req.params.name);'],
    no: ["const file = path.join(UPLOADS, 'logo.png');"],
  },
  {
    in: 'Python',
    find: /\b(?:open|send_file|FileResponse|os\.path\.join|Path)\(.*\brequest\.(?:args|form|GET|POST|files|json|query_params|path_params)\b/,
    ask: 'Can this name contain ../ or start with a slash? Is the full path checked after it was put together?',
    yes: ["return send_file('uploads/' + request.args['name'])", "path = os.path.join(UPLOADS, request.GET['file'])"],
    no: ["return send_from_directory(UPLOADS, request.args['name'])", "with open('settings.toml') as file:"],
  },
  {
    in: 'PHP',
    find: /\b(?:include|include_once|require|require_once|readfile|file_get_contents|file_put_contents|fopen|unlink)\b(?!.*\bbasename\().*\$_(?:GET|POST|REQUEST|COOKIE|FILES)/,
    ask: 'Can this name contain ../ or be a full path? Is it checked against a list or a folder first?',
    yes: ["include 'pages/' . $_GET['page'] . '.php';", "echo file_get_contents($_GET['file']);"],
    no: ["include 'pages/home.php';", "readfile('uploads/' . basename($_GET['file']));"],
  },
];
