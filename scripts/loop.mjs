// The loop that makes a skill better each time it runs. Works for any skill, not only this one.
// Records stay on this computer, one file per skill, in ~/.claude/skill-loop/ (or SKILL_LOOP_DIR).
//
//   node loop.mjs start  --skill <name> [--on "<what it runs on>"]     what earlier runs taught, and a run id
//   node loop.mjs lesson --skill <name> --what "<what went wrong or was missed>" --fix "<what changed so it cannot recur>"
//                        --file <changed file> --has "<words now in it>"   checked: the file must really hold them
//                        (add --run <id> when two sessions have a run open)
//                        or --note "<why the skill's own files cannot be changed>"  shown at every later start instead
//   node loop.mjs built  --skill <name> --id <lesson> --file <changed file> --has "<words now in it>"   a noted lesson is now in the skill
//   node loop.mjs again  --skill <name> --id <lesson>                  the same thing happened although it was fixed
//   node loop.mjs end    --skill <name> --run <id> --result "<one line>" [--first 24 --last 36 --of 40 --rounds 4]
//                        refused until the run has a lesson, or --nothing "<what was checked, and why nothing is to learn>"
//   node loop.mjs show   --skill <name>                                everything
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url).replaceAll('\\', '/');
const dir = process.env.SKILL_LOOP_DIR || path.join(homedir(), '.claude', 'skill-loop');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf('--' + n); return i < 0 ? undefined : args[i + 1]; };
const fail = (m) => { console.error(m); process.exit(1); };
const fileOf = (s) => path.join(dir, s.replace(/[^\w.-]+/g, '_') + '.jsonl');
const read = (s) => (existsSync(fileOf(s)) ? readFileSync(fileOf(s), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const add = (s, row) => { mkdirSync(dir, { recursive: true }); appendFileSync(fileOf(s), JSON.stringify({ at: new Date().toISOString(), ...row }) + '\n', 'utf8'); };
const nextId = (rows, kind, letter) => letter + (rows.filter((r) => r.kind === kind).length + 1);
const holds = (l) => !l.file || (existsSync(l.file) && readFileSync(l.file, 'utf8').includes(l.has));

function state(rows) {
  // "built": a lesson first kept as a note, by a run that did not own the skill's files, is now in them.
  const built = new Map(rows.filter((r) => r.kind === 'built').map((r) => [r.id, { file: r.file, has: r.has, note: undefined }]));
  const lessons = rows.filter((r) => r.kind === 'lesson').map((l) => ({ ...l, ...built.get(l.id), again: rows.filter((r) => r.kind === 'again' && r.id === l.id).length }));
  const ended = new Map(rows.filter((r) => r.kind === 'end').map((r) => [r.run, r]));
  return { lessons, ended, open: rows.filter((r) => r.kind === 'start' && !ended.has(r.run)) };
}
function briefing(skill, rows) {
  const { lessons, ended, open } = state(rows), out = [];
  const runs = [...ended.values()].slice(-5).map((r) => `${r.at.slice(0, 10)}: ${r.first !== undefined ? `${r.first} to ${r.last} of ${r.of}, ${r.rounds} rounds. ` : ''}${r.result}`);
  if (runs.length) out.push('Last runs:', ...runs.map((r) => '  ' + r));
  const old = open.filter((r) => Date.now() - Date.parse(r.at) > 12 * 3600e3), now = open.filter((r) => !old.includes(r));
  if (now.length) out.push(`Open now, maybe in another session: ${now.map((r) => `${r.run}${r.on ? ` (${r.on})` : ''}`).join(', ')}`);
  if (old.length) out.push(`Never closed, so what they taught may be lost: ${old.slice(-3).map((r) => `${r.run} (${r.at.slice(0, 10)}${r.on ? ', ' + r.on : ''})`).join('; ')}`);
  const lost = lessons.filter((l) => !holds(l)), back = lessons.filter((l) => l.again && holds(l)), notes = lessons.filter((l) => !l.file);
  for (const l of lost) out.push(`FIX IS GONE ${l.id}: ${l.what} -> "${l.has}" is no longer in ${l.file}. Put it back or say why not.`);
  for (const l of back) out.push(`CAME BACK ${l.id} (${l.again} more): ${l.what} -> written advice did not hold. Turn it into a script, a check or a required line.`);
  for (const l of notes) out.push(`REMEMBER ${l.id}: ${l.what} -> ${l.fix}`);
  const quiet = lessons.length - lost.length - back.length - notes.filter((l) => !l.again).length;
  if (quiet > 0) out.push(`${quiet} earlier lessons are already built into the skill.`);
  return out.length ? out.join('\n') : 'First recorded run of this skill.';
}
const closing = (skill) => `Before the final report of a job that used this skill, close the loop: compare what the skill told you to do with what the work needed (a fault an independent check found and you did not, a step that failed, was slow, was skipped or had to be worked out, a correction from the person). For each one, change the skill's own files if they are the person's own, and record it; for a skill from a plugin or a shared source, record it as a note. Commands: node "${self}" lesson|again|end --skill "${skill}" (the top of that file shows the options). Keep names and project details out of a skill that is public.`;

const skill = opt('skill') || fail('Say which skill: --skill <name>');
const rows = read(skill);
// Two sessions can run the same skill at once, so a lesson names its run unless only one is open.
function runNow() {
  const open = state(rows).open;
  if (opt('run')) return rows.some((r) => r.kind === 'start' && r.run === opt('run')) ? opt('run') : fail('No such run: ' + opt('run'));
  if (open.length > 1) fail(`${open.length} runs are open (${open.map((r) => r.run).join(', ')}). Say which: --run <id>`);
  return open[0]?.run;
}
if (args[0] === 'start') {
  const run = nextId(rows, 'start', 'R');
  add(skill, { kind: 'start', run, on: opt('on') });
  console.log(`Run ${run} of ${skill}\n${briefing(skill, rows)}\n${closing(skill)}`);
} else if (args[0] === 'lesson') {
  const l = { what: opt('what'), fix: opt('fix'), file: opt('file') && path.resolve(opt('file')), has: opt('has'), note: opt('note') };
  if (!l.what || !l.fix) fail('A lesson needs --what and --fix.');
  if (!l.note && !(l.file && l.has)) fail('Say where the fix is: --file and --has, or --note with why the skill cannot be changed.');
  if (l.file && !holds(l)) fail(`Not recorded: "${l.has}" is not in ${l.file}. Make the change first.`);
  const id = nextId(rows, 'lesson', 'L');
  add(skill, { kind: 'lesson', id, run: runNow(), ...l }); console.log('Recorded ' + id);
} else if (args[0] === 'built') {
  const b = { id: opt('id'), file: opt('file') && path.resolve(opt('file')), has: opt('has') };
  if (!rows.some((r) => r.kind === 'lesson' && r.id === b.id)) fail('No such lesson: ' + b.id);
  if (!b.file || !b.has || !holds(b)) fail('Not recorded: give --file and --has, and make the change first.');
  add(skill, { kind: 'built', ...b }); console.log('Built in ' + b.id);
} else if (args[0] === 'again') {
  if (!rows.some((r) => r.kind === 'lesson' && r.id === opt('id'))) fail('No such lesson: ' + opt('id'));
  add(skill, { kind: 'again', id: opt('id'), run: runNow() }); console.log('Recorded. Strengthen that fix now: a script or a check, not more words.');
} else if (args[0] === 'end') {
  const run = opt('run'), num = (n) => (opt(n) === undefined ? undefined : Number(opt(n)));
  if (!rows.some((r) => r.kind === 'start' && r.run === run)) fail('No such run: ' + run);
  if (state(rows).ended.has(run)) fail(run + ' is already closed.');
  if (!opt('result')) fail('Give --result, one line.');
  const learned = rows.filter((r) => ['lesson', 'again'].includes(r.kind) && r.run === run).length;
  if (!learned && !opt('nothing')) fail('Not closed: no lesson was recorded for this run. Record one, or say --nothing "<what was checked, and why nothing is to learn>".');
  add(skill, { kind: 'end', run, result: opt('result'), first: num('first'), last: num('last'), of: num('of'), rounds: num('rounds'), learned, nothing: opt('nothing') });
  console.log(`Closed ${run}: ${learned} lessons.`);
} else if (args[0] === 'show') { console.log(briefing(skill, rows)); for (const l of state(rows).lessons) console.log(`${l.id} ${l.at.slice(0, 10)}${l.again ? ` (came back ${l.again}x)` : ''}: ${l.what} -> ${l.fix} ${l.file ? `[${l.file}]` : `[note: ${l.note}]`}`); }
else fail('Use start, lesson, built, again, end or show.');
