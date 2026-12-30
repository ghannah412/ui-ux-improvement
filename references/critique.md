# Scoring a screen

The score exists to find the next fix and to prove a change helped. Score honestly: most real screens land between 20 and 32 out of 40, and a 4 means excellent.

## Method

The critique itself is run from Impeccable's original `critique.md` and `critique-rubric.md` ([sources.md](sources.md)). This page adds what they do not have: the opening check for each kind of screen, the people to walk a working tool as, and how findings feed the next round. Its scoring table is a summary for reading a report; where it differs from the original rubric, the original wins.

Have the brief first ("Understand before you start" in SKILL.md): a score means little without knowing who the screen is for and what they came to do.

**Two assessments that do not see each other.** One is the design review: a separate reader (a new subagent or another model) with the brief in [grader-brief.md](grader-brief.md), who has not seen the builder's notes, an earlier score or the checker's list. The other is the instruments: `instruments.mjs`, or `look.mjs` for one screen. Join them only when both are finished. If no separate reader can be started, do the design review first and yourself, and write "not independent" beside the score.

1. Look at the real running screen, with sample or public data. A review made from code is not a review.
2. Capture every size and theme the tool ships in. Number the pictures ("1 ... before") and use the numbers in findings and questions.
3. **Eye first.** Do one real task from start to result, open the pictures and score, before reading any of the printed measurements or checker results. If the task cannot be finished (review only, a live study, no license), go as far as the last safe step, and say where you stopped. A checker's list pulls attention to small things.
4. **Then the instruments.** Run `scripts/look.mjs`, or `scripts/measure.js` pasted into an app it cannot open, and the checker ([checker.md](checker.md)). Confirm each result on the picture; both report things that are intended.
5. Merge. Say which findings only the eye found and which only the instruments found.

## First: could it belong to anyone?

Answer this before scoring and before seeing any checker result. Cover the name and logo. Could an unrelated product, or a rival in the same trade, use this screen unchanged? Look at the arrangement, the wording, the pictures and what can be done on it. Say **made for this** or **could be anyone's**, and name the two or three things that decide it.

Working tools are meant to feel familiar, so for them ask it of the content: does it lead with this person's task and data, or with a layout any tool could have?

## The opening check, for every kind of screen

Judge what is seen first, alone, at every size it ships in, as someone who has not seen it before. Quote what is on the screen for each line. Use the table for the kind of screen it is; an app with a sales page and a settings page uses one for each.

Any "fails" is a P1 finding at least. While one is open, questions 2 and 8 below cannot score above 2, and the screen has not passed, whatever the total.

### A screen people work in

Apps, dashboards, forms, settings, results, tables, maps.

| Check | Passes when | Fails when |
|---|---|---|
| The person's task comes first | The largest or strongest thing is what they came to do, or the answer they came for | A welcome, a logo, a title, summary cards or settings lead, and the task is below or behind them |
| They know where they are | The item, case, date or person being shown is named beside the content | It has to be remembered or worked out |
| The next action is clear | One main action stands out and says what it does, or the screen plainly needs none | Several equal buttons, or the action is in a menu |
| The state is true | Empty, loading, old, failed and done each look different and say so | An old or empty view looks like a good result |
| Made for this task | The arrangement follows this task's own order and data | A stock layout: a row of cards, a chart, a table, whatever the task |

### A page people read

Guides, articles, help, reports.

| Check | Passes when | Fails when |
|---|---|---|
| The answer or subject comes first | The reader knows in one sentence what they will get | It opens on background, a greeting or the author |
| The shape is visible | Headings say what each part says, and a part can be found again | Headings are labels, or there are none |
| It can be read | 45 to 75 characters a line, and nothing competes with the text | Wide lines, side panels or pop-ups pull the eye away |
| The source is clear | Who says it and when, where that matters | A claim with no source or date |

### A page that persuades

Landing pages, product pages, any page where the visitor is deciding.

| Check | Passes when | Fails when |
|---|---|---|
| The visitor's own situation comes first | The first thing read is something the visitor recognizes from their own day, or a thing they can start on about themselves | It opens on a statement about the owner: who they are, what they believe, how good they are |
| The offer is understood | A stranger can say in one sentence what is sold and to whom, without scrolling | It takes a guess, or needs the next section |
| One clear action | One main action, the one people came for, in working form where possible | Several equal buttons, or a link that only points at the action elsewhere |
| Proof only this product has | The working thing, a real result or real work, readable at the size it is shown on the smallest phone (a thumbnail with text nobody can read is decoration) | Claims, adjectives, a row of figures with no source, a sample figure not marked as one |
| The headline is answered | Every question or promise in it is met by words or a control on the same first screen; quote both | It asks or promises, and the tool or picture under it does something else |
| Made for this | The page would be wrong for a rival | Swap the name and it still fits: a headline, a sentence, two buttons, three cards |

