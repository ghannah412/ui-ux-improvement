// Runs every instrument of Impeccable and Taste on every page and size at once, and says which ran:
// Impeccable's checker and its alignment measures, Taste Skill's page check and copy check, and look.mjs.
//
//   node instruments.mjs <site folder or http address> --out <new folder>
//     --pages a,b       Without it: the pages of the --compare run, or every .html file at the top of the folder
//     --kind site       Taste's page kind: product, software, portfolio, place, site, dashboard
//     --sizes ..        window sizes. Without it: 1920x1080,1080x1920,390x844,360x640
//     --themes ..       passed to look.mjs. Without it: light,dark. A page with one look needs only one
//     --only a,b        some of: checker, align, optical, taste, copy, look. The report then says the rest did not run
//     --literal a,b     words that are the real material or trade here (tapestry, bespoke): counted as allowed, not as findings
//     --jobs 6          how many at once. Without it: three quarters of the cores, 12 at most
//     --compare <dir>   an earlier --out folder: uses its pages, sizes and themes, and says which findings are gone, new, or not measured again
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { sources } from './sources.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const target = args[0], outArg = opt('out');
if (!target || target.startsWith('--') || !outArg) { console.error('Use: node instruments.mjs <site folder or http address> --out <new folder>'); process.exit(1); }
const old = opt('compare'), before = old && JSON.parse(readFileSync(path.join(old, 'instruments.json'), 'utf8'));
const everyPage = () => (/^https?:/.test(target) ? ['index.html'] : readdirSync(target).filter((f) => /\.html?$/.test(f)).sort((a, b) => (b === 'index.html') - (a === 'index.html')));
const out = path.resolve(outArg), pages = opt('pages')?.split(',') || before?.pages || everyPage(), sizes = opt('sizes')?.split(',') || before?.sizes || ['1920x1080', '1080x1920', '390x844', '360x640'], themes = opt('themes') || before?.themes || 'light,dark';
const parts = ['checker', 'align', 'optical', 'taste', 'copy', 'look'], only = opt('only', parts.join(',')).split(',');
const atOnce = Number(opt('jobs', Math.max(2, Math.min(12, Math.floor(availableParallelism() * 0.75)))));
if (existsSync(path.join(out, 'instruments.json'))) { console.error('That folder already holds a run. Give a new --out folder: ' + out); process.exit(1); }
mkdirSync(out, { recursive: true });
const src = await sources();

let base = target.replace(/\/?$/, '/'), server;
if (!/^https?:/.test(target)) ({ server, base } = await serve(target));

