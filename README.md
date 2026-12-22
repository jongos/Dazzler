![Dazzler](docs/assets/dazzler-banner.svg)

# Dazzler

**What should someone see first?** A dispatcher needs the overdue repair. A board member needs the decision. A reader might be looking for a book or a seat at tonight’s reading.

Dazzler is a design skill for AI agents. Give it the task, your content and any rules it needs to keep. It helps your agent design a website, app, document or slide deck and check the result in the format people will use.

[Try the interactive field guide](https://jongos.github.io/Dazzler/) · [Browse 30 examples](https://jongos.github.io/Dazzler/#templates) · [Choose your agent](platforms/README.md)

## Install Dazzler

With Node.js 22.20 or later, run the installer and choose your agent.

```sh
npx skills add jongos/Dazzler --skill dazzler-frontend
```

In Codex, try this on an existing project.

```text
Use $dazzler-frontend to improve our dispatch screen. At shift change,
dispatchers need to spot overdue repairs and reassign them quickly.
Keep our table component, brand colors and technicians’ full names.
```

That last line changes the design. If a name won’t fit on a phone, the agent can put the technician on a second line. If reassignment fails, the dispatcher should still see who owns the repair and how to retry.

**Working from source?** This checkout contains **0.32.8**. The installer follows the default branch. The [published downloads](https://github.com/jongos/Dazzler/releases/tag/v0.32.6), Claude marketplace and pinned Gemini command use **0.32.6**. See [installation and rollback](maintenance/ONBOARDING.md).

## See What Changes With the Task

| Decide whether to launch | Explain a repair campaign | Take a coffee order |
| --- | --- | --- |
| [![Harbor Exchange decision memo](docs/templates/previews/docx-professional.jpg)](https://jongos.github.io/Dazzler/templates/docx/preview-professional.html) | [![Second Life repair campaign](docs/templates/previews/html-marketing.jpg)](https://jongos.github.io/Dazzler/templates/html/marketing.html) | [![At the Coffee Counter ordering interface](docs/templates/previews/restaurant-cafe.jpg)](https://jongos.github.io/Dazzler/templates/ui/restaurant-cafe/index.html) |
| [Preview the Word document](https://jongos.github.io/Dazzler/templates/docx/preview-professional.html) | [Read the web page](https://jongos.github.io/Dazzler/templates/html/marketing.html) | [Try the interface](https://jongos.github.io/Dazzler/templates/ui/restaurant-cafe/index.html) |

The gallery uses fictional content from an earlier edition. In the [bookshop demo](https://jongos.github.io/Dazzler/#title), switch between new arrivals and author night to see how a different goal changes the same homepage.

## Give Your Agent as Much Direction as You Want

- **Start fresh.** Describe the audience and the action that matters. Dazzler considers different ways to do the job before it chooses the layout, type, color and imagery. The current source can preview alternative type and color treatments for new standalone HTML without overwriting the original.
- **Improve existing work.** Name what needs fixing and what must stay. For a crowded form, that might mean regrouping fields while keeping the approved components and wording.
- **Get a second opinion.** Ask for a review without edits. With a browser, the agent can check narrow screens, long labels, keyboard focus and error states. For a report, ask it to inspect page breaks and chart labels in the exported file. It should tell you which checks it couldn’t run.

[Build a prompt](https://jongos.github.io/Dazzler/#control) · [Principles of Design (Word)](Principles%20of%20Design.docx) · [Roadmap](maintenance/ROADMAP.md) · [Creative range study](maintenance/CREATIVE-RANGE.md) · [Project reference](REFERENCE.md)

Send feedback, feature requests and ideas to Dazzler’s creator, [Jon Gosier](mailto:jon@filmhedge.com).

## What Shaped Dazzler

- **[Frontend Design](https://github.com/davila7/claude-code-templates/tree/main/cli-tool/components/skills/creative-design/frontend-design)** by davila7 shaped how Dazzler uses type, color and composition to give each project a distinct identity.
- **[Frontend Design Deslop](https://github.com/samber/cc-skills/tree/f866b800353719270a9ea101a41c5e2a2618d460/skills/frontend-design-deslop)** by Samuel Berthe informed how Dazzler starts with the user’s task and questions generic layouts.
- **[Impeccable](https://github.com/pbakaus/impeccable)** by Paul Bakaus inspired Dazzler’s approach to showing design problems in context and checking repairs.
- **[Style Science](https://github.com/jongos/style-science)** by Jon Gosier contributed design recipes and tools for checking measurable requirements.

Dazzler’s original work uses [Apache 2.0](LICENSE). See [adaptation history](skills/dazzler-frontend/PROVENANCE.md) and [third-party notices](THIRD_PARTY_NOTICES.md) for the full credits and licenses.
