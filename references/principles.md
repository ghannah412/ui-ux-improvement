# Design rules for screens people work in

Contents: 1 Hierarchy · 2 Layout and spacing · 3 Type · 4 Color and finish · 5 Controls and states · 6 Words · 7 First use and help · 8 Charts · 9 Screen sizes · 10 Leave out

The test for a working screen: someone who uses tools like this one trusts it at once and never pauses at a control that is slightly off. Familiar beats novel. Quality shows as precision, restraint and complete states.

## 1. Hierarchy

- Decide the one thing the screen is for and make it the largest or strongest thing on it. Two equal halves have no focal point. If everything is boxed and bold, nothing leads.
- Squint test: shrink the picture to a quarter size. The main thing, the second thing and the groups should still be readable in that order.
- Use four levels: page, card, group, item. Each has its own title size and its own gap.
- One main action per view, one or two secondary ones, the rest in a menu.
- Reserve the accent for the selection, the next action and the exception. If it appears on every card, it marks nothing.
- One status, said once. The same result in three places, or a green "Ready" above a failed run, makes people doubt all of them.
- The outcome is louder than its settings. After a run, fold the inputs and give the space to the result.
- A very large number is right only when it is the answer the person came for, with its unit, its basis and its reason beside it. As decoration, remove it.

## 2. Layout and spacing

- Group by meaning. The gap between two groups is larger than any gap inside them, and a heading sits closer to what it introduces than to what came before. This separates groups better than another border.
- Use one spacing scale, normally steps of 4 px. The same gap everywhere is as unreadable as random gaps.
- Never put a card inside a card. Separate rows with space or a quiet fill; keep rules for under a table head and between panes.
- Put columns on one grid: numbers line up, baselines match, repeated gaps are equal.
- Put controls beside the result they change, and evidence beside the finding it supports.
- Keep everything one decision needs in one view. If a person must remember a value from the last screen, repeat it here.
- Drop-downs and menus must not be cut off by the panel that holds them; use the browser's popover or dialog layer.
- Use a dialog only when the task must interrupt. Try editing in place, a side panel or a fold first.

## 3. Type

- One well-made family usually carries a whole tool. Do not use display faces in labels, buttons or data.
- Use a short fixed set of sizes from the tool's tokens, about 1.125 to 1.25 between steps. Do not scale type with the window.
- Two sizes or weights that are nearly the same cannot carry two jobs. Merge them or separate them clearly.
- Prose runs 45 to 75 characters a line. Tables may run wider.
- On dark backgrounds, light text needs a little more line height and sometimes one step more weight.
- Use tabular digits wherever numbers are compared.
- Monospace is for code, data and measurement, not for looking technical.

## 4. Color and finish

- Text contrast is at least 4.5:1, large text 3:1, and so are control edges and focus rings at 3:1. Check it in every state, including grayed rows and disabled buttons a person still needs to read.
- Never carry meaning by color alone. Add a word, a symbol or a shape.
- Give one color one meaning on a page. Yellow cannot be both "in progress" and "problem".
- Give toolbars and side panels a second neutral, slightly off the content background.
- Use one radius family and one shadow direction. An inner corner radius is the outer radius minus the gap between them. Mark a raised surface with a border or a shadow, not both.
- Icons share one line weight and one size, and carry a label unless the meaning is universal. No emoji or text characters as icons.
- Change colors, sizes and gaps through the tool's tokens, so both themes follow.
- Choose light or dark by where the person sits and for how long, not by the kind of product.

## 5. Controls and states

