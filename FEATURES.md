# Feature map (for Claude)

| Feature | Files | Grep for |
|---|---|---|
| When the skill loads, the order of work, the report | `SKILL.md` | `description:`, `## Report` |
| Score out of 40, severities P0 to P3 | `references/critique.md` | `## The ten questions`, `## Findings` |
| Design rules and directions | `references/principles.md`, `references/directions.md`, `references/engineering-screens.md` | headings |
| `/goal` prompts | `references/goal-prompts.md` | headings |
| Pictures at each size and theme, keyboard path, control compare | `scripts/look.mjs` | `--attach`, `--compare`, `--do`, `--screens`, `FOCUS`, `MAIN`, `KEEP`, `BACK` |
| Text size, cut-off text, sideways scroll, controls off screen | `scripts/measure.js` | `smallText`, `cutText`, `controlsOffScreen` |
| Outside checker (Impeccable), desktop windows | `references/checker.md` | `--checker`, `Desktop apps` |
| A team's own decisions | `house/` | `your-team.md` |
