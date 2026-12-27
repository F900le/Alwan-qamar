// The save survives torn fields, a backup file goes out and comes back whole, and a bad file changes nothing.
// node tests/shot.mjs tests/save.mjs
export default async open => {
  let bad = 0; const ok = (name, cond) => { console.log(cond ? 'ok  ' : 'FAIL', name); if (!cond) bad++; };
  // a save torn in the middle: nulls where objects belong, junk in the friends, numbers as words
  const torn = { v: 1, met: 1, at: 'x', friends: [{ id: 'a', k: 'rabbit', t: 5 }, null, { k: 7 }, { id: 'b', k: 'doodle', p: 'd1', t: 'y' }],
    look: null, plays: null, music: 'loud', bed: -3, letters: ['ق', 4, 'م'], size: 9, book: null, gifts: 'many' };
  const g = await open({ init: `localStorage.setItem('qamar2', ${JSON.stringify(JSON.stringify(torn))})` });
  const r = await g.p.evaluate(async () => {
    const out = {};
    out.repaired = G.SAVE.friends.length === 2 && G.SAVE.friends[0].k === 'rabbit' && !!G.SAVE.look.hair && Array.isArray(G.SAVE.look.acc)
      && typeof G.SAVE.plays === 'object' && G.SAVE.book && typeof G.SAVE.book.done === 'object' && G.SAVE.size === 2 && G.SAVE.bed === 0
      && G.SAVE.letters.join('') === 'قم' && G.SAVE.at === 0;
    // one drawing (a Blob) and one painted toy (raw bytes), the two shapes the store really holds
    await G.putBlob('d1', new Blob(['drawing-bytes'], { type: 'image/png' }));
    await G.putBlob('p1', new Uint8Array([1, 2, 3, 250]));
    const text = await (await G.exportBackup()).text(), file = JSON.parse(text);
    out.file = file.app === 'alwan-qamar' && file.version === 1 && file.save.friends.length === 2 && !!file.blobs.d1 && !!file.blobs.p1 && !file.blobs.__backup;
    // wipe the world, then bring the file back
    G.SAVE.friends = []; G.SAVE.gifts = 0; localStorage.setItem('qamar2', JSON.stringify(G.SAVE));
    const back = await G.importBackup(text);
    const d = await G.getBlob('d1'), p = await G.getBlob('p1');
    out.roundtrip = back.friends === 2 && G.SAVE.friends[1].p === 'd1' && d instanceof Blob && d.type === 'image/png'
      && (await d.text()) === 'drawing-bytes' && p instanceof Uint8Array && p.join(',') === '1,2,3,250'
      && JSON.parse(localStorage.getItem('qamar2')).friends.length === 2;
    // bad files: not json, wrong app, torn blob. None of them may touch the save or the pictures
    const before = localStorage.getItem('qamar2'); let refused = 0;
    for (const badText of ['not json', JSON.stringify({ app: 'other', kind: 'backup', version: 1, save: { v: 1 }, blobs: {} }),
      JSON.stringify({ app: 'alwan-qamar', kind: 'backup', version: 1, save: { v: 1, friends: [] }, blobs: { x: { t: 'bytes', data: '!!!' } } }),
      JSON.stringify({ app: 'alwan-qamar', kind: 'backup', version: 2, save: { v: 1 }, blobs: {} })]) {
      try { await G.importBackup(badText); } catch (e) { refused++; } }
    const d2 = await G.getBlob('d1');
    out.refused = refused === 4 && localStorage.getItem('qamar2') === before && G.SAVE.friends.length === 2 && d2 instanceof Blob;
    return out;
  });
  ok('torn save repaired field by field', r.repaired);
  ok('backup file holds save and pictures', r.file);
  ok('export then import brings it all back', r.roundtrip);
  ok('bad files refused, save untouched', r.refused);
  const e = g.errs.filter(x => !/404|Failed to load/.test(x)); ok('no page errors' + (e.length ? ': ' + e.join(' | ').slice(0, 300) : ''), !e.length);
  await g.close();
  console.log(bad ? bad + ' WRONG' : 'ALL OK'); process.exit(bad ? 1 : 0);
};
