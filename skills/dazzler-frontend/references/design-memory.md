# Local design memory

Work in the authorized local project root. Infer the task, medium, changes and observable roles yourself. No interview, account or external service is needed. Preserve the current brief, approved work, language, accessibility and all existing checks. Never add memory or research notes to the deliverable.

## Start in context

Run `node <skill>/scripts/workflow.mjs start task.json` from that root with a minimal local [task](agent-workflows.md). Use absolute helper paths. Workflow planning, Studio start and routing with a workflow read the same local hints. They never save. No record means ordinary design. An audit or small edit stays scoped. If local storage is unavailable, use current project evidence in this session. Keep moving.

**Continuing work.** Inspect the [design record](design-record.md), actual implementation and current brief first. Set direction to existing for continuation. Respect intentional consistency across a family. Use a [verified record](execution-levels.md) when available. Never infer approval from a generated file or a passing test.

For a verified approval use the SHA-256 of the designated source from [local discovery](persistent-systems.md) as the recorded revision and compare it with the current fingerprint. An unchanged approved record can seed a local hint on final assessment. The helper checks DESIGN.md, MASTER.md, design-system.json, tokens.css and components.json at the root, each up to 192 KiB. If both DESIGN.md and MASTER.md exist, or the authority is missing or uncertain, inspect the sources directly. Keep using the explicit record path for nested sources.

On return, compare the context since approval. Supply `changes` on the task when omitting the explicit record. Use the record's own changes field when present. An empty list means you checked and nothing changed. Omit it if uncertain. A local match plus confirmed context permits the usual reuse guidance. A language change, for instance, reopens type, layout and components and adds localization tests. Inspect changed sources and linked dependencies. A cache match can never grant approval or replace today's render.

**Original work.** Set direction to new. Explore independent concepts before consulting examples. Keep user and brand locks. In process, use `await projectMemory(projectRoot)` from scripts/design-memory.mjs as the third argument of `planWorkflow(task, privateInput, memory)`. Refresh it after changes. The pure two-argument helper has no disk access. Private prompt ranking compares unlocked axes within the strongest task fit. Never put private inputs, hypotheses or rankings in a file or command.

When using shell tools, compare actual rendered openings. Supply observed shapes in the existing [preview review](creative.md). For other media or an independent check use `workflow.mjs check-shape observed.json` with task and finalShape. Use short generic terms for what leads, how content is grouped and where the reader goes. Optionally add material and rhythm. Use consistent words for the same role. Two of the first three matching roles prompt inspection. Look again at the task and grouping. Keep the familiar solution when it works better. Only a tie between otherwise viable previews can turn on repetition. A missing match leaves originality unverified.

## Finish in the same root

Run `node <skill>/scripts/workflow.mjs assess evidence.json` after checking the final revision. Use the normal evidence report plus a top-level `finalShape` array for original work. For example, a chart could use `["exception","period","compare","line","aligned"]`. Describe only the observed result. The helper can also take the preferred reviewed shape at the same revision. Give each artifact a stable target and each revision a distinct ID. The in-process equivalent is `assessProject(evidence, projectRoot)`. The pure assessEvidence helper never saves.

Only complete, passing, substantial assessments qualify. Skip drafts, unresolved comparisons, audits, small edits and one-offs. Never manufacture evidence to populate memory. Only a confirmed unchanged record can enter continuity. An original result contributes only an exploration fingerprint. Repeating an assessment does not add another entry for the same retained target revision.

## Boundaries

The helper keeps at most twelve recent structures per project across media. Comparisons stay within the same medium and activity. One separate source fingerprint per medium can survive history rotation. The local file (limited to 16 KiB) in `.dazzler-local` stores schema metadata, medium identifiers and fingerprints. It contains no prompt, proposed direction, copy, ratings, filenames or render evidence. Hashes can reveal repeated choices and do not provide secrecy. Treat this folder as private. A nested ignore file excludes it from ordinary Git additions. Exclude it from exports, sync and deployment too.

Set `DAZZLER_MEMORY=off` for a no-storage run or when the user opts out. Use that mode for shared, synchronized, remote, ambiguous or sensitive folders unless local retention there is authorized. Never store memory in the skill. Linked, malformed, copied or busy storage cannot replace a valid result. Leave it alone and continue with project evidence. Memory is expendable. To reset, the owner can move the local cache directory aside with tools idle. Keep authoritative sources intact.
