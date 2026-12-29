// One command to look at a screen: pictures at every size and theme, measurements, keyboard path,
// the list of controls, page errors, and (when installed) the Impeccable checker.
// Needs Node 22 or later and Chrome or Edge. No packages. Opens its own browser with an empty
// profile, changes nothing in the page's files, sends nothing anywhere, and closes the browser after.
//
//   node look.mjs <file or http address> --out <folder> [options]
//   node look.mjs --attach <port> [--target <part of the window title>] --out <folder> [options]
//     --attach looks at a desktop window (Electron, WebView2) started with --remote-debugging-port=<port>,
//     in the state it is in now. It does not reload or close it, and gives back its size and scroll position.
//     --sizes 1920x1080,390x844     window sizes. Without it: 1920x1080, 1080x1920 and two phones, 390x844 and
//                                   360x640; for --attach the two desktop sizes. Under 768 wide is a phone, with touch.
//     --themes light,dark           color themes to ask the page for
//     --open                        also open every fold (details element) and check again
//     --do "<javascript>"           run this in the page first, to reach a state (a filter, an error)
//     --floor 13                    smallest text size allowed, in px
//     --tabs 40                     how many Tab presses to follow
//     --screens 3                   on a long page, how many screens down to picture
//     --compare <folder>            compare the controls with an earlier --out folder
//     --checker <folder>            folder where the impeccable package is installed
import { spawn, execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf('--' + name); return i < 0 ? fallback : args[i + 1]; };
const attach = opt('attach');
const target = attach ? 'window on port ' + attach : args[0];
const out = opt('out');
if (!target || target.startsWith('--') || !out) {
  console.error('Use: node look.mjs <file or http address> --out <folder> [--sizes ..] [--themes ..] [--open] [--do ".."] [--compare <folder>] [--checker <folder>]');
  process.exit(1);
}
const url = attach ? target : /^(https?|file):/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
if (url.startsWith('file:') && !existsSync(fileURLToPath(url))) { console.error('No such file: ' + target); process.exit(1); }
const sizes = opt('sizes', attach ? '1920x1080,1080x1920' : '1920x1080,1080x1920,390x844,360x640').split(',').map((s) => s.split('x').map(Number));
if (sizes.some(([w, h]) => !(w > 0 && h > 0))) { console.error('--sizes must look like 1920x1080,1080x1920'); process.exit(1); }
const themes = opt('themes', attach ? 'as-shown' : 'light,dark').split(',');
const steps = args.includes('--open') ? ['as opened', 'all folds open'] : ['as opened'];
const maxTabs = Number(opt('tabs', 40));
const checkerDir = opt('checker') && path.resolve(opt('checker'));
mkdirSync(out, { recursive: true });

const env = process.env;
const browser = [env.CHROME_PATH,
  ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => [d + '/Google/Chrome/Application/chrome.exe', d + '/Microsoft/Edge/Application/msedge.exe']),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p));
if (!browser && !attach) { console.error('Chrome or Edge was not found. Set CHROME_PATH to its program file.'); process.exit(1); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function start() {
  const profile = mkdtempSync(path.join(tmpdir(), 'look-'));
  const child = spawn(browser, ['--headless=new', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1', '--user-data-dir=' + profile,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-sync', 'about:blank'], { stdio: 'ignore' });
  return { profile, child };
}

// Chrome's helpers hold the profile for up to 15 seconds after it closes (Windows), so a small process of its own keeps trying
// for a minute and this script need not wait. Removing it here failed two times in three and filled the disk.
function clearLater(profile) {
  const code = `const { rmSync } = require('fs'); let n = 0; const go = () => { try { rmSync(process.argv[1], { recursive: true, force: true }); } catch { if (++n < 60) setTimeout(go, 1000); } }; go();`;
  spawn(process.execPath, ['-e', code, profile], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}

async function portOf(profile) {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await wait(100);
  if (!existsSync(portFile)) throw new Error('the browser did not start');
  await wait(100);
  return readFileSync(portFile, 'utf8').split('\n')[0].trim();
}
async function connect(port, title = '') {
  let list; // a busy computer can take a few seconds to answer
  for (let i = 0; !list; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); }
    catch { if (i >= (attach ? 5 : 40)) throw new Error('nothing answered on port ' + port); await wait(250); }
  }
  const page = list.find((t) => t.type === 'page' && t.title.toLowerCase().includes(title.toLowerCase()));
  if (!page) throw new Error('no window with that title on port ' + port);
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = () => bad(new Error('could not reach the browser')); });
  let id = 0; const open = new Map(); const errors = []; const waiting = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const p = open.get(d.id); open.delete(d.id); d.error ? p.bad(new Error(d.error.message)) : p.ok(d.result); return; }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || ''));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
    for (const w of [...waiting]) if (w.method === d.method) { waiting.splice(waiting.indexOf(w), 1); w.ok(); }
  };
  const send = (method, params = {}) => new Promise((ok, bad) => { open.set(++id, { ok, bad }); ws.send(JSON.stringify({ id, method, params })); });
  const event = (method, ms) => Promise.race([new Promise((ok) => waiting.push({ method, ok })), wait(ms)]);
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  return { port, send, event, run, errors, close: () => ws.close() };
}

