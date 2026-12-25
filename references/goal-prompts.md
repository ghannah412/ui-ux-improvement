# Writing the /goal

`/goal <condition>` keeps Claude working, turn after turn, until a small model agrees the condition is met. The person types it; Claude can only write it out ready to paste.

How it works, from the Claude Code documentation:

- The judge reads only the conversation. It opens no files and runs nothing. So the condition must name things Claude will show: scores, pictures described, checker output, test results.
- One goal at a time, up to 4,000 characters. A new one replaces the old. `/goal clear` stops it.
- It does not change permissions. For unattended work the session needs auto mode.
- The judge can also end it as impossible, and it stops if Claude keeps answering without doing anything.

## What makes a good one

1. **One screen and one task.** "The new-run form, from opening it to a started run", not "the app".
2. **A measured end state.** A score, a count, a named result. "Looks professional" lets the first attempt pass.
3. **Evidence that must appear in the conversation,** listed one by one.
4. **A gap that must close.** Record the starting score first, then require a rise and no P0 or P1 left.
5. **What must not change.** Calculated values, behavior, settled decisions, other files.
6. **A guard against gaming it.** Findings may not be reclassified to pass, tests may not be weakened, and the eye pass comes before the checker.
7. **A limit** and what to hand over when it is reached.
8. **What to do when a decision belongs to the person:** state the default taken, or stop and ask.

## Improve an existing screen

```
/goal Use the ui-ux-improvement skill on [SCREEN] in [TOOL], for this task: [TASK, from first click to result].
Agreed with me already, so do not ask again: [WHO USES IT; WHAT GOES WRONG NOW; WHAT SUCCESS LOOKS LIKE; HOW FAR TO GO; WHAT MUST STAY].

Done means ALL of these are shown in this conversation:
1. A "before" scorecard made with references/critique.md BEFORE any edit: score out of 40, mental load count, numbered findings with P0 to P3, and the pictures it was made from at [SIZES].
2. An "after" scorecard made the same way from new pictures of the running screen, graded by a reader who has not seen Claude's own score (another model or a new subagent, told to be strict): at least 32 out of 40 and at least 6 points above "before" (or 36 or more), mental load 0 or 1, and no P0 or P1 open.
3. Every "before" finding listed again as fixed, or left with a reason. None dropped, merged or lowered in severity to pass.
4. scripts/look.mjs output (scripts/measure.js for an app it cannot open) at each size and theme, compared with the first run so no control was lost: no sideways scroll, no cut-off value, no control off screen, or a reason for each one left.
5. The Impeccable checker's output at each size, with every fold, tab and menu opened, each result fixed or explained.
6. The task walked with the keyboard only, plus an empty, a failed and a longest-name case, saying what was seen in each.
7. The controls before and after compared by name, value and state, with none lost or changed.
8. The tool's own tests passing, with the command and its last lines.

Must not change: calculated values, solver or data code, what any control does, settled decisions in house/, or files outside this screen.
If a check cannot run, say so; it does not count as passed.
If a choice belongs to me, build the safest default, list it so I can reverse it, and carry on. Leave a finding to me only when it cannot be built without a fact or a decision that only I have, and say which question it holds down.
Stop after 25 turns, or earlier if every question is 4 or two rounds in a row raise nothing, and give each round's scorecard, what is left and why.
```

## Design a new screen or redesign one

Run this as two goals, so the person can see the four designs and the choice before anything is built.

```
/goal Use references/directions.md in the ui-ux-improvement skill for [SCREEN OR FEATURE].
Agreed with me already, so do not ask again: [WHO USES IT AND FOR WHAT; WHAT SUCCESS LOOKS LIKE; WHAT MUST STAY; WHAT WOULD MAKE IT WRONG].

Done means these are shown in this conversation: the five-line brief; three existing tools studied, with the one idea taken from each; four designs, A to D, that differ in what leads and how the screen divides, each drawn with real labels and data marked as invented, with a picture of each at [SIZES]; each scored out of 40 with its main weakness and what it costs to build; and exactly one chosen, with the reason it does the task best, one line on why each of the other three was not chosen, and how its weakness will be handled.
Do not write product code. Stop after 12 turns.
```

Then use the first goal for the chosen design, or for another if the person prefers it, with these two changes: item 1 becomes "the chosen design's picture and its scorecard", and item 2 requires 32 or more plus every part of the brief found on the screen within a few seconds.

## Review only

```
/goal Review [SCREEN] with references/critique.md in the ui-ux-improvement skill. Agreed with me already, so do not ask again: [WHO USES IT; THEIR TASK; WHAT PROMPTED THIS REVIEW]. Done means this conversation shows the pictures at [SIZES], the score out of 40 with a reason for each question, the mental load count, the three walks, measure.js and checker output, every finding with severity and fix, and what was not checked. Change no files. Stop after 8 turns.
```

## Before handing one over

Ask the questions first ("Understand before you start" in SKILL.md): a goal runs without stopping for answers, so a misunderstanding costs the whole run. Then fill in every bracket from the confirmed answers and the real tool. Read each "done" item and ask how someone could satisfy it without improving the screen; close that gap. Check that no item asks for proof the judge cannot see. If the work needs an approved checklist and an independent grader, use that kind of tool instead of a goal.
