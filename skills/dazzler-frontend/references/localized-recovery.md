# Localized interfaces and interrupted work

Infer these workflow features independently. Omit unrelated checks. Keep synthetic examples out of delivered copy.

- `localization` covers translated or mixed-script content, including print and slides. Check `direction` (reading order and isolation), `expansion` (labels, wrapping and fallback fonts) and `locale` (dates, numbers and units).
- `saveRecovery` covers local drafts, sync and remote writes. Check `retention` (input and truthful status on failure), `uncertain-write` (lost acknowledgment and safe retry), `conflict` (a newer revision) and `scope` (restore only for the right user and workspace).

Use synthetic records in a safe test copy. Never send a real transaction, change a real account or save sensitive text to test a design. For local drafts try denied storage and quota exhaustion, then retry and reload. Confirm a failed save leaves the last successful draft intact. For documents inspect actual pages and exported text order.

## Preserve meaning across languages

Set document language and base direction from the actual content. Use logical spacing/alignment properties. Isolate inserted names or identifiers with `bdi` or `dir="auto"`; keep email addresses, numbers and punctuation associated with the correct value. Do not reverse strings or mirror every icon. Directional navigation and non-directional symbols have different meanings.

Test translated labels, long unbroken identifiers and a representative mixed RTL/LTR record at narrow widths. Use fonts that cover the actual script. Preserve logical reading and keyboard order; a visually mirrored layout is not evidence that assistive technology works. Format dates, numbers and units for the intended locale without changing the underlying value or inventing currency conversion. An ambiguous date requires a stated locale or an unambiguous label.

## Represent uncertain completion

Distinguish editing, sending, acknowledged, persisted and failed/unknown states according to the real service contract. If a response is lost after a write, preserve input and reconcile the operation before offering a repeat that might duplicate it. Reuse a supported operation identifier for the same retry; a changed request needs the service's documented conflict/new-request behavior. Do not invent idempotency support.

For concurrent edits, show the stale version and offer an explicit reconcile/reload path before overwriting work. For account/workspace changes, revalidate scope and permissions before restoring drafts or replaying queued work. Disabled storage, exhausted quota and corrupt saved state should leave editing usable where feasible and clearly distinguish memory-only work from saved work.

## Observable checks

| Case | Observation to capture | Corrected control |
|---|---|---|
| Arabic name next to an LTR identifier | The DOM preserves reading order and keeps punctuation with the correct value | Isolate inserted text and retain the original ID |
| Long translated action at 320 px | Full action label remains visible and operable | Wrap without hiding the action |
| Save response lost | The outcome remains unknown, input stays intact and no blind retry occurs | Check status by supported operation ID or offer a safe manual check |
| Newer server revision | Stale edit is detected before replacement | Explicit comparison/reconciliation preserves both inputs |
| Storage unavailable | The user can keep editing or recover without a false saved label | State the actual persistence scope |

Report each named case through `workflow.mjs assess` under its feature. Supply a detail and a status of `pass`, `fail`, `not-run` or `excluded`. Explain each exclusion, such as no remote writes in a local editor. Missing access means `not-run`. A passing check needs evidence from the current revision and at least one tested named case. A mocked service checks UI handling only. Production persistence needs service evidence.

## Notes and credits

[W3C bidirectional text guidance](https://www.w3.org/International/articles/inline-bidi-markup/) informs isolation of mixed text. [AWS retry guidance](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) informs operation identity and reconciliation. These are task-specific design checks, not automatic backend guarantees.
