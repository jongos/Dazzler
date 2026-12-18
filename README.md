![Dazzler](docs/assets/dazzler-banner.svg)

# Dazzler

**Tell your agent what someone needs to do. Dazzler designs around that task.**

Dazzler is a design skill for websites, apps, reports and slides. It helps your agent choose typography, color, layout and imagery while keeping your facts, brand and existing components intact.

> Use $dazzler-frontend to build a website for our bookshop. Help readers find new arrivals and reserve a seat at an author reading.

If the shop sells books online, a browsable shelf with staff picks might lead. If tonight’s reading is almost full, the event, time and reservation button deserve the first screen. The same brand can support either layout.

## How Dazzler Works

| Your request | What your agent does |
| --- | --- |
| “Make this form easier to scan.” | Keeps the approved design, adjusts grouping and checks the affected states. |
| “Give our exhibition a visual identity.” | Develops two different ways to tell the story, considers artwork and compares previews when rendering is available. |
| “Help dispatchers see overdue repairs.” | Prioritizes the working list, tests the main action and checks narrow screens and error recovery. |
| “Prepare this report for the board.” | Leads with the decision, keeps evidence close and checks page breaks and editability where supported. |

Dazzler chooses how much work to do automatically. You can lock a layout, request a different direction or ask for a read-only critique. Review findings explain what happened, what to change and why. When rendering is unavailable, the agent reports what remains unverified.

## Choose Your Version

**Current source · 0.32.7** includes task-based routing, selective reuse of approved decisions, structural comparison and source-only checks. The repository installer below follows the current branch.

**[Published downloads · 0.32.6](https://github.com/jongos/Dazzler/releases/tag/v0.32.6)** include annotated browser reviews. The Claude marketplace and pinned Gemini command use this release. The gallery contains 30 illustrative examples from an earlier version.

## Start With the Outcome

```sh
npx skills add jongos/Dazzler --skill dazzler-frontend
```

Use a compatible agent and Node 22.20+ for this installer. See the [platform guides](platforms/README.md) for other supported installation and invocation options.

```text
Use $dazzler-frontend to refine this dashboard. Make the urgent work easy
to find while keeping our brand, content and existing components.
```

For explicit control, add “keep the current layout,” “use our existing fonts,” or “show me two directions.”

[Explore the field guide](https://jongos.github.io/Dazzler/) · [Browse fictional worked examples](https://jongos.github.io/Dazzler/templates/) · [Installation and rollback](maintenance/ONBOARDING.md)

## In the Hex Men Family

| Project | How It Complements This Work |
|---|---|
| [Longshot](https://github.com/jongos/Longshot) | Test interface tasks and report reproducible findings. |
| [Style Science](https://github.com/jongos/style-science) | Connect design requirements to measurable checks and evidence. |
| [Spiral](https://github.com/jongos/Spiral) | Find gaps in workflow handoffs, ownership and recovery. |
| [Shatterstar](https://github.com/jongos/Shatterstar) | Simplify products while preserving important tasks. |
| [Mojo](https://github.com/jongos/Mojo) | Make AI outputs clear and direct. |

[Explore Hex Men](https://github.com/jongos/Hex-Men) for tools that complement your task.

## Further Reading

[Roadmap](maintenance/ROADMAP.md) · [Eight-brief comparison](maintenance/value-study/PHASE1-RESULTS.md) · [Detailed project reference](REFERENCE.md) · [Notices and credits](REFERENCE.md#notes-and-credits)

Feedback and ideas: [Jon Gosier](mailto:jon@filmhedge.com). Original work is Apache-2.0; fonts and libraries retain their own licenses and attribution. See [LICENSE](LICENSE).