const meta = JSON.parse(readFileSync(path.join(src.checker, 'node_modules/impeccable/package.json'), 'utf8'));
const imp = path.join(src.checker, 'node_modules/impeccable', typeof meta.bin === 'string' ? meta.bin : Object.values(meta.bin)[0]);
const env = { ...process.env, DO_NOT_TRACK: '1', IMPECCABLE_NO_UPDATE_CHECK: '1', IMPECCABLE_OFFLINE: '1' };
const isPhone = (s) => Number(s.split('x')[0]) < 768, name = (p) => p.replace(/\.html?$/, '').replace(/[^\w-]+/g, '-') || 'home';
const json = (t) => { try { return JSON.parse(t); } catch { return null; } };
const list = (j) => (Array.isArray(j) ? j : j?.findings);
const jobs = [], checks = []; // checks: one row per view the checker read
for (const page of pages) {
  const url = base + page, n = name(page);
  for (const inst of ['align', 'optical']) for (const size of ['1440x900', sizes.find(isPhone)].filter(Boolean)) jobs.push({ part: inst, page, size, cmd: [imp, 'measure', inst, url, '--viewport', size, '--json'],
    read: (o) => list(json(o))?.map((f) => ({ id: f.check || f.id || inst, where: f.selector || f.a?.selector || '', what: JSON.stringify(f).slice(0, 220) })) });
  // Taste's large-type check lost a real finding when twelve jobs ran beside it, so it takes three places.
  jobs.push({ part: 'taste', page, size: '1440 to 320', weight: 3, cwd: out, cmd: [path.join(src.taste, 'scripts/look.mjs'), url, '--kind', opt('kind', 'site'), '--full', '--name', n],
    read: (o) => (/Looked at/.test(o) ? o.split('\n').filter((l) => /^(REVIEW|FAIL|WARN|BROKEN|FIX)/.test(l)).map((l) => ({ id: l.split(' ').slice(0, 2).join(' '), where: '', what: l })) : null) });
  // The checker reads the page inside look.mjs's own browsers: the same findings as a browser of its own per size, far sooner.
  jobs.push({ part: 'look', page, size: 'all', weight: Math.min(3, sizes.length), cmd: [path.join(here, 'look.mjs'), url, ...(only.includes('checker') ? ['--checker', src.checker] : []), '--out', path.join(out, 'look', n), '--sizes', sizes.join(','), '--themes', themes, '--open'],
    read: (o, code) => { if (code) return null; const r = JSON.parse(readFileSync(path.join(out, 'look', n, 'report.json'), 'utf8')), f = [];
      for (const v of r.views.filter((x) => x.checker)) checks.push({ part: 'checker', page, size: `${v.size} ${v.theme}${v.step === 'as opened' ? '' : ' ' + v.step}`, ran: v.checker.ran, why: v.checker.why,
        findings: (v.checker.findings || []).map((x) => ({ id: x.antipattern + (x.advisory ? ' (advisory)' : ''), where: x.selector || '', what: String(x.snippet || '').slice(0, 160) })) });
      for (const v of r.views) for (const k of ['cutText', 'textPastItsBox', 'smallText', 'controlsOffScreen', 'controlsOverlapping']) if (v.measure[k].total) f.push({ id: k, where: `${v.size} ${v.step}`, what: `${v.measure[k].total}: ${v.measure[k].first.slice(0, 2).map((x) => `${x.where} "${x.text}"`).join('; ')}` });
      for (const v of r.views) if (v.measure.sidewaysScrollPx > 0) f.push({ id: 'sidewaysScroll', where: v.size, what: v.measure.sidewaysScrollPx + ' px' });
      for (const e of r.errors) f.push({ id: 'pageError', where: '', what: e });
      for (const k of r.keyboard.filter((x) => (!x.ring && !x.drawn) || !x.seen)) f.push({ id: k.seen ? 'noFocusMark' : 'focusOutOfSight', where: '', what: k.what });
      return f; } });
}
// The copy check reads files, so pages at an address are saved first.
const literal = (opt('literal') || '').toLowerCase().split(',').filter(Boolean), allowed = {};
let files = pages.map((p) => path.join(path.resolve(target), p));
if (!server && only.includes('copy')) {
  mkdirSync(path.join(out, 'pages'), { recursive: true });
  files = await Promise.all(pages.map(async (p) => { const f = path.join(out, 'pages', name(p) + '.html'); writeFileSync(f, await (await fetch(base + p)).text(), 'utf8'); return f; }));
}
const plain = (h) => { const w = String(h.match || '').toLowerCase(); if (!literal.includes(w)) return true; allowed[w] = (allowed[w] || 0) + 1; return false; };
jobs.push({ part: 'copy', page: 'all', size: '-', cmd: [path.join(src.taste, 'scripts/copy-lint.mjs'), ...files, '--json'],
  read: (o) => json(o)?.files?.flatMap((f, n) => (f.findings || []).map((x) => ({ x, hits: (x.hits || []).filter(plain) })).filter(({ x, hits }) => hits.length || !x.hits?.length).map(({ x, hits }) => ({ id: `${x.sev} ${x.id}`, where: pages[n],
    what: (hits.length < (x.hits?.length || 0) ? hits.map((h) => `"${h.match}" in: ${h.sentence}`) : x.examples || x.hits || []).slice(0, 3).map((h) => h.text || h.sentence || h).join(' | ').slice(0, 220) }))) });
const mine = jobs.filter((j) => only.includes(j.part) || (j.part === 'look' && only.includes('checker')));

function go(j) {
  const t = Date.now();
  return new Promise((ok) => {
    const c = spawn(process.execPath, j.cmd, { cwd: j.cwd || out, env, windowsHide: true });
    let o = '', e = '';
    c.stdout.setEncoding('utf8').on('data', (d) => { o += d; }); c.stderr.setEncoding('utf8').on('data', (d) => { e += d; });
    const kill = setTimeout(() => { e = 'took over 100 s'; c.kill(); }, 100000);
    c.on('close', (code) => {
      clearTimeout(kill);
      let found = null; try { found = j.read(o, code); } catch (x) { e = x.message; }
      Object.assign(j, { seconds: Math.round((Date.now() - t) / 100) / 10, ran: !!found, findings: found || [], why: found ? undefined : (e || o || 'exit ' + code).trim().split('\n').pop().slice(0, 200) });
      ok();
    });
  });
}
const began = Date.now(), queue = [...mine].sort((a, z) => (z.weight || 1) - (a.weight || 1));
await new Promise((done) => { // a job that opens several browsers takes several places
  let busy = 0;
  const next = () => {
    for (let i = 0; i < queue.length; i++) { const w = queue[i].weight || 1; if (busy && busy + w > atOnce) continue; const [j] = queue.splice(i--, 1); busy += w; go(j).then(() => { busy -= w; next(); }); }
    if (!busy && !queue.length) done();
  };
  next();
});
for (const j of mine.filter((x) => !x.ran)) { const first = j.why; await go(j); j.retried = first; } // alone: a crowded computer can make a browser fail
server?.close();
mine.push(...checks);

