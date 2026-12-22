# UI communication

Infer the audience, experience, urgency and cost of mistakes from the brief. Apply this pass privately, locally and automatically to UI you can edit. Keep audits read-only. Preserve supplied words in visual-only work. Respect locked language, legal text, translation keys and the existing design system.

## Design before drafting

Identify what must be known before acting, what changes with the action and how to recover. Put shared context once above its scope. Keep row-specific exceptions beside the row. Compare an operational layout with other arrangements of the same facts when exploring new work. Let structure, illustrations, interaction and typography carry personality. Preserve intentional campaign language and editorial voice.

- Keep task-critical facts, availability, charges, warnings, commitments and recovery visible where needed. Use persistent labels. Present necessary guidance before interaction. Reveal optional detail on demand using a named, keyboard-accessible control. Avoid hover-only help.
- Show real progress, comparisons or changes with accessible visuals and labeled values. Keep units, scales, dates and uncertainty. Avoid repeating a chart in prose. State a useful takeaway.
- Use direct actions for repeated work. Give beginners useful cues, show empty states with a way forward and explain errors with a specific correction. Keep input and focus through retries.
- Treat words and spacing independently. Rich evidence can fit a compact workspace. Sparse screens can still impose unnecessary reading.

## Edit and recheck

For short English operational copy start with one to three words for navigation and status, one to four for buttons, one to five for headings and field labels. Prefer one useful sentence for an empty state. Omit obvious hints. Expand for consequences, clarity, brand or language. Never truncate to meet these suggestions.

Use studio-check copy observations at both widths. They estimate words in intersecting text nodes, prose, controls and distinct text line positions in DOM order before the first enabled control. The first control may be navigation. Confirm the real primary task yourself. Inspect limited samples separately. Repetition and length flags invite review only.

Read adjacent headings, instructions, cards and labels together. Identify paraphrases even when vocabulary differs. Remove editable words only when the remaining interface still communicates each fact, decision, action, safeguard, recovery step and intentional brand cue. Move secondary methodology to accessible detail. Reflow the freed space. Recheck facts, visible and accessible names, focus, state changes, first action and recovery on the revised render. Undo harmful simplifications. Never let fewer words compensate for a missing fact.

## Local verification

If the final file exists and paired evidence is missing or stale, run `node scripts/studio-check.mjs --finish A.html B.html final.html --save new-folder` from the skill with absolute paths for trusted standalone HTML. Prefix --finish with --locked when constrained. Insert a print count or --slides followed by the count before --save if needed. Both real previews and the final render are checked. Compare the final hash with the delivered revision. Never invent an alternative after the fact or count absent evidence as a pass. Inspect flagged changes yourself. No user approval is required for routine design review.

## Rendered range

Paired review compares screen geometry separately from sampled screenshot color and sampled Chromium heading and body font families plus computed CSS. Inspect repeated treatments when unlocked. Color differences cannot clear a repeated layout. Photos, gradients, rendering engines and fallback fonts influence these estimates. A missing accent comparison means too little chromatic evidence. These are review cues only.

To check against an authorized earlier proof in the same project, run `node scripts/proof.mjs current.html - prior.json` using the JSON from an earlier single proof.mjs check. Compare matching widths. Never scan other projects or keep a global record. Recheck any revision marked stale. A matching HTML hash covers the source bytes only. Confirm interactions and actual visual quality separately.

## Notes

Further reading includes [GOV.UK interface writing](https://www.gov.uk/service-manual/design/writing-for-user-interfaces), [details](https://design-system.service.gov.uk/components/details/), [W3C labels](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [Impeccable](https://impeccable.style/) and [Storybook](https://storybook.js.org/docs/writing-tests/visual-testing). Budgets and review heuristics are project choices.
