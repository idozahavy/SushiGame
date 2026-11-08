// Run: node tests/golden-plate-check.js [fromLevel] [toLevel] [runsPerLevel]   (needs Playwright + Chromium)
// Plays the REAL game engine (index.html) with a patient player who follows the
// level's saved golden-plate plan. Checks: the game state always equals the
// solver's model, the level is won, and the golden plate is kept.
const { chromium } = require('playwright');
(async () => {
  const FROM = +process.argv[2] || 1, TO = +process.argv[3] || 30, RUNS = +process.argv[4] || 2;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 450, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto('file://' + require('path').resolve(__dirname, '../index.html'));
  await page.waitForTimeout(500);
  const results = await page.evaluate(({ FROM, TO, RUNS }) => {
    window.requestAnimationFrame = () => 0;
    const S = window.__sushiBelt, out = [];
    let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sig = m => JSON.stringify([m.cols.map(c => c.length), m.belt, m.beltN, m.act, m.remaining]);
    const calm = g => !g.flyers.some(f => f.kind === 'belt') && !g.slots.some(it => it && it.owner >= 0);
    for (let n = FROM; n <= TO; n++) {
      for (let run = 0; run < RUNS; run++) {
        S.newGame(n, true);
        const g0 = S.game, plan = g0.plan.slice(), half = Math.floor(g0.cap / 2);
        // the solver's model, stepped along with the plan
        const ms = S.startState(g0.cols.map(c => c.items.map(i => i.t)), g0.queue.map(o => ({ type: o.type, count: o.count })));
        // the 4 booking lines already hold the first 4 guests, so they are the model's first 4 orders
        ms.act = g0.lines.map(l => { const e = l[0]; return e ? { type: e.order.type, left: e.order.count } : null; });
        ms.queue = g0.queue.map(o => ({ type: o.type, count: o.count })); ms.qi = 0;
        ms.remaining = ms.act.reduce((x, e) => x + (e ? e.left : 0), 0) + ms.queue.reduce((x, o) => x + o.count, 0);
        S.consume(ms);
        const view = m => sig({ cols: m.cols.map((c, i) => ({ length: c.length - m.ptr[i] })), belt: m.belt, beltN: m.beltN, act: m.act, remaining: m.remaining });
        let mismatch = 0, firstMismatch = null;
        const pre = rnd() * 6; for (let t = 0; t < pre; t += 0.03) S.step(0.03); // different start time each run
        let simT = 0, wait = 0, idx = 0, idleSeat = 0;
        while (simT < 3000 && S.game.phase === 'play') {
          S.step(0.03); simT += 0.03;
          const g = S.game;
          const waiting = g.lines.some(l => l.some(e => !e.seated));
          if (waiting && g.seats.some(st => st.st === 'empty' && st.t > 0.5)) idleSeat += 0.03;
          if (!calm(g)) continue;
          if (wait > 0) { wait -= 0.03; continue; }
          if (idx >= plan.length) continue;
          const a = sig(S.realModel()), b = view(ms);
          if (a !== b) { mismatch++; if (!firstMismatch) firstMismatch = { idx, real: a, model: b }; }
          S.tapColumn(plan[idx]);
          S.applyMove(ms, plan[idx]); S.consume(ms);
          idx++;
          wait = rnd() * 1.5; // a person is not exact: wait a random time before the next tap
        }
        for (let t = 0; t < 30 && S.game.phase === 'play'; t += 0.03) S.step(0.03);
        const g = S.game;
        out.push({ n, run, phase: g.phase, perfect: g.perfect, peak: g.peak, half, cap: g.cap, served: g.served, total: g.total, moves: idx, planLen: plan.length, followed: g.planOk, mismatch, firstMismatch, idleSeat: +idleSeat.toFixed(2), simT: Math.round(simT) });
      }
    }
    return out;
  }, { FROM, TO, RUNS });
  const fails = results.filter(r => !(r.phase === 'win' && r.perfect && r.peak <= r.half && r.mismatch === 0 && r.idleSeat === 0));
  for (const r of fails) console.log('FAIL', JSON.stringify(r));
  console.log(`levels ${FROM}-${TO}, ${RUNS} runs each: ${results.length - fails.length}/${results.length} won with the golden plate`);
  console.log('seconds a seat stayed empty while a guest was waiting (all runs):', results.reduce((a, r) => a + r.idleSeat, 0));
  console.log('peak/half:', results.filter((r, i) => i % RUNS === 0).map(r => `L${r.n}:${r.peak}/${r.half}`).join(' '));
  console.log(errors.join('\n') || 'no errors');
  await browser.close();
})();