// Taste's kit asks for its own planning files. Nothing on a page can fix that, so it is counted apart, never dropped.
const kitOnly = (f) => /copy-notes|brief-ask/.test(f.id);
const said = new Map();
for (const j of mine) for (const f of j.findings) { const k = `${j.part} | ${f.id} | ${j.page === 'all' ? f.where : j.page} | ${j.part === 'look' ? '' : f.where} | ${f.what}`; said.set(k, [...(said.get(k) || []), j.size]); }
const findings = [...said].filter(([k]) => !kitOnly({ id: k })).map(([k, s]) => ({ key: k, sizes: [...new Set(s)] })), apart = said.size - findings.length;
const result = { taken: new Date().toISOString(), target, pages, sizes, themes, commits: { impeccable: src.pins.impeccable.commit, taste: src.pins.taste.commit, checker: meta.version }, seconds: Math.round((Date.now() - began) / 1000),
  jobs: mine.map(({ part, page, size, ran, seconds, why, retried, findings: f }) => ({ part, page, size, ran, seconds, why, retried, found: f.length })), findings, kitOnly: apart };
writeFileSync(path.join(out, 'instruments.json'), JSON.stringify(result, null, 1), 'utf8');

console.log(`Taken ${result.taken}, ${result.seconds} s, ${mine.length} checks, ${atOnce} at once. Pictures: ${path.join(out, 'look')} and ${path.join(out, '.taste-skill', 'look')}\n`);
for (const p of parts) { const l = mine.filter((j) => j.part === p), bad = l.filter((j) => !j.ran);
  console.log(`${p.padEnd(8)} ${!l.length ? 'DID NOT RUN (not asked for)' : `ran ${l.length - bad.length} of ${l.length}`}`);
  for (const b of bad) console.log(`         DID NOT RUN: ${b.page} ${b.size}: ${b.why}`); }
console.log(`\n${findings.length} different findings. ${apart} more only ask for Taste's own planning files and are left out here.`);
for (const f of findings) console.log(`  ${f.key} [${f.sizes.join(', ')}]`);
if (Object.keys(allowed).length) console.log(`  Allowed as literal, not counted: ${Object.entries(allowed).map(([w, n]) => `${w} ${n} times`).join(', ')}`);
if (old) {
  // A finding is gone only if the same check ran again on the same page and size. Anything else was not measured, and is said to be.
  const id = (j) => `${j.part} ${j.page} ${j.size}`, again = new Set(mine.filter((j) => j.ran).map(id)), skipped = before.jobs.filter((j) => j.ran && !again.has(id(j)));
  const lost = (k) => { const [part, , page] = k.split(' | '); return skipped.some((j) => j.part === part && (j.page === page || j.page === 'all')) || (part === 'copy' && !pages.includes(page)); };
  const was = new Set(before.findings.map((f) => f.key)), now = new Set(findings.map((f) => f.key));
  // "Inter, 65% of text" and "Inter, 66% of text" are one finding whose number moved.
  const plainKey = (k) => k.replace(/\d+(\.\d+)?/g, '#'), wasPlain = new Set([...was].map(plainKey)), nowPlain = new Set([...now].map(plainKey));
  const left = [...was].filter((k) => !nowPlain.has(plainKey(k))), unmeasured = left.filter(lost), fresh = [...now].filter((k) => !wasPlain.has(plainKey(k))), moved = [...now].filter((k) => !was.has(k) && wasPlain.has(plainKey(k)));
  console.log(`\nSince ${old}: ${left.length - unmeasured.length} gone, ${fresh.length} new${unmeasured.length ? `, ${unmeasured.length} NOT MEASURED AGAIN` : ''}${moved.length ? `, ${moved.length} still there with another number` : ''}`);
  if (skipped.length) console.log(`  ${skipped.length} of its ${before.jobs.length} checks did not run this time, so this is not a full comparison: ${[...new Set(skipped.map(id))].slice(0, 8).join('; ')}${skipped.length > 8 ? '; ...' : ''}`);
  for (const k of fresh) console.log('  NEW ' + k);
  for (const k of moved.filter((m) => !m.includes('overused-font'))) console.log('  STILL ' + k); }
process.exit(mine.some((j) => !j.ran) ? 1 : 0);