Moving the owner's statement lower and putting the visitor's situation first is a fix; making the statement shorter or larger is not.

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

What separates a 3 from a 4:

| # | 3 | 4 |
|---|---|---|
| 1 | Most actions answer; a small gap | Every action answers and progress is always visible |
| 2 | An occasional term needs context | Reads as the user would say it, throughout |
| 3 | Most things can be left or undone | Undo, cancel, back and Escape work everywhere, and Back keeps what was entered |
| 4 | An occasional difference, nothing confusing | One system; nothing behaves unexpectedly |
| 5 | Most mistakes are blocked | Limits and defaults make mistakes nearly impossible |
| 6 | Most things can be found | Nothing has to be remembered |
| 7 | Good keyboard use, some choices kept | Several paths, batch work and shortcuts that stay out of a beginner's way |
| 8 | Slight noise | Nothing could be removed |
| 9 | Names the problem and a next step | Points at the item, offers the fix, keeps the work |
| 10 | Good help, mostly by task | The right help at the moment it is needed |

Bands, by share of the points that apply: 90% and up excellent (36 of 40) · 70% good (28) · 50% acceptable, needs work (20) · 30% poor (12) · below that start again.

Mark a question "n/a" with a one-line reason if it truly does not apply, and give the total out of the questions scored: eight questions are out of 32, never 40. On a page that persuades, 7 and 10 often do not apply. "n/a" is never a way to drop a low score, and the same questions stay scored from round to round.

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

## The feeling of it

Name the best moment, the worst moment and how it ends. Where the person might hesitate (paying, sending, handing over details, trusting a result), say what reassures them there. If nothing does, that is a finding.

## Walk it as three people

Walk the same task as each and record exact places where they stop. For a working tool use these three.

- **First day.** Knows the field, has never opened this tool. Is the first action clear in five seconds? Which word would they have to ask about? Do they know it worked?
- **Every day.** Does this 20 times a day. How many clicks for the common case? Is there a keyboard path and a batch path? What is asked again that the tool already knows?
- **Must defend it.** Has to explain the result to a reviewer. Can they tell where the number came from, what was not checked, and whether it is current?

For a page that persuades, use these instead:

- **First visit.** Takes every word literally and has never heard of this. What do they think is sold? Which word stops them?
- **On a phone, interrupted.** One thumb, comes back an hour later. Is the main action in reach, are targets 44 px, is what they entered still there?
- **Tries to break it.** Taps what is already selected, goes back, reloads, types nonsense.

In both cases also walk it with the keyboard and at 200% zoom, for someone who cannot use a mouse or see small text.

Then try to break it: the first tap on every control that starts already set, Back and then forward, a reload halfway, a reload and Back after the skip link, an empty result, one item, thousands of items, the longest real name, a negative value, a missing value, a failed run, a second fast click, going back halfway, keyboard only.

## Findings

Give every finding one line with: a number, a severity, the picture and place, what it does to the person, and the fix.

- **P0** stops the task, loses work or could make someone believe a wrong result.
- **P1** causes real difficulty or confusion, or fails basic accessibility. Fix before release.
- **P2** an annoyance with a way round it.
- **P3** finish. List only the few that matter.

If a person would ask a colleague about it, it is at least P1. For each question scored below 4, name the findings whose fixes would raise it, and mark each one as fixable now or as needing the owner, with the reason. "Needs the owner" is only for what cannot be built without a fact, a claim or a settled decision of theirs; a wording choice is built with the safest default and listed. For each question below 4, write which findings earn the next point, such as "F3, F7 -> 3". Never bundle or cap findings: each one has to be checked again next round.

## Report

1. The table of what ran (SKILL.md), "made for this" or "could be anyone's", the opening check for this kind of screen, then the score, the mental load count and one sentence on the biggest problem.
2. Two or three things that work and must survive the change.
3. The three to five fixes that matter most, in order.
4. All findings.
5. What was not checked: sizes, themes, states, pages.

**When controls were moved, prove none was lost.** List every control's name, type, value and state before and after, and compare the two lists.

After fixing, score again the same way and show both scores. A score that rose without a visible change on the picture is wrong. The score is there to find faults, not to reach 40: after each review round, check with the person ("After each review round" in SKILL.md). The person who made the fixes does not give the final score.
