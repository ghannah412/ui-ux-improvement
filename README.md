# UI/UX Improvement

A skill for Claude that makes screens easier to use and proves it. It works on app windows, dashboards, forms, results pages and websites.

It joins three things:

- **Taste Skill:** how to choose a direction, what to leave out, plain wording, and the habits that make copy read as machine-written.
- **Impeccable:** a full design critique with a score out of 40 by a separate reader, a severity for every problem, and an automatic checker.
- **/goal prompts:** ready to paste, so Claude keeps working until the improvement is shown.

## What it needs

- Claude Code, or another Claude app that loads skills from a folder.
- Reviews and scores need nothing else.
- Optional, for pictures and measurements (`scripts/look.mjs`): Node 22 or later and Chrome or Edge.
- Optional, for the outside checker: Node 18.19 or later. `references/checker.md` has the steps.

## Install

For every project on your computer:

    git clone https://github.com/ghannah412/ui-ux-improvement "$HOME/.claude/skills/ui-ux-improvement"

For one project only, clone it into that project's `.claude/skills/ui-ux-improvement` folder instead.

Start a new Claude session, then fill in `house/your-team.md` with your own team's decisions.

To update, run `git pull` in the folder you cloned into.

## Use

- "Review this screen", "this form is confusing" or "make this easier to use".
- It looks at the screen and the project's records, writes down what it assumes, and gets on with it. It asks only about money, permanent deletes, your brand, or a fact only you have.
- For a major change it draws four designs, chooses one, says why and builds it. You can pick another.
- It keeps going until a separate reader gives every question the top mark, or only you can lift what is left. Then it lists every choice it made for you, so you can reverse any of them.
- "Write me a /goal for the settings page". Paste what comes back.

## What is inside

| Folder | Contents |
|---|---|
| `references/` | Design rules, critique and scoring, Taste pass, the independent reader's brief, directions, engineering screens, checker, goal prompts |
| `scripts/look.mjs` | One command: pictures at each desktop and phone size and theme, measurements, keyboard path, checker, and what changed since last time. Works on web pages and on running desktop windows. Needs Node 22 or later and Chrome or Edge |
| `scripts/measure.js` | Finds cut-off text, small text, sideways scroll and controls off screen |
| `house/` | One team's own settled decisions. Replace with yours |
| `licenses/`, `NOTICE.md` | Credit and licenses for the sources |

## Problems and ideas

Open an issue at https://github.com/ghannah412/ui-ux-improvement/issues. Say what you asked for and what came back.

## License

MIT. See `LICENSE`. The parts adapted from Taste Skill and Impeccable stay under their own licenses. `NOTICE.md` lists them.
