// Run: node tests/features-check.js   (needs Playwright + Chromium)
// Checks take back, rescue, coins kept on restart, saved records and the level list in the real game.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 450, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('file://' + require('path').resolve(__dirname, '../index.html'));
  await page.waitForTimeout(600);
  const out = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const S = window.__sushiBelt, log = [];
    const count = g => g.cols.reduce((a, c) => a + c.items.length, 0) + g.slots.filter(Boolean).length + g.served;
    const run = (sec) => { for (let t = 0; t < sec; t += 0.03) S.step(0.03); };

    // --- take back keeps every sushi (none lost, none doubled) and the game can still be won
    S.coins = 500; S.newGame(8, true); run(3);
    let g = S.game; const total = g.total;
    for (let k = 0; k < 14; k++) { S.tapColumn(k % 5); run(0.3); }
    run(2);
    const freeBefore = S.freeSushi().length, usedBefore = S.beltUsed(), c0 = S.coins;
    S.undoTap(); S.undoTap(); run(1.5);
    log.push(['take back x2: free ' + freeBefore + ' -> ' + S.freeSushi().length + ', belt ' + usedBefore + ' -> ' + S.beltUsed() + ', coins ' + c0 + ' -> ' + S.coins, count(g) === total, S.coins === c0 - 30 || freeBefore < 2]);
    const m = S.realModel();
    log.push(['model still has a plan after take back', !!S.solve(m, g.cap)]);
    // play to the end with the hint
    let t = 0, a = 0;
    while (t < 900 && S.game.phase === 'play') { S.step(0.03); t += 0.03; if (t - a > 0.3) { a = t; const calm = !S.game.slots.some(it => it && it.owner >= 0); const h = S.hintColumn(); if (calm && h >= 0) S.tapColumn(h); } }
    log.push(['level 8 finished after take back: ' + S.game.phase, S.game.phase === 'win', count(S.game) === total]);

    // --- coins are kept when you restart while coins fly
    S.coins = 0; S.newGame(1, true); t = 0; a = 0;
    while (t < 300 && !S.game.flyers.some(f => f.kind === 'coin')) { S.step(0.03); t += 0.03; if (t - a > 0.3) { a = t; const h = S.hintColumn(); if (h >= 0) S.tapColumn(h); } }
    const earned = S.game.coinsLevel, have = S.coins;
    S.newGame(1, true);
    log.push(['restart while coins fly: earned ' + earned + ', kept ' + S.coins, S.coins === earned && have === earned]);

    // --- stuck -> rescue
    S.coins = 100; S.newGame(7, true); run(3);
    g = S.game; t = 0;
    // send only sushi nobody wants until the belt is stuck
    while (t < 600 && S.game.phase === 'play') {
      S.step(0.03); t += 0.03;
      if (S.beltUsed() < g.cap) { let done = false; for (let c = 0; c < 5 && !done; c++) { if (g.cols[c].items.length) { const m2 = S.realModel(); const tt = g.cols[c].items[0].t; if (!m2.act.some(x => x && x.type === tt)) { S.tapColumn(c); done = true; } } } if (!done) { for (let c = 0; c < 5; c++) if (g.cols[c].items.length) { S.tapColumn(c); break; } } }
    }
    log.push(['bad play gets stuck: ' + S.game.phase + ' served ' + g.served + '/' + g.total, S.game.phase === 'lose']);
    return { log, phase: S.game.phase };
  });
  await page.evaluate(() => { for (let i = 0; i < 30; i++) window.__sushiBelt.step(0.03); window.__sushiBelt.draw(); });
  // click the rescue button (logical 130..590 x, y 340+286)
  const sc = Math.min(450 / 720, 800 / 1280), ox = (450 - 720 * sc) / 2, oy = (800 - 1280 * sc) / 2;
  const P = (x, y) => [ox + x * sc, oy + y * sc];
  const coinsBefore = await page.evaluate(() => window.__sushiBelt.coins);
  await page.mouse.click(...P(360, 340 + 286 + 40));
  const out2 = await page.evaluate((coinsBefore) => {
    const S = window.__sushiBelt, log = [];
    for (let i = 0; i < 60; i++) S.step(0.03);
    const g = S.game;
    const count = g.cols.reduce((a, c) => a + c.items.length, 0) + g.slots.filter(Boolean).length + g.served;
    log.push(['rescue: phase ' + g.phase + ', coins ' + S.coins + ', belt ' + S.beltUsed() + '/' + g.cap, g.phase === 'play' && S.coins === coinsBefore - 60 && S.beltUsed() === g.cap - 6, count === g.total]);
    S.draw();
    return log;
  }, coinsBefore);
  // records + level list
  const out3 = await page.evaluate(() => {
    const S = window.__sushiBelt, log = [];
    for (const n of [1, 2, 3]) {
      S.newGame(n, true);
      const plan = S.game.plan.slice(); let t = 0;
      while (t < 2000 && S.game.phase === 'play') { S.step(0.03); t += 0.03; const g = S.game; const calm = !g.flyers.some(f => f.kind === 'belt') && !g.slots.some(it => it && it.owner >= 0); if (calm && plan.length) S.tapColumn(plan.shift()); }
    }
    log.push(['records after winning 1-3: ' + JSON.stringify(S.records) + ' max ' + S.maxLevel, S.maxLevel >= 4 && S.records[1][1] === 1 && S.records[3][0] === 3]);
    log.push(['saved: ' + localStorage.getItem('sushibelt.records') + ' level ' + localStorage.getItem('sushibelt.level') + ' max ' + localStorage.getItem('sushibelt.max'), localStorage.getItem('sushibelt.max') === String(S.maxLevel)]);
    S.maxLevel = 27; S.records[5] = [2, 0]; S.records[7] = [3, 1]; S.records[20] = [1, 0];
    S.newGame(6, false); for (let i = 0; i < 40; i++) S.step(0.03); S.draw();
    return log;
  });
  await page.mouse.click(...P(235, 330 + 500 - 94 + 25)); // Levels
  await page.evaluate(() => { for (let i = 0; i < 40; i++) window.__sushiBelt.step(0.03); window.__sushiBelt.draw(); });
  const ph = await page.evaluate(() => window.__sushiBelt.game.phase);
  await page.mouse.click(...P(360 + 70, 120 + 162 + 59 + 132)); // a level cell (row 2, col 3 = level 7)
  await page.evaluate(() => { for (let i = 0; i < 40; i++) window.__sushiBelt.step(0.03); window.__sushiBelt.draw(); });
  const ph2 = await page.evaluate(() => [window.__sushiBelt.game.phase, window.__sushiBelt.game.n]);
  for (const l of [...out.log, ...out2, ...out3]) console.log((l.slice(1).every(Boolean) ? 'PASS ' : 'FAIL ') + l[0]);
  console.log((ph === 'levels' ? 'PASS ' : 'FAIL ') + 'Levels button opens the list: ' + ph);
  console.log((ph2[0] === 'ready' && ph2[1] === 7 ? 'PASS ' : 'FAIL ') + 'tapping a level opens it: ' + ph2.join(' '));
  console.log(errors.join('\n') || 'no errors');
  await browser.close();
})();
