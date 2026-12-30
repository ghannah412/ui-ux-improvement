# Writing the /goal

`/goal <condition>` keeps Claude working, turn after turn, until a small model agrees the condition is met. The person types it; Claude can only write it out ready to paste.

How it works, from the Claude Code documentation:

- The judge reads only the conversation. It opens no files and runs nothing. So the condition must name things Claude will show: scores, pictures described, checker output, test results.
- One goal at a time, up to 4,000 characters. A new one replaces the old. `/goal clear` stops it.
- It does not change permissions. For unattended work the session needs auto mode.
- The judge can also end it as impossible, and it stops if Claude keeps answering without doing anything.

## What makes a good one

1. **One screen and one task.** "The new-run form, from opening it to a started run", not "the app".
2. **A measured end state.** A score, a count, a named result. "Looks professional" lets the first attempt pass. The end state here is one full round: the agreed fixes proven, a new reader's grade, and the question put to the person.
3. **Evidence that must appear in the conversation,** listed one by one.
4. **A gap that must close.** Record the starting score first, then require a rise and no P0 or P1 left.
5. **What must not change.** Calculated values, behavior, settled decisions, other files.
6. **A guard against gaming it.** Findings may not be reclassified to pass, tests may not be weakened, and the eye pass comes before the checker.
7. **One round, then the person.** A goal keeps Claude working, so it must end at the check with the person ("After each review round" in SKILL.md), never at a score. Another round is a new goal. Keep a turn limit as well; reaching it is reported as "stopped at the limit".
8. **What to do when a decision belongs to the person:** build the default, list it, carry on.
9. **Which parts ran, and on which look.** A clean checker result does not count as Impeccable, and nothing older than the last visual change counts.

## Improve an existing screen

```
/goal Use the ui-ux-improvement skill on [SCREEN] in [TOOL], for this task: [TASK, from first click to result].
The brief, so do not ask again: [WHO USES IT; WHAT GOES WRONG NOW; WHAT SUCCESS LOOKS LIKE; HOW FAR TO GO; WHAT MUST STAY; WHAT IS ASSUMED].

Done means ALL of these are shown in this conversation:
1. A "before" scorecard made BEFORE any edit: pictures at [SIZES], score, mental load, numbered findings P0 to P3.
2. An "after" grade, once, from a new reader (new subagent or another model) given references/grader-brief.md and no earlier score or notes, with what holds down each question below 4. Every P0 and P1 of the "before" review fixed.
3. That reader's Impeccable critique (references/critique.md): "made for this" or "could be anyone's", and the opening check for this kind of screen, every line passing at each size it ships in, each quoting the screen.
4. The Taste pass (references/taste-pass.md) line by line: holds, fixed, or n/a. Then the Humanizer pass (references/sources.md): each wording change, before and after.
5. The table of what ran: instruments (scripts/instruments.mjs on every page), Impeccable critique, Taste and Humanizer passes from their original files (scripts/sources.mjs), independent grade; each with the time, all later than the last visual change. A clean checker is not "passed Impeccable".
6. Every finding of both reviews listed as fixed, or left with a reason. None dropped, merged or lowered to pass.
7. scripts/look.mjs with --checker at each size and theme (scripts/measure.js for an app it cannot open), compared with the first run: no control lost or changed, no sideways scroll, no cut-off value, each result fixed or explained.
8. What was seen for: keyboard only, the first tap on every pre-set control, Back, a reload, the empty state, a failure, the longest name.
9. The tool's own tests passing, with the command and its last lines.
10. scripts/loop.mjs closing this run with at least one lesson built into the skill, or why there was none.

Must not change: calculated values, solver or data code, what any control does, settled decisions in house/, or files outside this screen.
If a check cannot run, say so; it does not count as passed.
Ask only about money, permanent deletes, my brand, or a fact only I have, and carry on with the rest meanwhile. For everything else build the safest default and list it so I can reverse it.
One round only. End by asking me in a pop-up, with both scores, what got better, what is left and what another round would cost: stop here, one more round, or just fix named findings. Do not start another round. Stop after 25 turns if not done and say "stopped at the limit".
```