// Every control with what it holds. Moving a control must not change this list.
// A picture is blank until it is decoded, and a blank one in a screenshot reads as a fault of the screen.
const DECODED = "Promise.race([new Promise((r) => setTimeout(r, 2500)), Promise.all([...document.images].filter((i) => { const b = i.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; }).map((i) => i.decode().catch(() => {})))]).then(() => 1)";
const CONTROLS = `[...document.querySelectorAll('input,select,textarea,button,a[href],[role=button],[role=tab],[role=menuitem]')].map((e) => {
  const words = (e.labels && e.labels[0] ? e.labels[0].innerText || e.labels[0].textContent : '') || e.getAttribute('aria-label') || e.textContent || e.title || '';
  const label = words.trim().replace(/\\s+/g, ' ').slice(0, 60);
  const field = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName);
  return { key: (e.name || (field ? '' : e.id) || label || '?') + ' [' + e.tagName.toLowerCase() + (e.type && field ? ':' + e.type : '') + (e.type === 'radio' || e.type === 'checkbox' ? '=' + e.value : '') + ']',
    value: field ? (e.type === 'radio' || e.type === 'checkbox' ? String(e.checked) : e.value) : '', disabled: !!e.disabled,
    options: e.tagName === 'SELECT' ? e.options.length : undefined,
    labeled: !field || e.type === 'hidden' || !!label || !!e.getAttribute('aria-labelledby') || !!e.closest('[role=group][aria-labelledby],fieldset') };
})`;

// An app window often scrolls inside a panel, so the page itself looks one screen long.
const INNER = `Math.max(1, ...[...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 4 && e.clientWidth > innerWidth * 0.4 && e.clientHeight > innerHeight * 0.4 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => Math.round(e.scrollHeight / e.clientHeight * 10) / 10))`;

// The panel or page that scrolls, and putting everything back where it was.
const MAIN = `(([...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 4 && e.clientWidth > innerWidth * 0.4 && e.clientHeight > innerHeight * 0.4 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, z) => z.clientWidth * z.clientHeight - a.clientWidth * a.clientHeight)[0]) || document.scrollingElement)`;
const KEEP = `window.__lookWas = [...document.querySelectorAll('*')].filter((e) => e.scrollTop || e.scrollLeft).map((e) => [e, e.scrollTop, e.scrollLeft]); 1`;
const BACK = `document.querySelectorAll('*').forEach((e) => { if (e.scrollTop || e.scrollLeft) { e.scrollTop = 0; e.scrollLeft = 0; } }); (window.__lookWas || []).forEach(([e, t, l]) => { e.scrollTop = t; e.scrollLeft = l; }); delete window.__lookWas; 1`;

// Every wording the page holds, for the Taste and Humanizer passes: capitals set by a style are left as they were typed,
// and words not drawn at this size are kept, because a line that vanishes on a phone is a finding.
const WORDS = `(() => { const lines = new Map(), add = (kind, text, shown) => { text = (text || '').replace(/\\s+/g, ' ').trim(); if (text) { const k = kind + text; lines.set(k, { kind, text, shown: shown || !!lines.get(k)?.shown }); } };
  add('page title', document.title, true);
  for (const m of document.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"],meta[property="og:image:alt"]')) add(m.getAttribute('name') || m.getAttribute('property'), m.content, true);
  const blocks = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { let e = n.parentElement; if (!e || e.closest('script,style,noscript,template')) continue;
    while (e !== document.body && getComputedStyle(e).display === 'inline') e = e.parentElement;
    blocks.set(e, (blocks.get(e) || '') + n.data); }
  for (const [e, text] of blocks) add('', text, e.checkVisibility({ visibilityProperty: true }));
  for (const e of document.querySelectorAll('[aria-label],[title],[placeholder],img[alt]')) for (const a of ['aria-label', 'title', 'placeholder', 'alt']) add(a, e.getAttribute(a), e.checkVisibility());
  return [...lines.values()]; })()`;

