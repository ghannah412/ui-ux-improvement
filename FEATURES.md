# Feature map (for Claude)

| Feature | Files | Grep for |
|---|---|---|
| When the skill loads, the order of work, the report | `SKILL.md` | `description:`, `## Report` |
| Questions until the request is understood | `SKILL.md`, `references/goal-prompts.md` | `## Understand before you start`, `Agreed with me already` |
| Score out of 40, severities P0 to P3 | `references/critique.md` | `## The ten questions`, `## Findings` |
| Keep going round by round until 40, a fresh reader each round | `SKILL.md` step 8 and `## When to stop`, last line of `references/critique.md` | `Go round again`, `Each round, a reader`, `The target is 40` |
| Design rules and directions | `references/principles.md`, `references/directions.md`, `references/engineering-screens.md` | headings |
| Four designs, one chosen with a reason | `SKILL.md` step 4, `references/directions.md` | `Draw four designs`, `Choose one and give the reason` |
| `/goal` prompts | `references/goal-prompts.md` | headings |
| Pictures at each size and theme, keyboard path, control compare | `scripts/look.mjs` | `--attach`, `--compare`, `--do`, `--screens`, `FOCUS`, `MAIN`, `KEEP`, `BACK` |
| Text size, cut-off text, sideways scroll, controls off screen | `scripts/measure.js` | `smallText`, `cutText`, `controlsOffScreen` |
| Outside checker (Impeccable), desktop windows | `references/checker.md` | `--checker`, `Desktop apps` |
| A team's own decisions | `house/` | `your-team.md` |
