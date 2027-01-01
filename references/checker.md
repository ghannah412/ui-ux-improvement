# Running the instruments

Impeccable's checker reads a page or its source and lists known design defects: low contrast, tiny text, cut-off text, nested cards, uneven spacing, overlapping text, decorative glow and others. It gives evidence, not a verdict. A clean result does not mean a good screen, and it does not mean the screen passed Impeccable: that takes the critique in [critique.md](critique.md), done by a separate reader. Report a clean run as "the checker found nothing", with the version, the sizes and the time.

**A result belongs to the look it was run on.** After any visual change, run it again before quoting it.

## Every program at once

```sh
node scripts/instruments.mjs <site folder or http address> --out <new folder>
```

It serves the folder itself, runs these on every page and size side by side, and lists every finding once with the sizes it showed at: Impeccable's checker, its alignment and optical measures, Taste's page check (`look.mjs --full`) and copy check, and this skill's `look.mjs`. It says which did not run, tries those again alone, and exits 1 if any still did not. A folder means every `.html` in it; an address needs `--pages`. `--compare <earlier run>` takes that run's pages, sizes and themes, and lists what is gone, what is new, and what was NOT MEASURED AGAIN. Never read a finding as gone when the pages or sizes differ. The options are at the top of the file.

- Nine pages at four sizes take about three minutes on 16 cores. Run it beside other work. Do not run two at once: a crowded computer makes Taste's large-type check miss things.
- `REVIEW` lines from Taste are questions to answer on the picture, not faults. Its "fewer than eight sections" is about a whole new site: ask instead which of the visitor's questions is unanswered.
- `focusOutOfSight` waits a second for a page that scrolls smoothly. What is still listed is worth opening.
- `--literal tapestry,bespoke` lets through words that are the real material or trade. They are counted and shown as allowed.
- Nothing is uploaded: usage data and update checks are switched off for every run, and the critique is never saved through Impeccable's `critique-storage`, which can send it to an account.

## The checker alone

`node scripts/sources.mjs` installs the pinned version outside every project, with install scripts off, and prints its folder as CHECKER. Before running it by hand, set `DO_NOT_TRACK=1 IMPECCABLE_NO_UPDATE_CHECK=1 IMPECCABLE_OFFLINE=1`.

**With `look.mjs`.** It opens the page in its own hidden browser, so it covers every size and both themes. For an address or a file that is 1920x1080, 1080x1920, 390x844 and 360x640 (the last two as a phone with touch); for a desktop window (`--attach`), the first two:

```sh
node scripts/look.mjs "<file or address>" --out <new folder> --open --checker <CHECKER folder>
```

| Option | Does |
|---|---|
| `--open` | Also checks with every fold open |
| `--do "<js>"` | Runs this in the page first, to reach a tab, a filled-in form or an error |
| `--compare <earlier folder>` | Lists controls gone, changed or added since then |
| `--sizes` | Window sizes, in place of the ones above. For a tool in a browser that never ships to a phone, use `--sizes 1920x1080,1080x1920` and say so in the report. Under 768 px wide counts as a phone |
| `--themes`, `--floor`, `--tabs` | Light or dark, smallest text allowed, how many Tab presses to follow |

**A desktop window:** start a separate copy with `--remote-debugging-port=<port>` and its own data folder, put it in the state to check, then use `--attach <port>` in place of the address (`--target` picks a window by title). It looks at that state at each size, does not reload or close the window, and shows the theme the window is in. If the tool has a page test that builds sample data, copy the test, make the copy wait on a hold file just before its last section, and attach to that window; the reader can use the same one.

**A blank or half-loaded page passes every check.** The script warns when a page has almost no words. Still open the pictures before trusting a clean result; slow pages need `--do "new Promise((r) => setTimeout(r, 5000))"`.

It uses an empty browser profile, so a page behind a sign-in shows its sign-in. It cannot see inside a canvas or 3D map; judge those by eye. Theme follows the computer's light or dark setting; if the tool has its own theme switch, set it with `--do`.

**By hand.** From the CHECKER folder:

```sh
# one page, at each size the tool ships in
npx --no-install impeccable detect --json --viewport 1920x1080 "<address or path of the page>"
npx --no-install impeccable detect --json --viewport 1080x1920 "<address or path of the page>"
npx --no-install impeccable detect --json --viewport 390x844 "<address or path of the page>"
npx --no-install impeccable detect --json --viewport 360x640 "<address or path of the page>"

# one element: contrast, size, focus ring
npx --no-install impeccable detect --element "#run" "<address or path of the page>"

# source files, when the page cannot be opened
npx --no-install impeccable detect --json "<folder>"
```

A file path is read as source. To check the drawn page, serve it locally and give the http address. Exit code 2 means it found something; 1 means it could not scan.

**Desktop apps (Electron, WebView2).** Start the app with `--remote-debugging-port=9222`, on this computer only, put it in the state to check, keep the window visible, then:

```sh
npx --no-install impeccable detect --cdp 9222 --target "<part of the window title>" --json
```

It leaves the window as it found it. If you started the app, close it afterwards so the port does not stay open. Leave a window someone else started as it is. Do not restart an app that is in the middle of a run.

**It sees only what is drawn.** Folded sections, closed menus and other tabs are skipped, so a clean result on the first view proves little. Open them, or make a copy of the page with everything open, and run it again. Run alone on an address it draws the light theme only; `look.mjs` covers both.

## Judge the results

Confirm each one on the picture, then fix it, or record why it stays. Rules that often do not fit a working tool:

| Rule | On a working screen |
|---|---|
| `overused-font` | Ignore. A familiar or system font is right for a tool. |
| `em-dash-overuse`, `marketing-buzzword`, `aphoristic-cadence` | Only for text pages and pages that persuade; there, fix them. |
| `flat-type-hierarchy` | Judge by eye. Tools use smaller steps than websites. |
| `undersized-ui-text`, `tiny-text` | Follow the tool's own text floor. |
| `dark-glow`, `design-system-*` | Check the tool's settled decisions first. |

Fix `low-contrast`, `text-overflow`, `text-occlusion`, `clipped-overflow-container`, `hover-layout-shift` and `script-error` unless the picture shows the report is wrong.

If the checker cannot run, say so in the report and carry on with `scripts/measure.js` and the eye. Do not report a check that did not run.
