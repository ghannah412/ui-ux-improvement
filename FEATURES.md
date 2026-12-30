# Feature map (for Claude)

| Feature | Files | Grep for |
|---|---|---|
| When the skill loads, the order of work, the report | `SKILL.md` | `description:`, `## Report` |
| Lines every plan must name | `SKILL.md`, `## The loop` | `Every plan or task list` |
| Brief written from the records, only the owner's questions asked | `SKILL.md`, `references/goal-prompts.md` | `## Understand before you start`, `The brief, so do not ask again` |
| What may be said to have run, re-run after a visual change | `SKILL.md`, `references/checker.md` | `## What may be said to have run`, `belongs to the look` |
| Opening check for work, reading and persuade screens, swap test | `references/critique.md`, `references/directions.md` | `## The opening check, for every kind of screen`, `Open on the visitor` |
| Taste rules and copy tells | `references/taste-pass.md` | headings |
| Every word reads as if a person wrote it (Humanizer) | `references/sources.md`, `SKILL.md` | `## The Humanizer pass`, `Humanizer pass` |
| What the separate reader is given | `references/grader-brief.md` | `## The brief to paste` |
| Score out of 40, severities P0 to P3 | `references/critique.md` | `## The ten questions`, `## Findings` |
| Check with the person after each review round; one round unless they ask for more; a new reader each round | `SKILL.md` step 8 and `## After each review round`, `references/goal-prompts.md`, last lines of `references/critique.md` and `references/grader-brief.md` | `Check with the person`, `These are not reasons to stop`, `Each round, a new reader`, `One round only` |
| Design rules and directions | `references/principles.md`, `references/directions.md`, `references/engineering-screens.md` | headings |
| Four designs, one chosen with a reason | `SKILL.md` step 4, `references/directions.md` | `Draw four designs`, `Choose one and give the reason` |
| `/goal` prompts | `references/goal-prompts.md` | headings |
| Pictures at each size and theme, keyboard path, control compare | `scripts/look.mjs` | `--attach`, `--compare`, `--do`, `--screens`, `FOCUS`, `MAIN`, `KEEP`, `BACK` |
| Text size, cut-off text, sideways scroll, controls off screen or over each other | `scripts/measure.js` | `smallText`, `cutText`, `controlsOffScreen`, `controlsOverlapping` |
| Outside checker (Impeccable), desktop windows | `references/checker.md` | `--checker`, `Desktop apps` |
| A team's own decisions | `house/` | `your-team.md` |
| The original Impeccable, Taste and Humanizer files, which to read when, what does not apply | `references/sources.md`, `sources.json`, `scripts/sources.mjs` | `fetchRepo`, `fetchChecker`, `--check` |
| Every program of Impeccable and Taste at once | `scripts/instruments.mjs`, `scripts/serve.mjs` | `jobs.push`, `kitOnly`, `weight`, `--compare` |
| Each run improves the skill, for any skill | `SKILL.md`, `## Every run improves this skill`; `scripts/loop.mjs` | `briefing`, `holds`, `runNow` |