## Design a new screen or redesign one

One goal, from the brief to the finished screen. The four designs are shown on the way, so the person can still pick another; the work does not wait for that.

```
/goal Use the ui-ux-improvement skill to [DESIGN / REDESIGN] [SCREEN OR FEATURE], from references/directions.md through to the finished screen.
The brief, so do not ask again: [WHO USES IT AND FOR WHAT; WHAT SUCCESS LOOKS LIKE; WHAT MUST STAY; WHAT WOULD MAKE IT WRONG; WHAT IS ASSUMED].

First show: the five-line brief; three existing tools studied, with the one idea taken from each; four designs, A to D, that differ in what leads and how the screen divides, each with real labels, invented data marked, and a picture at [SIZES]; each scored with its main weakness; exactly one chosen, why it does the task best, one line on why not each other, and how its weakness will be handled. Then build it without waiting for me.

Done means these are also shown in this conversation:
1. Every part of the brief found on the built screen, with the picture.
2. A grade, once, from a new reader (new subagent or another model) given references/grader-brief.md and no earlier score or notes, with what holds down each question below 4.
3. That reader's Impeccable critique: "made for this" or "could be anyone's", and the opening check for this kind of screen, every line passing at each size it ships in, each quoting the screen.
4. The Taste pass (references/taste-pass.md) line by line: holds, fixed, or n/a. Then the Humanizer pass (references/sources.md): each wording change, before and after.
5. The table of what ran: instruments, Impeccable critique, Taste and Humanizer passes from their original files, independent grade, each later than the last visual change.
6. For a redesign, scripts/look.mjs compared with the old screen: every control kept, or listed as removed with the reason.
7. What was seen for: keyboard only, the first tap on every pre-set control, Back, a reload, the empty state, a failure.
8. The tool's own tests passing, with the command and its last lines.
9. scripts/loop.mjs closing this run with at least one lesson built into the skill, or why there was none.

Must not change: calculated values, settled decisions in house/, or files outside this screen. Ask only about money, permanent deletes, my brand, or a fact only I have; build the safest default for the rest and list it so I can reverse it. If a check cannot run, say so; it does not count as passed.
One round only. End by asking me in a pop-up, with the score, what is left and what another round would cost: stop here, one more round, or just fix named findings. Do not start another round. Stop after 35 turns if not done and say "stopped at the limit".
```

If the person asked to choose the design themselves, end the first part with "Do not write product code. Stop here for my choice." and drop the rest.

## Review only

```
/goal Review [SCREEN] with the ui-ux-improvement skill. The brief, so do not ask again: [WHO USES IT; THEIR TASK; WHAT PROMPTED THIS REVIEW; WHAT IS ASSUMED]. Done means this conversation shows: the pictures at [SIZES]; the Impeccable critique and the score from a separate reader given references/grader-brief.md, with a reason for each question, the mental load count and the three walks; the opening check for this kind of screen; the Taste pass line by line; the Humanizer findings; the instruments' output; the table of what ran and when; every finding with severity and fix; what was not checked; and scripts/loop.mjs closing this run. A clean checker result is not "passed Impeccable". Change no files. Stop after 12 turns.
```

## Before handing one over

A goal runs its round without stopping for answers, so a wrong brief costs the whole round. Fill in every bracket from the screen, the records and what the person said, and mark what is assumed, so they can correct it before they paste it. Ask first only what is truly theirs ("Understand before you start" in SKILL.md). Read each "done" item and ask how someone could satisfy it without improving the screen; close that gap. Check that no item asks for proof the judge cannot see. Keep it under 4,000 characters once filled in. If the work needs an approved checklist and an independent grader, use that kind of tool instead of a goal.
