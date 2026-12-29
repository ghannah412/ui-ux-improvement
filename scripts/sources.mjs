// Fetches the real skills this one runs, Impeccable, Taste Skill and Humanizer, whole and unchanged, at the commits
// pinned in sources.json, into a cache outside every skills folder (so neither installs itself or its hooks).
//
//   node sources.mjs           fetch what is missing, then print where each one is
//   node sources.mjs --check   also say whether any of them has moved on since the pinned commit
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pins = JSON.parse(readFileSync(path.join(here, '..', 'sources.json'), 'utf8'));
const cache = process.env.UI_UX_SOURCES || path.join(homedir(), '.cache', 'ui-ux-sources');
const run = (cmd, args, cwd) => new Promise((ok, bad) => execFile(cmd, args, { cwd, timeout: 170000, maxBuffer: 1e7, shell: cmd === 'npm' && process.platform === 'win32' },
  (e, out, err) => (e ? bad(new Error(`${cmd} ${args[0]}: ${(err || e.message).trim().split('\n').pop()}`)) : ok(out.trim()))));

async function fetchRepo(name, pin) {
  const dir = path.join(cache, `${name}-${pin.commit.slice(0, 12)}`);
  if (existsSync(path.join(dir, pin.folder))) return path.join(dir, pin.folder);
  const part = `${dir}.part-${process.pid}`; // renamed only when complete, so a broken download is never used
  mkdirSync(part, { recursive: true });
  try {
    await run('git', ['init', '-q'], part);
    await run('git', ['sparse-checkout', 'set', '--no-cone', `/${pin.folder}/`, '/LICENSE', '/NOTICE.md'], part);
    await run('git', ['fetch', '-q', '--depth', '1', '--filter=blob:none', pin.repo, pin.commit], part);
    await run('git', ['remote', 'add', 'origin', pin.repo], part);
    await run('git', ['config', 'remote.origin.promisor', 'true'], part);
    await run('git', ['-c', 'core.longpaths=true', 'checkout', '-q', 'FETCH_HEAD'], part);
    renameSync(part, dir);
  } catch (e) { rmSync(part, { recursive: true, force: true }); throw e; }
  return path.join(dir, pin.folder);
}
async function fetchChecker(version) {
  const dir = path.join(cache, `checker-${version}`);
  if (!existsSync(path.join(dir, 'node_modules', 'impeccable', 'package.json'))) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'package.json'), '{"private":true}');
    await run('npm', ['i', '--ignore-scripts', '--no-audit', '--no-fund', `impeccable@${version}`], dir);
  }
  return dir;
}

export async function sources() {
  const [impeccable, taste, humanizer, checker] = await Promise.all([fetchRepo('impeccable', pins.impeccable), fetchRepo('taste', pins.taste), fetchRepo('humanizer', pins.humanizer), fetchChecker(pins.impeccable.npm)]);
  return { impeccable, taste: path.join(taste, 'taste-skill'), tasteCopy: path.join(taste, 'taste-copywriting'), humanizer, checker, pins };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [got, heads] = await Promise.all([sources(), process.argv.includes('--check')
    ? Promise.all(['impeccable', 'taste', 'humanizer'].map(async (n) => [n, await run('git', ['ls-remote', pins[n].repo, 'HEAD']).then((s) => s.split(/\s/)[0], (e) => 'could not ask: ' + e.message)])) : []]);
  const slash = (p) => p.replaceAll('\\', '/');
  console.log(`IMPECCABLE ${slash(got.impeccable)}\nTASTE      ${slash(got.taste)}\nTASTE COPY ${slash(got.tasteCopy)}\nHUMANIZER  ${slash(got.humanizer)}\nCHECKER    ${slash(got.checker)}`);
  for (const [n, head] of heads) console.log(head === pins[n].commit ? `${n}: pinned commit is the newest` : `${n}: pinned ${pins[n].commit.slice(0, 8)} (${pins[n].date}), newest ${head.slice(0, 60)}. See "Moving to a newer version" in references/sources.md`);
}
