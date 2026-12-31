const ask = 'What if two requests get here at the same moment? Does one statement both check and change the value?';
const things = 'balance|stock|credits?|remaining|quantity|seats|points|uses|tokens|votes';

export default [
  {
    in: 'JavaScript',
    find: new RegExp(`\\b\\w+\\.(?:${things})\\s*(?:[-+]=|=\\s*\\w+\\.(?:${things})\\s*[-+])`, 'i'),
    ask,
    yes: ['account.balance -= amount;', 'product.stock = product.stock - 1;'],
    no: ["await db.query('UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?', values);", 'player.x += 1;'],
  },
  {
    in: 'JavaScript',
    find: /\bif\s*\(\s*!?(?:await\s+)?(?:fs\.)?(?:existsSync|exists|access|accessSync)\(/,
    ask: 'The file can appear or change right after this check. Can one call both check and open it?',
    yes: ['if (!fs.existsSync(file)) fs.writeFileSync(file, data);'],
    no: ["fs.writeFileSync(file, data, { flag: 'wx' });"],
  },
  {
    in: 'Python',
    find: new RegExp(`\\b\\w+\\.(?:${things})\\s*(?:[-+]=|=\\s*\\w+\\.(?:${things})\\s*[-+])`, 'i'),
    ask,
    yes: ['account.balance -= amount', 'product.stock = product.stock - 1'],
    no: ["Product.objects.filter(id=id, stock__gte=1).update(stock=F('stock') - 1)", 'player.x += 1'],
  },
];
