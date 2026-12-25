# Scoring a screen

The score exists to find the next fix and to prove a change helped. Score honestly: most real screens land between 20 and 32 out of 40, and a 4 means excellent.

## Method

Have the person's confirmed brief first ("Understand before you start" in SKILL.md): a score means little without knowing who the screen is for and what they came to do.

1. Look at the real running screen, with sample or public data. A review made from code is not a review.
2. Capture every size and theme the tool ships in. Number the pictures ("1 ... before") and use the numbers in findings and questions.
3. **Eye first.** Do one real task from start to result, open the pictures and score, before reading any of the printed measurements or checker results. If the task cannot be finished (review only, a live study, no license), go as far as the last safe step, and say where you stopped. A checker's list pulls attention to small things.
4. **Then the instruments.** Run `scripts/look.mjs`, or `scripts/measure.js` pasted into an app it cannot open, and the checker ([checker.md](checker.md)). Confirm each result on the picture; both report things that are intended.
5. Merge. Say which findings only the eye found and which only the instruments found.

For a high-stakes screen, give the second look to someone, or a separate agent, who has not seen the first score.

## The ten questions, 0 to 4 each

0 absent · 1 mostly fails · 2 main path works, real gaps · 3 good, small gaps · 4 excellent

| # | Question | Look for |
|---|---|---|
| 1 | Does it say what is happening? | Response to every action, real progress, last update time, current place |
| 2 | Does it speak the user's language? | Field terms, natural order, no internal codes |
| 3 | Can people back out? | Undo, cancel, Escape, clear filters, stop a run |
| 4 | Is it consistent? | Same word, same control, same color meaning everywhere |
| 5 | Does it prevent mistakes? | Good defaults, limits shown before typing, effect shown before commit |
| 6 | Is everything visible that must be? | No values carried in the head between screens, labeled icons, recent items |
| 7 | Is it fast for daily users? | Keyboard, batch actions, saved choices |
| 8 | Does every element earn its place? | One focal point, no repeated facts, no decoration |
| 9 | Do errors lead to a fix? | Names the item, the cause if known, the fix, keeps the input |
| 10 | Is help there when needed? | Explanations in place, a worked example, no manual needed for the main task |

Bands: 36 to 40 excellent · 28 to 35 good · 20 to 27 acceptable, needs work · 12 to 19 poor · under 12 start again.

Mark a question "n/a" with a reason if it truly does not apply, and give the total out of the questions scored.

## Mental load

Count the "no" answers. 0 or 1 is fine, 2 or 3 needs work, 4 or more is a serious problem.

1. Can the main task be done without competing elements?
2. Are related things visibly grouped?
3. Is the most important thing obvious?
4. Is there one decision at a time?
5. Are there about four or fewer choices at each decision? Count choices, not rows of data.
6. Can the person act without remembering something from another screen?
7. Is rare detail out of the way until wanted?
8. Is each term either known to the user or explained in place?

## Walk it as three people

Walk the same task as each and record exact places where they stop.

- **First day.** Knows the field, has never opened this tool. Is the first action clear in five seconds? Which word would they have to ask about? Do they know it worked?
- **Every day.** Does this 20 times a day. How many clicks for the common case? Is there a keyboard path and a batch path? What is asked again that the tool already knows?
- **Must defend it.** Has to explain the result to a reviewer. Can they tell where the number came from, what was not checked, and whether it is current?

Then try to break it: an empty result, one item, thousands of items, the longest real name, a negative value, a missing value, a failed run, a second fast click, going back halfway, keyboard only.

## Findings

Give every finding one line with: a number, a severity, the picture and place, what it does to the person, and the fix.

- **P0** stops the task, loses work or could make someone believe a wrong result.
- **P1** causes real difficulty or confusion, or fails basic accessibility. Fix before release.
- **P2** an annoyance with a way round it.
- **P3** finish. List only the few that matter.

If a person would ask a colleague about it, it is at least P1. For each question scored below 4, name the findings whose fixes would raise it, and mark each one as fixable now or as needing the owner, with the reason. "Needs the owner" is only for what cannot be built without a fact, a claim or a settled decision of theirs; a wording or brand choice is built with the safest default and listed.

## Report

1. Score out of 40, mental load count and one sentence on the biggest problem.
2. Two or three things that work and must survive the change.
3. The three to five fixes that matter most, in order.
4. All findings.
5. What was not checked: sizes, themes, states, pages.

**When controls were moved, prove none was lost.** List every control's name, type, value and state before and after, and compare the two lists.

After fixing, score again the same way and show both scores. A score that rose without a visible change on the picture is wrong. The target is 40: keep going round by round ("When to stop" in SKILL.md). The person who made the fixes does not give the final score.
