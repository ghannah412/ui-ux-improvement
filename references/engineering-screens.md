# Screens for engineering studies

Extra rules for tools whose output someone will rely on: study results, run monitoring, comparisons, networks and playback.

## Start with the engineer's decision

- Identify the question, the evidence and the next action. For overload triage, lead with the affected elements and their limits. For run monitoring, lead with failures, blockers and the last verified update.
- Put the active case, scenario, filters and time near the result. Give the main table, plot or network the largest continuous area. Use a compact toolbar and a detail pane.
- Preserve selection, focus, filters, scroll position and camera when switching views. Offer a clear reset.

## Make results trustworthy

- Right-align numbers with consistent precision, and put units in column headers. Sort by the underlying value. Preserve the sign convention and the source's precision for limit checks.
- Show the baseline, comparison direction, rating basis and threshold wherever they affect the reading. Use percentage points for differences between percentages.
- Keep zero, unavailable, stale, out of service, pending, not converged, not recorded and not studied as separate words. None of them is a pass.
- Distinguish solved values from calculated or interpolated ones, in the number as well as on the chart.
- Preserve gaps in plots. Never infer live progress from a saved picture.
- Show visible and total counts, make hidden filters easy to clear, and reconcile counts after filtering. Separate unique elements from repeated occurrences.
- Keep identifiers whole and selectable. Link table rows, highlights and detail panes by a stable identity, and keep parallel elements distinct.
- Show the data source and its time, with the time zone.
- Separate proposed changes, submitted jobs and returned results. If a newer run fails, show the last valid result with its own case and time.
- Example with invented data: a branch at 105 MVA against a 100 MVA limit reads "105% loaded · 5 MVA over", with the circuit, the monitored end and the rating used. If the limit is missing, show "Rating unavailable" and no percentage.

## The page for one study result

**Do**

- Order the page as answer, reason, what was run, how the number was reached, evidence by category.
- Make the answer the largest thing, with its unit. Name the location above it and the type of study under it.
- Give the reason in one sentence: above this value, this element goes over its limit while that element is out.
- List what was run as label and value pairs in plain words: where, what was tested and in what steps, why it stopped, case, program, who, when and how long. "Why it stopped" gives both the value reached and the target.
- Draw how the number was reached: loading against the amount added, the limit as a dashed line, and the crossing dropped to the axis and labeled.
- Show solved points filled and calculated points hollow, marked "about". Shade the range that was not tested and say so in it.
- Let the reader step through the levels, with one sentence under the chart that changes with the step.
- List every category, including those not studied, and explain each in a few words.
- State under the table why a value is missing and that not studied is not a pass.
- Fill one button, the main action. Outline the others.

**Watch for**

- A result read off a line between solved points must say so beside the number.
- A pass worked out from a stopping rule must look different from a pass that was solved and saved.
- "Not studied" rows must stay readable. They are information.

## Edge cases to try

A long bus name, parallel circuits, a negative value, a value exactly at the limit, a missing rating, an empty filter, a failed study, a case that did not converge, and a result older than its case.