- Every control has all its states: normal, hover, keyboard focus, pressed, disabled, loading, error.
- Every view has all its states, designed on purpose: first open, loading, partial, empty, filtered to nothing, stale, failed, no permission, stopped by the person, done.
- The same action looks the same everywhere. If "Save" differs in two places, one is wrong.
- Nothing changes place because of a click or a hover. Reserve the space, or gray the control with its reason.
- Say what is happening within a second of any action. Show real progress when it is known; never invent it. For a wait, keep the shape of the content rather than a spinner in the middle of it.
- Keep the last good result readable during a refresh, with its time.
- Show the effect before a commit. A change to one total updates every total that depends on it. Guard against a second fast click. After a failure keep what was typed.
- Prefer undo to a confirmation when recovery is safe. When confirming, the button names the action and the object, never "Yes" or "OK".
- A fact the screen adds for the person goes on its own line and in its own field beside the box, never inside a box they must fill in. Text placed there for them blocks sending or goes out stale.
- Before the person has touched a form, a needed field is a quiet mark. Red is for a value the tool rejected, shown beside that field.
- Give every way in a way out: cancel, back, Escape, clear filters, reset.
- Frequent users get shortcuts, multi-select and batch actions that do not complicate the simple path.
- Everything works by keyboard, in the same order as it reads, and focus returns to where the person was after a dialog closes. Targets are at least 24 by 24 px, 44 px for touch.
- Motion only answers an action or shows a change of state, in 150 to 250 ms. Nothing loops beside data and nothing plays on page load. Honor reduced motion.

## 6. Words

- A button names its action and object in two to four words: "Open results", "Retry 3 cases". Read it alone; it should still be clear.
- For each state decide the one fact needed now, the next action, and only the context that changes the decision. Say each once.
- An error says what failed, why if known, and the smallest fix. If the cause is unknown, say that. Never lead with a code.
- An empty view says which kind of empty it is and what to do next.
- Use the field's own terms, and the same term every time. Explain in place any term a new user would not know.
- Labels stay visible above or beside fields. Placeholder text is an example, not a label. Units and limits are shown before the person types.
- Help answers why, or where the data comes from. It does not repeat the title. Avoid place words such as "at the top".
- "After" describes order; "because" needs evidence.
- Label sample data as sample data. Never invent a figure, a success or a time.

## 7. First use and help

- A first-time user should know the first action within five seconds, with no tour.
- Fill in every default the tool can know, show it, and let the person change it. Ask only what the tool cannot know.
- Offer a worked example with sample data that runs for real. It teaches more than a tour.
- In a long form, put what the person must fill in first, as the fields themselves, with a count of how many are left. A list of missing items that names them in code and leaves the person to hunt is not enough.
- A long list of settings needs a search box and named sections that fold.
- Show the simple path first and keep advanced settings one named step away. Show how many are hidden and whether any differ from the default.
- Name the steps of a longer task and mark where the person is.
- Teach a feature where it is used. A tour, if any, is three to seven steps, can be skipped and can be replayed.

## 8. Charts

- Write the sentence the chart should prove, then choose the form. A single number is text. An exact lookup is a table.
- Label each series at its end with its value when there are few. Many series need a selectable list beside the plot.
- Emphasize the series the sentence is about by weight and hold the others back, unless color already carries a meaning.
- Mark the limit on the plot and annotate the one or two points that matter. Keep labels off the line. Bars start at zero; grid lines are quieter than data.
- Give the plot at least 70% of its frame.
- Recompute rates from the raw counts after filtering, then round once.
- Anything shown on hover is also available by click and keyboard.

## 9. Screen sizes

Rethink the layout for each size; do not squeeze it. Decide it by window size, never by a click.

- Check the sizes the tool ships to. For office tools that is 1920x1080 and 1080x1920. For websites add phones: 390x844 and 360x640.
- On an upright monitor, look for columns too narrow to read, floating panels that cover the main view, and blank space below a table that stops early. Give the height to the main table, plot, map or log.
- On a wide monitor, cap paragraph and field widths.
- Keep the main action visible without scrolling at every size, and test 200% zoom.
- When text has to be shortened, give a click or keyboard way to read all of it. Never shorten a value or an identity.

## 10. Leave out

Gradient text and glows. Glass and blur as decoration. A colored bar down one side of a rounded box. Icon in a tinted square above a heading. A small capital label above every heading. 01 / 02 / 03 markers where order means nothing. Rows of identical cards. Summary cards that repeat the table under them. Empty gauge rings and sparklines standing in for content. Invented trend percentages. Purple-to-blue palettes chosen by habit. New fonts for their own sake. Pulsing dots beside anything that is not live.