const FOCUS = `(() => { const e = document.activeElement; if (!e || e === document.body) return null;
  const c = getComputedStyle(e), r = e.getBoundingClientRect();
  const ring = (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== 'none';
  const drawn = e instanceof SVGElement;
  return { drawn, what: e.tagName.toLowerCase() + ' ' + ((e.labels && e.labels[0] && e.labels[0].textContent) || e.getAttribute('aria-label') || e.textContent.trim() || (e.querySelector('img[alt]') || {}).alt || e.name || e.id || '').trim().replace(/\\s+/g, ' ').slice(0, 40),
    ring, seen: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight, x: Math.round(r.left), y: Math.round(r.top + scrollY) }; })()`;

function runChecker(port, title) {
  const bin = path.join(checkerDir, 'node_modules', 'impeccable', 'package.json');
  if (!existsSync(bin)) return Promise.resolve({ ran: false, why: 'impeccable is not installed in ' + checkerDir });
  const meta = JSON.parse(readFileSync(bin, 'utf8'));
  const file = path.join(path.dirname(bin), typeof meta.bin === 'string' ? meta.bin : Object.values(meta.bin)[0]);
  const a = [file, 'detect', '--cdp', String(port), '--json', '--no-config'];
  if (title) a.push('--target', title);
  return new Promise((ok) => execFile(process.execPath, a, { cwd: checkerDir, timeout: 150000, maxBuffer: 5e7,
    env: { ...env, DO_NOT_TRACK: '1', IMPECCABLE_NO_UPDATE_CHECK: '1', IMPECCABLE_OFFLINE: '1' } }, (err, stdout, stderr) => {
    try { const j = JSON.parse(stdout); ok({ ran: true, findings: Array.isArray(j) ? j : j.findings || [] }); }
    catch { ok({ ran: false, why: err?.killed ? 'it took longer than 150 seconds and was stopped' : (stderr || String(err)).trim().split('\n')[0] }); }
  }));
}

const measure = readFileSync(path.join(here, 'measure.js'), 'utf8');
const report = { page: url, taken: new Date().toISOString(), views: [], controls: [], keyboard: [], errors: [] };

