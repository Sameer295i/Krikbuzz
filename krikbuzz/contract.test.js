const test = require('node:test'), assert = require('assert'), WebSocket = require('ws');
const { server, bowl, points, grounded } = require('./server');
test('unit: scoring and number guard', () => {
  assert.deepStrictEqual([points('0-5', 5), points('6-10', 11), points('0-5', 11)], [10, 3, 0]);
  assert(!grounded('He made 99', { runs: 9 }));
});
test('contract', async () => {
  await new Promise(r => server.listen(0, r));
  const url = 'localhost:' + server.address().port;
  const call = async (p, body, token) => { const r = await fetch(`http://${url}/api/${p}`, body && { method: 'POST', body: JSON.stringify(body), headers: { authorization: 'Bearer ' + token } }); return [r.status, await r.json()]; };
  assert.strictEqual((await call('health'))[1].status, 'ok');
  const [, { token }] = await call('auth/signup', { email: 'f@k.in', password: 'secret1', name: 'Fan' });
  const pred = { innings: 1, over: 1, bucket: '6-10' };
  assert.strictEqual((await call('matches/demo/predictions', pred, token))[0], 201);
  assert.strictEqual((await call('matches/demo/predictions', pred, token))[0], 409);
  assert.strictEqual((await call('matches/demo/simulate', {}, token))[0], 403);
  const [, admin] = await call('auth/login', { email: 'a@k.in', password: 'adminpass' });
  assert.strictEqual((await call('matches/demo/simulate', {}, admin.token))[0], 200);
  assert.strictEqual((await call('matches/demo/predictions', pred, token))[0], 409);
  for (let i = 0; i < 8; i++) bowl();
  const seqs = [];
  const ws = new WebSocket(`ws://${url}/ws?matchId=demo&since=3`);
  ws.on('message', m => { const d = JSON.parse(m); if (d.type === 'ball') seqs.push(d.seq); });
  await new Promise(r => ws.on('open', r)); bowl(); await new Promise(r => setTimeout(r, 100));
  assert.deepStrictEqual(seqs, [4, 5, 6, 7, 8, 9, 10]);
  assert.strictEqual((await call('matches/demo/chat', { text: 'you idiot' }, token))[0], 422);
  assert.match((await call('matches/demo/ask', { question: 'who is the top scorer?' }, token))[1].answer, /top scorer/);
  ws.close(); server.close();
});
