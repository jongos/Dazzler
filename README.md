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

**Current source · 0.32.7** includes task-based routing, selective reuse of approved decisions, structural comparison and rendered checks. For new standalone HTML, Dazzler can preview alternative type and color treatments without overwriting the original. The repository installer below follows the current branch.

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

## Further Reading

[Principles of Design (Word)](Principles%20of%20Design.docx) · [Roadmap](maintenance/ROADMAP.md) · [Creative range study](maintenance/CREATIVE-RANGE.md) · [Project reference](REFERENCE.md)

Created by [Jon Gosier](mailto:jon@filmhedge.com). Feedback, feature requests and ideas are welcome.

## What Shaped Dazzler

In order of influence on Dazzler’s design process, from its original premise to how it reviews finished work.

1. **[Frontend Design](https://github.com/davila7/claude-code-templates/tree/main/cli-tool/components/skills/creative-design/frontend-design)** by davila7. Dazzler began with this skill’s insistence on a distinct visual direction, expressed through type, color and composition.
2. **[Frontend Design Deslop](https://github.com/samber/cc-skills/tree/f866b800353719270a9ea101a41c5e2a2618d460/skills/frontend-design-deslop)** by Samuel Berthe. Its framework shaped how Dazzler starts with the user’s task, questions generic layouts and audits the result.
3. **[Style Science](https://github.com/jongos/style-science)** by Jon Gosier. Its design recipes and verification tools help Dazzler explore starting points and check the result against measurable requirements.
4. **[Impeccable](https://github.com/pbakaus/impeccable)** by Paul Bakaus. Its approach to critique shaped how Dazzler points to a problem on the page, guides a repair and checks the revision.

Dazzler’s original work uses [Apache 2.0](LICENSE). See [adaptation history](skills/dazzler-frontend/PROVENANCE.md) and [third-party notices](THIRD_PARTY_NOTICES.md) for the full credits and licenses.
