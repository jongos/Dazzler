# Design Self-Check Without Screenshots

Use when you cannot render the UI or inspect pixels: no browser, no vision tools, or the artifact is still source-only. This complementsâ€”not replacesâ€”the [execution loop](review-loop.md) and [rendered review](rendered-review.md). Record each item as **pass**, **fail**, **not checked**, or **not applicable**.

## Before you start

Read [where design facts come from](design-facts-sources.md). Self-checks judge **your implementation against stated tokens and CSS**, not against guesswork from a search engine.

## 1. Semantic color pairs (measured)

When the project has `design-system.json` or Dazzler studio output, measure opaque text and action pairs:

```shell
node scripts/token-self-check.mjs --system design-system.json
```

For ad hoc hex pairs, use the bundled engine (same math as the color helper):

```shell
node -e "import{getContrastRatio}from'./scripts/vendor/color-engine.mjs';const p=process.argv.slice(1);console.log(getContrastRatio(p[0],p[1]).toFixed(2))" "#17212B" "#EEE9F6"
```

Targets (WCAG 2.x, normal text unless noted):

- Body and labels on background or surface: **4.5:1** minimum (7:1 is a sensible stretch goal for long reading).
- Large bold display type (â‰¥24px regular or â‰¥18.66px bold): **3:1** minimum.
- Action fill with label (`onAction` on `action`): **4.5:1** for ordinary labels. Assess the control boundary separately against adjacent colors.

Opaque hex only. Gradients, images, glass and alpha stacks need a separate note; do not claim a passing ratio without naming the simplified pair you measured.

## Inspect the implementation

Use `--css styles.css` for optional focus, motion and breakpoint clues. Review typography and spacing against project tokens. Inspect keyboard paths, long content, narrow layouts, fallback fonts and interaction states in source. Report unsupported pairs and untested states. A clean static check still requires rendered review. CSS pattern matches can miss overrides and native defaults.

## Notes and credits

Workflow adapted from Dazzler PR #58. See [review rules](review-rules.md) for standards and exceptions.