// One browser per window size, side by side. The first also follows the keyboard and lists the controls.
async function visit(mine, at) {
  const { profile, child } = attach ? {} : start();
  let b, n = at * themes.length * steps.length;
  const views = [];
  try {
    b = attach ? await connect(attach, opt('target', '')) : await connect(await portOf(profile));
    await b.send('Page.enable'); await b.send('Runtime.enable'); await b.send('Log.enable');
    await b.send('Emulation.setFocusEmulationEnabled', { enabled: true }); // so leaving a field counts, as it does for a person
    if (attach && opt('do')) { await b.run(opt('do')); await wait(800); }
    if (attach) await b.run(KEEP);
    for (const [w, h] of mine) for (const theme of themes) {
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
      await b.send('Emulation.setTouchEmulationEnabled', { enabled: w < 768 && !attach });
      if (theme !== 'as-shown') await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
      if (attach) { await wait(900); await b.run(`${MAIN}.scrollTop = 0; 1`); await wait(200); }
      else {
      const loaded = b.event('Page.loadEventFired', 15000);
      const nav = await b.send('Page.navigate', { url });
      if (nav.errorText) throw new Error('the page did not open: ' + nav.errorText);
      await loaded; await b.run('document.fonts.ready.then(() => 1)'); await wait(400);
      const before = opt('do'); if (before) { await b.run(before); await wait(400); }
      }
      if (at === 0 && !report.controls.length) report.controls = await b.run(CONTROLS);
      const folds = await b.run("document.querySelectorAll('details').length");
      for (const step of steps) {
        if (step !== 'as opened' && !folds) { report.noFolds = true; continue; } // it would be the same view twice
        if (step !== 'as opened') { await b.run(`document.querySelectorAll('details').forEach((d) => { d.open = true; }); 1`); await wait(200); }
        const name = `${++n}-${w}x${h}-${theme}${step === 'as opened' ? '' : '-open'}.png`;
        await b.run(DECODED);
        const shot = await b.send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'));
        const m = await b.run(`window.__measureFloor = ${Number(opt('floor', 13))}; ${measure}`);
        m.pageHeightInScreens = Math.max(m.pageHeightInScreens, await b.run(INNER));
        const view = { picture: name, size: w + 'x' + h, theme, step, measure: m, letters: await b.run("document.body.innerText.replace(/[^\\p{L}\\p{N}]/gu, '').length"), words: await b.run(WORDS) };
        if (checkerDir) view.checker = await runChecker(b.port, await b.run('document.title'));
        const more = Math.min(Number(opt('screens', 3)), Math.ceil(m.pageHeightInScreens - 0.05));
        view.more = [];
        for (let k = 1; k < more; k++) {
          await b.run(`(() => { const e = ${MAIN}; e.scrollTop = ${k} * e.clientHeight * 0.95; })(); 1`); await wait(200); await b.run(DECODED);
          const down = name.replace('.png', `-down${k}.png`);
          writeFileSync(path.join(out, down), Buffer.from((await b.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
          view.more.push(down);
        }
        if (more > 1) await b.run(`${MAIN}.scrollTop = 0; 1`);
        views.push(view);
      }
    }
    if (at === 0) { // last, because following the keyboard scrolls the page
      const [w, h] = mine[0];
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
      await b.run('document.activeElement && document.activeElement.blur(); getSelection().collapse(document.body, 0); 1');
      for (let i = 0; i < maxTabs; i++) {
        for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        let f = await b.run(FOCUS);
        // A page that scrolls smoothly brings the control into view a moment later.
        for (let n = 0; f && !f.seen && n < 10; n++) { await wait(100); f = await b.run(FOCUS); }
        if (!f || (report.keyboard.length && f.what === report.keyboard[0].what && f.y === report.keyboard[0].y)) break;
        report.keyboard.push(f);
      }
      await b.run('document.activeElement && document.activeElement.blur(); 1');
    }
    if (attach) await b.run(BACK);
    report.errors.push(...b.errors);
    return views;
  } finally {
    if (attach) { if (b) { for (const m of ['clearDeviceMetricsOverride', 'setEmulatedMedia']) await b.send('Emulation.' + m).catch(() => {}); b.close(); } }
    else {
    if (b) { try { await Promise.race([b.send('Browser.close'), wait(2000)]); } catch { /* already closed */ } b.close(); }
    await Promise.race([new Promise((r) => (child.exitCode !== null ? r() : child.on('exit', r))), wait(4000)]);
    if (child.exitCode === null) child.kill();
    clearLater(profile);
    }
  }
}
const visits = await Promise.allSettled(attach ? [visit(sizes, 0)] : sizes.map((s, i) => visit([s], i)));
const failed = visits.find((v) => v.status === 'rejected');
if (failed) { console.error('Stopped: ' + failed.reason.message); process.exit(1); }
report.views = visits.flatMap((v) => v.value);
report.errors = [...new Set(report.errors)];

const words = new Map();
for (const v of report.views) {
  for (const w of v.words) { const k = w.kind + w.text; if (!words.has(k)) words.set(k, { ...w, on: new Set() }); if (w.shown) words.get(k).on.add(v.size); }
  delete v.words;
}
const everySize = new Set(report.views.map((v) => v.size)).size;
writeFileSync(path.join(out, 'words.txt'), [...words.values()].map((w) => `${w.kind ? `[${w.kind}] ` : ''}${w.text}${!w.on.size ? '   (never drawn)' : w.on.size < everySize ? `   (only at ${[...w.on].join(', ')})` : ''}`).join('\n') + '\n', 'utf8');
writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1), 'utf8');
console.log('Page: ' + url + '\nTaken: ' + report.taken + ' (out of date after any visual change)\nPictures, words.txt (every word on the page) and report.json: ' + path.resolve(out) + '\n');
const said = new Map();
for (const v of report.views) {
  const m = v.measure, lines = [];
  if (v.letters < 20) lines.push(`    ALMOST BLANK (${v.letters} letters). It may still be loading, so nothing below counts as a pass. Wait longer with --do "new Promise((r) => setTimeout(r, 5000))".`);
  console.log(`${v.picture}  ${m.pageHeightInScreens} screens long · sideways scroll ${m.sidewaysScrollPx} px · cut-off text ${m.cutText.total} · text past its box ${m.textPastItsBox.total} · small text ${m.smallText.total} · controls off screen ${m.controlsOffScreen.total}`);
  if (m.pageHeightInScreens > 1.05) console.log(`    pictured: ${1 + v.more.length} of ${Math.ceil(m.pageHeightInScreens)} screens (--screens to see more)`);
  for (const [k, l] of [['cut-off', m.cutText], ['past its box', m.textPastItsBox], ['small', m.smallText], ['off screen', m.controlsOffScreen], ['overlapping', m.controlsOverlapping]]) for (const x of l.first.slice(0, 3)) lines.push(`    ${k}: ${x.where} "${x.text}"`);
  if (v.checker && !v.checker.ran) lines.push('    checker DID NOT RUN: ' + v.checker.why);
  if (v.checker?.ran) {
    const c = {}; for (const f of v.checker.findings) { const k = f.antipattern + (f.advisory ? ' (advisory)' : ''); (c[k] ||= []).push(f); }
    lines.push('    checker: ' + (Object.entries(c).map(([k, l]) => `${k} ${l.length}`).join(', ') || 'nothing found'));
    for (const [k, l] of Object.entries(c)) if (!k.includes('advisory')) lines.push(`      ${k}: ${l[0].selector || ''} ${String(l[0].snippet || '').slice(0, 110)}`);
  }
  const same = said.get(lines.join());
  if (lines.length) console.log(same ? '    same findings as ' + same : lines.join('\n'));
  if (!same) said.set(lines.join(), v.picture);
}
if (report.noFolds) console.log('\nNo folds on this page, so --open had nothing to open.');
if (!checkerDir) console.log('\nThe checker was not asked for. Add --checker <folder>; see references/checker.md.');
const drawn = report.keyboard.filter((f) => f.drawn && !f.ring), noRing = report.keyboard.filter((f) => !f.ring && !f.drawn), unseen = report.keyboard.filter((f) => !f.seen), noLabel = report.controls.filter((c) => !c.labeled);
console.log(`\nKeyboard: ${report.keyboard.length} stops followed${report.keyboard.length === maxTabs ? ' (stopped at the limit)' : ''} · no visible focus mark on ${noRing.length}${drawn.length ? ` (and ${drawn.length} drawn shapes to check by eye)` : ''} · focus out of sight on ${unseen.length}`);
console.log((attach ? '  stops, from where the focus last was: ' : '  first stops: ') + report.keyboard.slice(0, 8).map((f) => f.what).join(' > '));
console.log(`Controls: ${report.controls.length} · fields with no label tied to them ${noLabel.length}`);
console.log('Page errors: ' + (report.errors.length ? report.errors.length + '\n  ' + report.errors.slice(0, 5).join('\n  ') : 'none'));

const old = opt('compare');
if (old) {
  const file = path.join(old, 'report.json');
  if (!existsSync(file)) { console.error('\nNothing to compare with: ' + file + ' is missing'); process.exit(1); }
  const text = (c) => `${c.key} value="${c.value}"${c.disabled ? ' disabled' : ''}${c.options !== undefined ? ' choices=' + c.options : ''}`;
  const tally = (l) => { const t = new Map(); for (const c of l) t.set(text(c), (t.get(text(c)) || 0) + 1); return t; };
  const was = tally(JSON.parse(readFileSync(file, 'utf8')).controls), now = tally(report.controls);
  const minus = (a, z) => [...a].flatMap(([k, c]) => Array(Math.max(0, c - (z.get(k) || 0))).fill(k));
  const gone = minus(was, now), added = minus(now, was);
  console.log(`\nControls compared with ${old}: ${gone.length} gone or changed, ${added.length} new or changed`);
  for (const k of gone.slice(0, 15)) console.log('  - ' + k);
  for (const k of added.slice(0, 15)) console.log('  + ' + k);
  if (gone.length > 15 || added.length > 15) console.log('  (first 15 of each shown)');
}
