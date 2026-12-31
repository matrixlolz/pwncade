const ask = 'A hash of secret + data can be continued by a stranger. Should this be HMAC?';

export default [
  {
    in: 'JavaScript',
    find: /\bcreateHash\([^)]*\)\.update\(\s*(?:`\$\{\s*)?[\w.]*(?:secret|key)\w*\s*(?:\+|\})/i,
    ask,
    yes: ["crypto.createHash('sha256').update(secret + data).digest('hex')", "createHash('md5').update(`${process.env.API_KEY}${body}`)"],
    no: ["crypto.createHmac('sha256', secret).update(data).digest('hex')", "crypto.createHash('sha256').update(file).digest('hex')"],
  },
  {
    in: 'Python',
    find: /\bhashlib\.\w+\(\s*\(?\s*[\w.]*(?:secret|key)\w*\s*\+/i,
    ask,
    yes: ['sig = hashlib.sha256(SECRET_KEY + body).hexdigest()', 'hashlib.md5((secret + data).encode())'],
    no: ["hmac.new(secret, body, 'sha256').hexdigest()", 'hashlib.sha256(body).hexdigest()'],
  },
  {
    in: 'PHP',
    find: /\b(?:md5|sha1|hash)\(.*\$\w*(?:secret|key)\w*\s*\./i,
    ask,
    yes: ['$sig = md5($secret . $data);', "hash('sha256', $apiKey . $body)"],
    no: ["hash_hmac('sha256', $body, $secret)", 'md5($file)'],
  },
];
