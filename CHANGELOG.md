# Developer change notes

## 2026-12-24 — Portable comparison preparation (maintenance only)

**Changed** New comparison prompts locate the snapshot and fonts relative to each trial. Host skill exclusions are discovered at execution using the current home and any configured Codex home. Previously prepared plans keep their explicit exclusions.

**Added** Tests for a relocated study and isolated user profiles with spaces.

**Why** Trial preparation and execution may happen under different profiles. A local activation review now identifies its scope.

**Validation** Offline comparison tests, release validation and preserved gallery checks. No signed-in trials or gallery changes.

## 2026-12-23 — 0.33.1: Structural verification (unreleased)

**Changed** Substantial work checks the same task, facts, changed content and final hierarchy across media. For standalone HTML put the selected opening first in --finish. Locked and audit workflows retain their edit boundaries.

**Added** Local monochrome diagrams, comparisons by width, action and fact checks, temporary content changes, bounded repair trials and a repeatable report and recovery experiment.

**Why** Two previews can differ in styling while sharing the same structure. A clean final render can hide a lost action or a return to the alternate layout.

**Validation** See [E.14 verification](maintenance/value-study/E14.md) for matched fixtures, recovery checks and limits.

### E.14 feedback navigation

**Changed** Await navigation to the exact finding selected by keyboard in the browser review test.

**Added** Verify a target exists after navigation and allow the same check with installed Chrome.

**Why** An immediate URL assertion raced the browser's fragment update on Linux.

**Validation** Run the offline review fixture at desktop and mobile sizes and verify keyboard activation without changing report behavior.

### E.14 browser verification

**Changed** Run the structural fixtures on the Windows Node 22 runner using installed Chrome.

**Added** A dedicated step for the paired checks and report mutations. Linux still runs the existing browser suite.

**Why** The hosted Linux runner denied the Chromium sandbox at launch. Preserve sandboxing and keep the same assertions.

**Validation** The two structural commands passed locally with sandboxed Chrome. Check the full Windows and Linux matrix on push.

## 2026-12-23 — 0.33.0: Project design memory (unreleased)

### Checkpoint verification

**Changed** Use the native canonical temporary path for Windows memory tests and a fully intercepted offline origin for the editor fixture.

**Added** Verify bundled font loading and saved storage both before and after reload. Seed the prior draft once.

**Why** Short temporary names and file URL storage partitions vary between runners. Keep the project path guards and the original editor unchanged.

**Validation** Run the design memory suite and all six available, denied and quota recovery cases. Check both Windows runners and Linux Chromium in CI.

**Changed** Apply the existing continuity and exploration rules across local visits. Stronger task fit, brand requirements and explicit constraints retain priority.

**Added** A project-scoped cache of recent structural fingerprints and separate source matches for verified approvals. Final assessments can update it automatically. Memory can be disabled for individual runs.

**Why** Hosts previously had to resupply history. Treating every implementation as approved would preserve mistakes and discourage useful exploration.

**Validation** See the [matched local comparison](maintenance/value-study/E13.md) for replay, isolation and packaging checks. Synthetic reviews exercise decisions, not visual preference.

## 2026-12-23 — 0.32.9: Automatic execution (unreleased)

**Changed** Share the plan across routing, Studio and verification. Load guidance by task. Compare scoped corrections against the approved baseline and keep the full review for new designs.

**Added** Preview and evidence regression tests, a matched workflow probe, shared trace processing, repetition-aware progress and an optional storage budget. A separate Codex Core prototype omits examples. Standard packages keep them.

**Why** Small edits lost specialist instructions. Some original designs received contradictory preview requirements. Trial preparation also retained a duplicate skill.

**Validation** [Local comparison](maintenance/value-study/E12-1.md) found 27% fewer initial instruction bytes. All 24 token outputs and 40 check lists matched the earlier development build. The local suites passed 206 Node tests and 120 Python tests with one Windows symlink skip. No fresh generation or visual preference study ran.

### 2026-12-22 — Localization and interrupted work

**Changed** Route language and save risks to named checks within the existing review workflow. Consolidate planning in the active roadmap. Published downloads remain at 0.32.8.

**Added** Mixed-script, translation, persistence and recovery guidance, evidence checks and browser tests for the existing local editor.

**Why** A translated action can become unusable, and a failed or ambiguous save can cost someone work. Local storage success cannot establish remote persistence.

**Validation** All 202 Node tests and 116 Python tests passed. Windows skipped one symlink test. Six Chrome scenarios checked keyboard saving, mixed-script input, translated label fit, storage denial, quota failure and retry at 320 and 1440 pixels. All ten ZIPs passed and the 554 gallery files were unchanged. Remote persistence, conflict handling and translation quality still need target-specific verification.

## 2026-12-22 — Publish the 0.32.8 installation links

**Changed** Point the README, field guide, setup instructions and platform guides to the verified 0.32.8 downloads.

**Added** A refreshed release inventory for all 16 files.

**Why** Users should get the same build whether they follow the guide, download a ZIP or use the Claude marketplace.

**Validation** Verified the release tag, 16 asset digests, published Claude plugin, guide interactions and install links. Confirmed the gallery is unchanged.

## 2026-12-22 — 0.32.8: Conceptual divergence

**Changed** Substantial new work compares ways to accomplish the task before choosing a visual treatment. Documents explore reading paths, decks explore how the argument unfolds, and charts and illustrations explore how viewers follow relationships. Existing projects and small edits retain their scope.

**Added** Automatic guidance and a private in-process selector compare task coverage and structure before developing three directions. The selector can group the same evidence differently across formats while preserving qualifications and respecting locked order. It flags shuffling intact groups without changing their organizing principle.

**Why** Reordering blocks or applying different styling can leave the reader doing exactly the same work. Give stronger task fit priority over novelty.

**Validation** All 200 Node tests passed with Chrome. Python passed 116 tests and skipped one Windows symlink check. Verified all ten temporary archives, runtime integrity, links and 554 preserved gallery files. Reviewed synthetic HTML, DOCX and PPTX print renders for coverage and page count. Native exports retained the facts but were visually sparse. Visual preference remains unmeasured.

## 2026-12-22 — Release packaging for 0.32.8

**Changed** Match download links, source tags and installer arguments to the version inside each archive. Keep the marketplace digest tied to the exact Claude plugin build.

**Added** Archive checks cover versioned links and commands. The Windows offline kit includes release metadata, gallery preservation evidence, linked documentation and three test fixtures.

**Why** An install guide could otherwise send someone back to an older release, and an offline restore could lack the inputs needed to run tests.

**Validation** Checked the packaged guides, installer behavior, marketplace hash and offline restore against the release candidate.

## Interactive field guide and README · 2026-12-22

**Changed** The field guide shows how one bookshop can lead with new arrivals or an author event. The README puts installation, a dispatch example and three linked previews near the top.

**Added** Switching the storefront changes its sample brief. Agent selection updates prompts and setup instructions. Visitors can copy commands, build slide briefs and clear gallery filters.

**Why** Readers can see how a task changes the layout and take a matching brief into their agent.

**Validation** Checked the storefront switch, keyboard controls, clipboard fallback, all 30 images, mobile reflow, enlarged text, automated accessibility and the four-page print layout. Verified local links and the preserved gallery.

## Public acknowledgments · 2026-12-22

**Changed** The README and field guide now acknowledge the same four projects alphabetically, with a short description of each contribution.

**Added** None.

**Why** The credits explain which work shaped Dazzler without implying a ranking.

**Validation** Compared both lists and checked the field guide at mobile and desktop widths. Verified local links, release metadata and gallery preservation.

## Design workflow and public credits · 2026-12-22

**Changed** The README and field guide rank four influences by their role in the core design process. Detailed adaptation records, author credits and license files stay intact. Restored the invocation example used to generate the standalone and plugin commands for Claude.

**Added** The public reading list now links to the illustrated methodology and the creative range study. This source update brings together editorial planning, independent directions, local controls, rendered checks and font trials.

**Why** Readers should be able to trace the ideas behind Dazzler without confusing companion projects or bundled dependencies with the design method.

**Validation** The Chrome-enabled suite passed 190 JavaScript tests. Python passed 113 tests with four skips. Runtime integrity, font, release metadata and local link checks passed. All 554 protected files matched the gallery inventory. The creative range study distinguishes ordinary runs from separate typography trials.

## E.11 · 2026-12-22

**Changed** New directions start from the actual task before consulting examples. Verify structure, visible color and rendered type separately. Recheck source hashes after rendering and keep failed previews out of delivery.

**Added** Local palette and type exploration, licensed single-file embedding and a reversible treatment trial for eligible new HTML pairs. Existing or constrained designs use the locked path.

**Why** Every completed recommendation run consulted the helpers, yet none embedded a face. A rendered alternative makes it possible to judge the actual lettering, palette and hierarchy.

**Validation** Eight synthetic briefs across four conditions and a separate eight-pair replay. See [the evidence and limits](maintenance/CREATIVE-RANGE.md). Templates and thumbnails unchanged.

## E.10 · 2026-12-22

**Changed** New UI work separates reading effort from spacing. Compare information structure before polishing. Recheck the task after removing editable repetition.

**Added** Offline copy observations, optional communication settings, local checks for lettering over art, and a combined preview and final verification record. Incomplete paired commands identify the missing comparison.

**Why** A functional screen can still repeat instructions, obscure a title or put a fee below the booking action.

**Validation** Six synthetic tasks across three conditions, two recovery runs, browser regressions and an earlier headline replay. See the roadmap for results and limits. Public gallery unchanged.

## E.9 · 2026-12-22

**Changed** Keep design decisions and verification local by default. Separate required facts and interactions from creative choices. Check the first task, visual hierarchy and content relationships after repairs.

**Added** Paired HTML checks can try one isolated heading or mobile slide correction per eligible preview and rerender it. Mirrored openings trigger review. Locked work skips automatic edits. Users who ask to participate can shape the brief or export type, density and motion preferences from an offline dashboard.

**Why** A narrower title or a smaller canvas can hide a failed composition. Verify readability and preserve the idea without making users manage the process.

## E.8 · 2026-12-21

**Changed** Standalone review directs agents to measured repair options for unlocked display type and mobile slides.

**Added** Non-overwriting candidate exports for six-width heading fitting and screen-only reflow of simple slide decks. Keep the original until the candidate passes visual and functional review.

**Why** Negative tracking and inherited punctuation margins caused a heading to spill. Fixed mobile slide widths introduced horizontal scrolling after collision repairs.

**Validation** Replayed the printmaking page at six widths, ran 30 matched four-way briefs and separately replayed flagged examples. Tested 175 JavaScript cases and 110 Python cases with four skips. See the roadmap for remaining limitations.

## E.7 · 2026-12-21

**Changed** Every invocation starts with fresh private direction. Continuing work reconstructs the current revision and isolates the requested change.

**Added** An in-memory selector checks three independent proposals, screens constraint conflicts and near-duplicates, and favors distinct relationships within the allowed scope. The normal CLI accepts no private brief.

**Why** Keep creative exploration upstream of rendering without adding prompt files or user decisions.

**Validation** Checked three-way selection across five media, locked axes, constraints, continuity and serialization. Two ordinary invocations exercised the private guidance. Hidden ideation cannot be audited from public output.

## E.6 · 2026-12-21

**Changed** Paired review shares a browser with isolated contexts and concurrent widths. Compact direction now includes the concept, treatment and asset guidance.

**Added** Original-work mode requires two previews and a capture destination. Each candidate reports repair needs. Structural repetition stays visible alongside technical findings. The slide review flags text scaled too small for practical reading.

**Why** A clean alternative could distract from a defective render, and shrinking slides could hide collisions without making the text readable.

**Validation** Four matched briefs, two follow-ups, fixed-pair timing, mobile slide replay and regression tests. See the roadmap for limitations.

## Ordinary Skill Review

One command screens standalone HTML, compares alternate openings and optionally saves the measured views. First-screen text and later slide checks flag likely legibility problems. Review the images before dismissing a warning. The checks cannot certify readability or visual quality.

## Paired Design Review

Quick start exposes contrasting openings and repetition guidance. The verify command renders standalone previews and holds potential structural repeats, incomplete checks and defects for review. A weak top priority cannot win on secondary strengths.

## Experience Validation

The probe now distinguishes visible controls from main-region controls, estimates surfaces by viewport majority and marks incomplete coverage. Rebuild prior signatures before comparing revisions.

## Experience Review

Substantial tasks now carry an attention order, provisional tone and disclosure guidance. The browser probe reports visible complexity and possible grouping errors. Compare observed journeys with safeguards intact. See [Principles of Design](Principles%20of%20Design.docx) for the illustrated methodology.

## Rendered Proof

Added an offline standalone HTML probe for contrast, overflow, task placement, repeated compositions and Chrome print page counts. Shortened initial guidance and added explicit repair and recheck steps after earlier print and contrast failures. Results still need independent visual review.

## Editorial Planning

Reports and decks can share one decision, evidence, qualifications and identity while using different reading and speaking sequences. The planner recommends a display based on the question and available values. Reviews and limited edits preserve the existing order. Native output still requires rendering and inspection.

## 2026-12-18 — Field Guide Edition 14

**Changed:** The README and landing page explain task-led design, focused edits and the difference between current source and published downloads.

**Added:** A roadmap covering editorial work, independent review, comparative testing and the gallery refresh.

**Why:** Help users choose an installation and understand which capabilities are available today.

**Validation:** Field guide browser checks, live download checks, local links and all 554 protected asset hashes passed.

## 2026-12-18 — Phase B, creative direction

**Changed:** Substantial new compositions use subject, task, audience and available material to compare two organizing relationships. Approved compositions, small edits and read-only reviews retain their boundaries.

**Added:** Creative planning, project-scoped repetition checks, task-specific priorities, asset guidance and conditional selection from host-reported preview evidence.

**Why:** Surface treatment alone cannot establish variety. Protect required tasks and accessibility before comparing expressive fit. No winning concept is inferred from a clean automated scan.

**Validation:** 153 JavaScript tests passed. Python ran 114 tests with four skips and no failures. All 554 protected files match. Synthetic fixtures exercise selection logic without claiming a human preference or rerunning the baseline.

## 2026-12-18 — Phase A, proportionate execution

**Changed:** Start with the primary task. Infer quick, standard, art-directed or production effort. Keep full verification coverage and read-only boundaries.

**Added:** Workflow start lists initial and optional references. Matching approved project records permit selective reuse. New directions and mismatches require inspection. Run `node tools/measure_workflow.mjs` for eight reading-budget fixtures.

**Why:** A targeted edit should preserve working decisions without repeating broad discovery. Host agents still interpret the brief and verify record identity.

**Validation:** 150 JS tests passed. Python ran 114 tests with four skips and no failures. All 554 protected files match. Initial guidance totaled 149,601 versus 539,848 normalized bytes for full reference lists. This static comparison excludes subsequent reads and does not measure token savings, elapsed time or implicit activation.

## 2026-12-18 — Review evidence and maintenance

**Changed:** Reviews distinguish observations, proposed repairs, verified outcomes and reasons. Prefer project design sources. Updated Brotli and pinned current GitHub actions. The release lookup uses the workflow read token without forwarding it on redirects after an anonymous API rate-limit failure.

**Added:** Adapted source checks and maintenance drift checks from PR #58. Ordinary action labels use 4.5:1. Missing measurements cannot establish a pass. Added an introductory example from #51 and linked the existing comparison evidence for #46.

**Why:** Give reviewers actionable evidence when rendering is unavailable and preserve the distinction between design judgment and externally testable requirements.

**Validation:** 147 Node tests passed. Python ran 114 tests with four skips and no failures. Local provenance, 1,737 runtime files, 554 protected files and 206 linked documents passed. Direct Python pins passed pip-audit. Hosted generation and Claude upload remain unverified.

## 2026-12-18 — Install accuracy and maintenance dependencies

**Changed:** Public guides target the verified 0.32.6 downloads. The field guide identifies source 0.32.7. Packaged installer examples use the archive version. Updated @google/design.md to 0.5.0, Zod to 4.6.7 and source-map-js to 1.3.0.

**Added:** Checks for stale field guide labels and mismatched installer versions in extracted packages.

**Why:** A valid older download could pass link checks yet leave users behind or cause the installer to reject a newer package. The previous maintenance dependencies also carried high-severity advisories.

**Validation:** npm audit reported zero vulnerabilities. All 144 JavaScript tests passed. Python ran 114 tests with four skips and no failures. Live asset links, 204 local documents and 554 preserved files passed verification.

## 2026-11-08 — 0.32.7: Preserve the Published Archive Pin

**Changed:** Advanced source package/manifests to 0.32.7 and bound the approved gallery-preservation record to that source version. The published 0.32.6 Claude marketplace URL and checksum remain unchanged.

**Added:** None.

**Why:** Source-push CI compared the changed guidance archive with the already-published 0.32.6 archive because both used the same version. A separate unreleased source version lets the existing gate verify the published bytes without weakening validation or changing a released artifact.

**Validation:** All 144 Node tests, 113 Python tests and ten platform archive checks passed again. Release metadata and the 554-file preservation gate passed. The existing CI marketplace command successfully downloaded and verified the published 0.32.6 archive against its unchanged checksum. No release, published-archive replacement, local installation or gallery change was performed.

## 2026-11-08 — Color Appearance Guidance

**Changed:** The skill entrypoint and automatic color workflow now route to source-backed appearance guidance. Keep color-space identity, perceptual structure and accessibility separate; preserve profiles, choose linear-light versus perceptual operations deliberately, budget chroma by output gamut and validate final exported/composited pairs. Existing opaque-sRGB helper behavior and dependency versions are unchanged.

**Added:** An appearance-math reference, six mathematical/routing regression tests and five explicitly unrun behavioral review briefs. Source notes distinguish Apple's 2025 spectral study from its 2026 calibration overview and prohibit invented CMF curves, display corrections and universal matching claims.

**Why:** Incorporate useful color theory and mathematics from Apple's research without pretending Dazzler can calibrate or optimize displays. This is a guidance-only source update, not a new color engine or published release.

**Validation:** All 144 Node tests and 113 Python tests passed, including six new mathematical/routing tests. Prettier, Black, release metadata, 204-file local-link checks, 1,733-file integrity, font validation and all ten platform archives passed. Independent source/math review found no required corrections. All 554 protected assets match the prior inventory; gallery preservation was renewed after explicit owner approval for this source update. No real-host behavioral evaluation, display measurement, browser/Office visual comparison, local installation or release is claimed. Scope: authorized source commit/push with the existing gallery unchanged.

## 2026-11-01 — 0.32.6: Executed Review and Visible Findings

**Changed:** Web review uses the existing workflow planner and browser scanner through one source-revision-bound command. Audit reports expose numbered capture locations and repair guidance while preserving read-only intent and existing design rules.

**Added:** A local feedback page, before/after source hashes, blocked/stale records, explicit remaining review checks and regression tests. Impeccable is credited for workflow inspiration; no upstream implementation is imported.

**Why:** Make actual check execution and observed problems visible without presenting a clean scan as design approval.

**Validation:** See maintenance/REVIEW-LOOP-0326.md for actual results and limitations. Templates and thumbnails are preserved under renewed owner authorization. Source-push CI verifies the published marketplace archive separately from tag-only candidate matching, so unreleased source does not advertise a nonexistent download. Release preparation pins the exact 0.32.6 archive. CI verifies a matching candidate locally before publication and verifies older advertised archives online; the published archive is checked again after release.

## 2026-10-30 — 0.32.5: Release-Check Correction

**Changed:** Gallery and marketplace release checks now run on ordinary pushes. The marketplace points to the published 0.32.5 archive. The immutable 0.32.5 tag is unchanged.

**Added:** A version/runtime-bound owner preservation record with complete asset hashes and negative regression tests.

**Why:** The original commit CI skipped tag-only gates. Preserved 0.32.0 gallery evidence failed the fresh-gallery gate at publication; this correction verifies preservation without pretending regeneration occurred.

**Validation:** Seven targeted tests passed, including fresh-gallery and preservation rejection cases; both release gates pass locally. Remote CI reports the correction separately from the historical failed tag run. Templates and thumbnails are unchanged.

## 2026-10-30 — 0.32.5: Local issue remediation (unreleased)

**Changed:** Public install links use the verified published release independently of the source version. Read-only plans omit component selection; scanner and assessor apply the same 60ch body rule without rounding away failures.

**Added:** Published-release metadata, online tag/asset validation and regression coverage. Dependency advisory exposure is assessed separately from a verified fix.

**Why:** Prevent broken installs, review-driven writes and contradictory measured findings. Preserve design rules, templates and thumbnails.

**Validation:** Local checks and remaining gates are recorded in maintenance/ISSUE-REMEDIATION-20261030.md. Source commit/push and local installation authorized separately; no release publication or issue closure.

## 2026-10-27 — 0.32.4: Context-Aware Component Foundations (unreleased)

**Changed:** Substantial interface plans now route to a component-foundation workflow. Existing systems and native HTML take precedence; richer React work chooses among source components, direct primitives and internationalized interaction components without imposing their styling defaults.

**Added:** Scoped selection guidance, a routing regression test and a bounded local comparison report covering three foundations, two visual directions and desktop/mobile tasks. External UI libraries remain optional project dependencies, outside the skill package.

**Why:** Reusable controls should improve implementation consistency without deciding Dazzler's visual direction. Rendered testing exposed CSS reset and dialog-positioning integration risks that package reputation alone would miss.

**Validation:** The local browser matrix exercised 144 checks across 12 cases with zero final axe findings or page exceptions. Full source and package validation results are recorded in the [component-foundation trial report](maintenance/COMPONENT-FOUNDATION-TRIAL.md). Existing design rules, templates, assets and thumbnails are protected by a pre/post hash inventory. Trial validation did not publish a release, deploy or replace an installed skill.

## 2026-10-25 — 0.32.3: Preserve density constraints across contexts (unreleased)

**Changed:** Composition contexts inherit explicit workflow density preferences and locks, including nested regions, while keeping viewport-specific observations separate. Unknown composition context no longer allocates an optional candidate round.

**Added:** Regression coverage for task contracts across all four media, supporting-task retention, density precedence, preserved scopes, refinement bounds and malformed inputs.

**Why:** Validation of 0.32.2 reproduced context recommendations that contradicted shared locks and preferences, plus premature refinement budgets for uninterpreted tasks.

**Validation:** All 133 Node tests passed; 108 Python tests ran successfully with one optional skip. Source integrity, release metadata, formatting, 198 local documentation links and all ten platform archives passed. All 489 protected files match their pre-work hashes. Stale installation-version references and the download label were aligned with this unpublished patch. Existing design rules, templates and thumbnails are preserved. Source shipment and managed local update authorized after validation; no baseline comparison or public release.

## 2026-10-24 - 0.32.2: Keep task coverage ahead of polish

**Changed:** Composition planning carries explicit task goals and completion conditions alongside constraints, suggests structures per task, and routes required-task reconciliation through the workflow.

**Added:** Optional bounded task contracts and separate density contexts using existing density logic; a refinement budget prioritizes required behavior and hierarchy before optional polish. Execution guidance documents input fields and medium-specific decisions.

**Why:** Stronger visual identity must not drop supporting tasks or copy desktop spacing choices onto other contexts. Optional refinement needs a stopping point.

**Validation:** Source diff inspected only. Tests, runtime checks and comparison runs were not performed at the user's request. The Codex installation package was assembled without regenerating assets. Existing design rules, templates and thumbnails were not edited. Scope: source push and managed local update; no public release.

## 2026-10-24 — 0.32.1: Carry design decisions into reviewed output

**Changed:** Substantial-design planning now calls for medium-specific native slices and separate correctness, task-support, craft and distinctiveness judgments. Existing style rules and small-edit behavior remain intact.

**Added:** An offline review-bundle helper binds source dependencies and captures to SHA-256 digests, detects later changes, and validates judgment evidence references. Execution guidance covers content-specific representations, realistic fixtures and task placement across states.

**Why:** Working controls and clean renders did not establish strong design. Weak structural alternatives and stale contact sheets made the earlier specimens less useful as evidence.

**Validation:** 129 Node tests passed; 104 Python tests passed; four optional tests were skipped. Release metadata, links, integrity and platform-package validation passed. Four separate synthetic specimens were rendered and exercised, including mobile task placement and native edit stress. Protected template and design-rule hashes are unchanged. Scope: source push and local installation only; no gallery regeneration, baseline comparison or release.

## 2026-10-24 — Source Push and Local Skill Update

**Changed:** Integrated the rendered-review, native-editing and task-led composition work onto the current remote without changing its gallery. Applied formatting-only fixes to six existing gallery maintenance files for CI.

**Added:** Six existing synthetic comparison captures accompany the published review so its evidence links resolve outside the author workspace.

**Why:** Ship the tested implementation and make the local Codex installation match it while preserving unfinished work in the original checkout.

**Validation:** 126 JavaScript tests and 108 Python tests (four optional skips) passed; local documentation links and release metadata pass. Template and thumbnail paths have no diff from the remote base. This source update is not a tagged release; the published marketplace pointer remains unchanged. CI checks that published archive pin on release tags, while source pushes still build and validate all packages.

## 2026-10-24 — Context-Driven Composition (Unreleased 0.32.0)

**Changed:** Art direction now connects reader activity to composition, format-specific craft and a final editing pass. Brand, explicit constraints, established systems and existing density/type/color rules remain authoritative.

**Added:** Optional composition context in workflow plans; two unranked organizing relationships for interpreted tasks across websites, apps, documents and slides. Missing context remains unresolved; small edits, accepted systems and audits suppress new alternatives. Slide guidance addresses narrative pacing and evidence beyond the opener.

**Why:** Existing creative principles did not consistently translate task context into structural choices. The planner supports agent judgment without imposing palettes, grids, industry styles or an aesthetic score.

**Validation:** All 126 JavaScript tests passed; 108 Python tests ran successfully with four optional skips. The slide workflow CLI, runtime integrity and release-version checks passed. Protected inventories confirm unchanged templates, thumbnails and core design rules. Comparative quality evaluation remains deferred at the user's direction.

## 2026-10-24 — 0.32.0: Rendered Decisions and Native Editing

**Changed:** Substantial new designs compare two focused rendered structures and assess primary-task placement; small fixes and approved compositions retain their scope. Host review checks are reused before optional adapters. Existing design rules, brand locks and density preferences remain authoritative.

**Added:** A dependency-free Playwright-page probe, bounded native Office inspection, editable PowerPoint charts with embedded data, fresh paired briefs, repeated-run preparation and neutral human-review packs. Native Word guidance keeps source tables and regeneration explicit when linked charts are unavailable.

**Why:** The eight-brief pilot showed useful contrast and dispatch improvements but little consistent creative advantage and 29% longer generation. Changes target those observed gaps without imposing compactness, color or novelty.

**Validation:** 123 JavaScript tests passed; 108 Python tests ran with four optional skips. All three native Office tests passed in the Office-capable runtime. Real browser and independent chart renders passed. Nine skill/plugin archives and the unchanged 30-template archive passed isolated package validation. Human preference and the fresh repeated comparison remain pending; no superiority claim or gallery regeneration.

## 2026-10-24 — Comparison Progress Visibility

**Changed:** New runner invocations persist running/start/finish state and write manifests atomically. A resumed run preserves attempted trials.

**Added:** A live observer reports last activity, output presence, completed trials and review-ready pairs without disturbing an active legacy worker. Partial log lines are tolerated; unfinished or merely present artifacts never count as completed comparisons.

**Why:** The old manifest remained at not-run until a trial ended, obscuring active work.

**Validation:** Focused regression covers queued, running, finalizing and timeout states. Twelve focused tests pass. The observer completed at 16/16 trials and 8/8 pairs; completed informed-agent review is tracked separately from generation and human review. Independent review, resource totals and recommendations are recorded in maintenance/value-study/PHASE1-RESULTS.md. Frozen inputs, prompts and original outputs match their inventories; canonical design rules and gallery assets remain unchanged. Human preference testing remains pending.

## 2026-10-24 — Authorized Comparison Execution

**Changed:** The comparison runner supports the documented automatic-approval route with workspace-write sandboxing instead of rejecting approval-needed commands under `never`. Both arms use the same mode; attempted trials are preserved on resume.

**Added:** A preflight-gated runner verifying tool evidence, an actual write/read result and frozen inputs, plus regression checks for failed or unsupported preflight claims.

**Why:** The child host could authenticate but its commands were rejected. The approved preflight demonstrated that reviewed execution works without changing global policy or bypassing sandboxing.

**Validation:** Successful traced write/read and actual file verified. The new sixteen-trial run started with successful child command execution. Generation and comparative review are not yet complete. Design rules and gallery assets are unchanged.

## 2026-10-24 — Eight-Brief Comparison Preparation

**Changed:** Comparison preparation accepts a frozen skill source, alternate suite, shared fonts and native-format output requirements. Generation stops at an explicit preflight block.

**Added:** Eight synthetic briefs across websites, applications, Word/PDF and slides/PDF; a Git-revision snapshot preparer; protocol and focused regression checks.

**Why:** Test Dazzler against the same host on realistic, varied tasks without confusing gallery checks with comparative design evidence.

**Validation:** Seven focused tests pass. Sixteen trials were prepared against published revision 89895d0. The child-host file-write preflight was rejected by execution policy; no design trials ran and no quality conclusion is claimed. Skill and gallery inventories remain unchanged. No templates or thumbnails were regenerated.

## 2026-10-24 — 0.32.0: Refreshed Gallery and Version Alignment (Unreleased)

- **Changed:** Reauthored all 30 gallery examples around their fictional reader tasks, refreshed editable Word/PDF and HTML/UI artifacts, and aligned the package, template catalog and gallery manifest at 0.32.0. The client-review demo now keeps separate review state for Materials and Schedule. Updated the public gallery captions from the actual catalog while preserving the concise README and current field-guide layout.
- **Added:** New thumbnails and mobile previews, previous-gallery comparison evidence, recorded Hex Men review, Style Science observations, ten informed Longshot task replays, and a regression check rejecting a stale catalog version. Added reproducible authoring, rendering-check and assembly helpers for this gallery revision.
- **Why:** The 0.31.1 package still carried a 0.30.0 gallery manifest. Merely relabelling it would leave stale artifact and runtime evidence. The refreshed examples exercise current design guidance and retain important tasks, source data, local-only behavior and recovery paths.
- **Validation:** Gallery evidence validator passed for 30 examples. All 60 browser views passed heading, overflow and axe checks; ten interaction/recovery journeys passed. Ten native documents rendered to one page each and were visually inspected. Template structure/data/export tests (9), architecture tests (3), and gallery drift regression passed. Public gallery checks passed for 30 cards, four filters, desktop/mobile layouts and all linked examples/images. Package and final source validation are recorded in the gallery review.

## 2026-10-24 - Focused Marketing Copy

**Changed:** Removed repeated maturity labels and research disclaimers from the README and landing page. Kept purpose, uses, companion roles and operational instructions. Existing follow-up-review explanations remain intact.

**Added:** None.

**Why:** Keep project introductions focused on the work people can do.

**Validation:** Marketing phrase and local-link checks passed; desktop/mobile layout checked. Canonical skills, research references and repository visibility are unchanged. This is a copy-only update, not release certification.

## 2026-10-24 - Project Overviews and Companion Roles

**Changed:** README and landing-page copy lead with purpose, concrete uses and the distinct roles of the related projects. Existing visual designs and canonical skill behavior are preserved.

**Added:** Linked detailed reference documentation retains setup, research, credits and supporting records outside the overview. Companion links help readers choose the next relevant project.

**Why:** Keep first-time reading focused on what the project does and when to use it.

**Validation:** Local README/reference/site links and anchors checked. Desktop (1440px) and mobile (390px) browser views reviewed with no horizontal page overflow. The existing full-gallery release gate remains stale; this source-only editorial update does not certify a release. This is editorial/layout validation, not human efficacy testing.

## 2026-10-24 - Portable Documentation Privacy Cleanup

**Changed:** Replaced host-specific workflow locations with a configurable workflow-directory reference in the public guide and Grokbot documentation. Replaced a personal-path test literal with a general Windows user-directory regression check.

**Added:** No runtime features or dependencies.

**Why:** Published guidance and tests should not retain machine-specific user or host locations. Public author attribution remains intact.

**Validation:** Six maintenance tests and the guide JavaScript syntax check pass. Tracked-text privacy-pattern review and diff whitespace checks pass for this scope. The existing full-gallery release validator fails its release-version freshness check; this is a source-only privacy cleanup, not release certification. Gallery assets and canonical skill behavior are unchanged. Historical commits were inspected read-only and were not rewritten.

## 2026-10-23 — 0.31.1: Task-Led Density and Working Interfaces (Unreleased)

**Changed:** Automatic density now chooses a provisional current/tighter/balanced/roomier/mixed direction from actual tasks and region evidence. Structural space, information relationships, components and reading remain separate; no global CSS compression is introduced. Existing systems, explicit preferences, brand locks and accessibility constraints retain precedence. Rendered waste/crowding can revise the decision.

**Added:** Context-triggered guidance for coordinated views, operational state and expert settings, with named behavioral review cases and stable DZ-016–019 IDs. Dembrandt guidance is adapted with its pinned revision and MIT notice; no external runtime is added. Original synthetic fixtures exercise selection, filters, scoped persistence, partial failures and temporary versus saved settings. Platform editions inherit the canonical resources.

**Why:** Automatic density previously remained undecided, while generic component guidance did not fully cover cross-view state and professional workflows. The new decisions remain contextual and provisional; expert users do not imply compactness, and long content does not imply wasted space.

**Validation:** All 121 JavaScript tests pass. Synthetic browser scenarios cover shared selection, keyboard-focus retention, sorting/filtering, workspace isolation, reload/storage failures, partial bulk failure, invalid settings, zero/false persistence, temporary overrides and reset. Desktop/mobile/enlarged-text captures were inspected. Removing fixture wrapper waste moved the primary action up 94px without changing text or target size; this is not a design-quality benchmark. Earlier working-tree builds passed focused checks across ten archives (largest 22.32 MB unpacked). The isolated commit was separately rechecked with all 121 JavaScript tests, synthetic browser scenarios, integrity, version and links; the local full-catalog package is built from that snapshot. Source integrity covers 1,720 resources; links, version consistency and formatting pass. All 488 protected template/gallery files are byte-identical. Synthetic fixture captures are separate from the gallery. The full release/gallery freshness gate was not rerun or waived. This source push and local installation update exclude older uncommitted gallery work. Installation is built from the isolated committed source; the previous local skill is retained for recovery. No public release is published.

## 2026-10-23 — 0.31.0: Traceable Review Findings and Controlled Comparisons

**Changed:** Workflow plans and assessed checks carry permanent rule IDs. Detailed findings distinguish measured evidence from judgment, derive confidence from evidence support, and rank blocking/important/polish by user impact. Browser candidates retain compatibility fields while exposing rule IDs, pending impact review and explicit unsupported contrast coverage. Existing design rules, palettes and density choices are unchanged.

**Added:** A shared rule/threshold registry, validated finding-review helper, impact-based first-fix recommendation, focused unit/browser checks and CI wiring. A separate synthetic website/dashboard/print-document comparison protocol records prompts, frozen source, host settings, timing, usage and all attempts without reusing gallery templates.

**Why:** Addresses #50 and the corrected #48 without mistaking taste for standards: 24px AA targets include exception review; 44px enhanced guidance and Dazzler's 60ch body guidance remain distinct. #46 needs actual comparable outputs, not a curated gallery. The real-host pilot exposed policy-denied execution; the runner now stops on that condition instead of spending more trials.

**Validation:** The isolated commit snapshot passes all 117 JavaScript tests, four comparison-parser tests, the synthetic real-browser review check, runtime integrity and version checks. Earlier ten-archive validation covered the broader working tree; it is not a release certification for this narrower source commit. Runtime integrity covers 1,716 resources; source links and release-version checks pass. Entrypoint guidance was condensed after packaging caught the 8 KB limit; all host entrypoints are now below it. All ten distribution archives pass extracted-package validation (largest 22.30 MB unpacked); the Windows validator now decodes browser diagnostics as UTF-8. The missing-dependency check was rerun outside the checkout to avoid inheriting its development dependencies. All 488 template/gallery files remain byte-identical. Six host attempts produced zero eligible artifacts because execution policy blocked commands; no comparative design-quality claim or generation demo is made. Raw attempts are retained locally, with a sanitized report under `maintenance/value-study/`. #46 remains incomplete. The gallery freshness release gate remains stale after runtime changes; it was not bypassed or refreshed. This source-only push excludes older uncommitted gallery changes. No release or installation is included. The committed integrity inventory is sealed against the committed assets. Brief-led visual choices and default edge-case checks are included as dependencies of the current skill and workflow; existing design constraints remain intact.

## 2026-10-23 — Pending 0.31.0: Rendered Review Loop

**Changed:** Scoped implementation now explicitly cycles through rendering, observed repairs and final-revision rechecks. A reported render pass requires revision-matched views and no open findings; resolved findings require repair descriptions and recheck evidence. Older reports need actual review details before reassessment. Existing design rules and user/brand precedence are unchanged.

**Added:** A concise rendered-review reference, workflow routing, regression tests and project-record guidance distinguishing proposed, implemented and user-approved choices. References inform relationships without imposing a style or new global defaults.

**Why:** A generic evidence link did not show which rendered state was inspected or whether a repair was rechecked. Existing project records and component guidance already cover the remaining useful ideas, so no competing system was added.

**Validation:** All 112 JavaScript tests pass; runtime integrity passes for 1,713 resources. Release consistency, focused formatting and diff whitespace checks pass. All 488 template/gallery files are byte-identical to the pre-change inventory. Tests validate reported evidence, not screenshot truth or aesthetic quality. No templates, thumbnails, release archives or local installation were regenerated; no publication occurred. Remote fetch was unavailable because GitHub DNS resolution failed.

## 2026-10-18 — 0.30.1: Task-Led Density

**Changed:** Density is decided from the brief and rendered content, without assuming compact or spacious output. The explicit compact refinement removes structural waste before tuning local gaps, while preserving content, readable type, targets and layout constraints.

**Added:** A validated density planner with undecided automatic mode, tighter/roomier candidates, explicit choices and locked-layout handling; focused regression tests and skill guidance for viewport-height and print-space review.

**Why:** Uniform spacing scaling does not address oversized heroes, empty wrappers or unnecessary distance from primary tasks. Useful whitespace must remain available when it serves the brief.

**Validation:** All 110 JavaScript tests pass in the working tree; focused density tests verify neutral defaults, mixed evidence, explicit preferences, locks and invalid inputs. Templates and thumbnails were not regenerated. Earlier uncommitted gallery and policy work is excluded from this commit. Publication is not part of this update.

## 2026-10-11 — 0.30.0: Offline Design Checks and Reliable Exports

**Changed:** Updated the pinned Style Science consumer to published commit 1b28e8e6cb4572e4aafc7814b65de0f576cc5907. Added an optional Node 22 offline wrapper for capabilities, advisory evidence and measured comparisons; it never calls a provider or authorizes a change. Recipe data and brand precedence are unchanged. Archive restore now rejects aliases, device names, case collisions and file/parent conflicts before writing. Document exports reject malformed rows, retain single-row PowerPoint tables and preserve heading boundaries across HTML, Word and PowerPoint breaks.

**Added:** Thirty newly authored examples with editable native structure, themeable browser sources, exact fictional data and desktop/mobile review evidence. Refreshed the field guide and README gallery; its publisher now rejects a missing section rather than retaining stale captions. Regression fixtures cover hostile paths, malformed/empty/paginated tables, heading breaks, missing/stale model evidence, empty searches and repeated order clearing.

**Why:** Keep design checks grounded in available evidence, prevent silent export errors and demonstrate the current skill through a varied new gallery.

**Validation:** All 105 Node tests passed; 91 Python tests completed with one optional skip. Thirty gallery records passed freshness validation; ten Word files rendered as ten pages. Twenty browser examples passed heading, axe, overflow and applicable interaction checks at desktop/mobile widths. Field-guide/gallery checks, 121 browser font loads, font inventory, pinned-source verification, runtime integrity, links and formatting passed. All host archives are below 24 MB compressed and unpacked. Package extraction and offline restore are verified during shipment. Visual judgments remain agent observations; native pagination and actual host-upload acceptance remain host-dependent.

## 2026-10-08 — 0.29.0: Reproducible Recipes and a New Gallery

**Changed:** Re-imported the byte-identical recipe payload from the public source commit and retained customer-confirmed permission qualifications. Re-authored the full gallery from task-specific briefs with current Dazzler guidance. Earlier maintenance fixes remain in commit 96665da.

**Added:** New gallery prompts, native and browser renders, comparative review evidence, and public source provenance.

**Why:** Resolve the publication boundary without changing the retained study or treating model votes as aesthetic evidence; demonstrate the current skill through newly authored work.

**Validation:** 101 Node tests passed; 83 Python tests completed with one skip. All 30 gallery records passed freshness validation; ten native Word documents rendered as ten pages, and twenty browser examples passed desktop/mobile overflow, axe and applicable interaction checks. Field-guide/gallery checks, 121 browser font loads, pinned GDC validation under optimized Python, integrity, links, formatting and all ten platform archives passed. Skill bundles are approximately 13.4 MB compressed / 23 MB unpacked. Actual authenticated host installation and implicit triggering remain separate open verification tasks. Recipe permission is customer-confirmed, not independently verified. Git push does not publish release assets or update an installed skill.

## 2026-10-08 — Audit Status and Issue Reconciliation

**Changed:** README and onboarding now identify the October 2 Gen Agent Trust Hub Pass / SAFE report, verified October 8, instead of presenting the older failure as current. Historical reports are preserved.

**Added:** Focused follow-up tracking for authenticated Claude upload verification and optional controlled demos. Implicit-trigger evaluation remains open without repeating completed implementation work.

**Why:** Separate completed fixes from external verification and optional promotional work. A dated audit is not certification of all releases.

**Validation:** Checked the published audit and existing issue evidence, confirmed shipped branding and package guards, and checked local documentation links and diff whitespace. No release or installed skill change.

## 2026-10-08 — Provenance and CI Maintenance (#41–44)

**Changed:** GDC imports now read the recorded Git commit blobs rather than checkout line endings, with explicit per-file and metadata errors even under optimized Python. Personal-path scanning covers tracked UTF-8 text; maintenance paths and historical publication wording are corrected. Recipe documentation identifies the unpublished source honestly, and imports require clean committed inputs.

**Added:** Pinned upstream GDC verification and font, chart, hotspot, native, signature and palette browser checks in CI, with a browser timeout. Focused provenance/path regression tests and a recipe release blocker prevent shipping the current unpublished source or pending terms review. Color-preview QA is explicitly manual.

**Why:** Make source claims reproducible, catch user-facing regressions, and prevent machine-specific details or unpublished provenance from silently entering another release. The GDC JSON changes normalize bytes only; no verifier behavior or template design changed.

**Validation:** 101 Node tests and the expanded browser sequence passed locally; all 121 bundled font files loaded. Four new regression cases passed, pinned GDC validation passed with python -O, and the 1,699-file runtime inventory passed. All 83 Python cases completed successfully (one optional skip), and local links passed across 228 documents. Local test packages built, but platform validation also correctly stops at the source-release gate; no package approval is claimed. Release validation intentionally blocks on #41 until Style-Science #20 publishes the dataset and #11 resolves output terms. No new release, upstream research import, installation change or GitHub issue closure is included.

## 2026-10-08 — AI Agents Listing Ownership Badge

**Changed:** Display the AI Agents Listing badge below the README title.

**Added:** The listing-provided claim badge and link to Dazzler's directory page.

**Why:** Allow the directory to verify repository control for the owner's listing claim.

**Validation:** Matched the badge Markdown to the live claim page; checked the complete diff and whitespace. The existing gallery evidence validator passes for all 30 examples. This documentation-only update does not change the skill, runtime, packaging or gallery.

## 2026-10-07 — 0.28.1: Preserve Dependency Pins During Release Bumps

**Changed:** Restore React DOM's scheduler requirement and scheduler 0.27.0 tarball from the last published lockfile. Only Dazzler's own version fields move to 0.28.1. The pushed 0.28.0 tag is preserved and its failed release remains unpublished.

**Added:** A regression check comparing installed React DOM/scheduler versions and dependency requirements with the lockfile.

**Why:** A broad earlier version replacement changed dependency metadata without changing its checksum. Cached local dependencies concealed the error; clean GitHub installs correctly rejected it. No dependency upgrade is intended.

**Validation:** Clean dependency installation passed in an isolated folder; all 79 Python tests ran with one optional skip and no failures. Formatting and release metadata checks passed. Runtime design files and inspected gallery renders are unchanged by this maintenance correction; platform archives and the offline kit are rebuilt for 0.28.1.

## 2026-10-07 — 0.28.0: Recipe Starting Points

**Changed:** Substantial design work can consider contextual recipes alongside original directions. Brand requirements, existing systems and Dazzler's design and delivery rules remain authoritative.

**Added:** A locally hash-recorded, winner-only dataset (source unpublished; see issue #41) with a compact local index, individual recipe lookup, varied brief-based shortlists and internal derivation records. Data and helper ship through existing platform packages without new runtime dependencies. Focused loading, filtering, fallback, evidence and cross-context tests accompany the integration.

**Why:** Reuse useful color/type/layout relationships without turning a text-only study into a fixed template library or aesthetic score. Source agreement only breaks otherwise equal choices; adapted designs need their own rendered checks.

**Validation:** See `maintenance/reports/recipes-028.md` for test, browser and package results. After publication approval, all 30 gallery artifacts were regenerated and visually reviewed with the current runtime. The release gallery gate passes. The source study was not expanded. No rejected recipes, credentials or network inference are included.

## 2026-10-07 — 0.28.0: Restore Color Range to the Collection

**Changed:** Rebuilt the 30 examples with independently selected vivid, dark, white and neutral directions. Palette exploration now supplies compatible roles to the gallery authoring pipeline. Native Word ink is checked against page and cell fills; the proposal uses a side-by-side scope and fee ledger.

**Added:** Reproducible color and font selection records, an advisory collection-color helper, regression coverage for pale palettes with different hues, and refreshed complete-page/mobile previews. Gallery assembly now runs theme tokenization before hashing, so rebuilding preserves editable color contracts without a manual repair step.

**Why:** Fixed pale-paper/dark-accent pairs bypassed the palette engine and made unrelated templates look like one house style. A successful contrast or provenance check did not establish collection-wide visual range.

**Validation:** Rendered review and package results are recorded in maintenance/gallery-production/v0.28.0/REVIEW.md. All 40 browser captures remained byte-identical after final CSS tokenization; the CSS contract regression check is retained.

## 2026-10-07 — Preserve Vendored Provenance Across Checkouts

**Changed:** Preserve exact bytes for vendored design-check inputs in Git and platform archives.

**Added:** Extracted-package provenance validation.

**Why:** Fresh CI checkouts normalized source line endings and invalidated the recorded source hash, although the local files passed.

**Validation:** The provenance regression passes locally; refreshed checkout checks run on Windows and Linux before publication.

## 2026-10-07 — 0.27.0: Rebuild the Complete Demonstration Gallery

**Changed:** Replaced all 30 legacy examples with newly authored Word, HTML and interface compositions. Half the Word collection uses deliberate colored page surfaces; native text and tables remain editable. Gallery thumbnails show complete compositions. The README and field guide now describe the new scenarios and correctly identify LibreOffice as the Word preview renderer.

**Added:** Fresh synthetic briefs, full desktop/mobile captures, per-example visual review and previous-release comparisons. The local export gets a working return page. The authoring pipeline preserves theme contracts when rerun, and browser checks cover the new controls, heading case and accessible reflow.

**Why:** The old fixed builder and viewport crops concealed the newer art-direction capabilities. Recoloring those artifacts could not demonstrate a different composition. The replacement collection organizes each example around its reader's task.

**Validation:** All 30 examples were visually inspected, including all ten rendered Word pages and desktop/mobile browser layouts. Repairs addressed title-rule inheritance, table crowding, proposal overflow, date spacing, clock fit and chart-label contrast. Regression and provenance results are recorded in `maintenance/gallery-production/v0.27.0/REVIEW.md`. Release checks passed: 99 Node tests, 70 Python tests (one optional skip), ten extracted platform/template archives, browser checks and all 30 gallery provenance entries. The offline kit now includes gallery briefs and prior-release evidence; gallery identity hashes are portable across Windows and Linux line endings.

## 2026-10-07 — 0.27.0: Reader-task scenario regressions

**Changed:** Document direction generation can condition grid, density and reference navigation on the section's reading task. Explicit layout locks still win. All HTML document data tables now receive the labelled keyboard-scroll treatment previously limited to three categories; shared hint CSS replaces duplicate pilot rules.

**Added:** Synthetic reader scenarios evaluated externally in the browser, with seeded local regression coverage for sustained reading, comparison, reference lookup and user overrides. Mixed-document guidance selects structure per section. No hosted runtime dependency or upstream classifier code is included.

**Why:** Independent random axis choices did not account for how readers use content, and keyboard table access depended on category rather than behavior.

**Validation:** 99 Node tests, nine template tests and three architecture tests passed. All 20 rebuilt web templates passed desktop/mobile browser checks; the refreshed 737-file runtime inventory passed. Results and limitations are recorded in `maintenance/JEV-DESIGN-EVALUATION.md`. These changes belong to the current unreleased 0.27.0 development version; no visual-superiority claim or publication is implied.

## 2026-10-07 — 0.27.0: Prompt-led surfaces and gallery provenance

**Changed:** New document guidance selects page surfaces from the prompt, never an assumed white background. The native exporter honors paletteMode, paints the selected full-page background and removes conflicting Word theme-font bindings. Template examples no longer drive automatic design selection. Every shipment requires fresh prompt-generated gallery outputs and visual comparison against peers and the previous release.

**Added:** Optional structural direction exploration with the existing color engine, exact background locks, native Word/PDF proof builder, and a fail-closed release-gallery evidence validator. Reference observations cover Adobe, Envato and DesignCrowd without importing commercial assets.

**Why:** Fixed template constructors and default white paper constrained visible output despite broad available capabilities. Prompt-driven composition and renderer verification must determine the final design.

**Validation:** 89 JavaScript tests and 69 Python tests passed (one optional Python test skipped); ten development packages validated. Six two-page native Word/PDF studies, two editing-stress copies and yellow/dark-blue native-export fixtures were rendered and checked. See maintenance/DOCUMENT-DESIGN-REVIEW.md. The legacy gallery has not completed the new regeneration gate and is not certified for shipment. Color contrast and categorical distance are not aesthetic quality scores.

## 2026-10-07 — 0.27.0 development: Activate art direction and chart storytelling

**Changed:** New designs and substantial restyles now start with a subject-specific visual idea in the skill entrypoint and automatic workflow. Substantial workflow evidence includes a rendered distinction check. The token helper identifies unconfigured font/color defaults as scaffolding rather than a selected identity. Existing small scopes, brand locks and numerical defaults remain compatible.

**Added:** Validated source-anchored annotations and labelled reference lines for single-series bar/line/scatter HTML/SVG charts. Unsupported adapters reject editorial layers rather than silently discard them. Added a reproducible same-content specimen: neutral baseline, field atlas, public campaign and evidence-first dossier, including real bundled fonts, a data-derived coverage graphic and separately composed mobile charts.

**Why:** Optional catalogs were not reliably activated; generic defaults and recipe-based compositions remained easy to deliver. The installed local skill was also a separate stale unmanaged copy. The correction connects an art-direction decision to visible output and its review, rather than counting capabilities or equating numerical checks with taste.

**Validation:** Targeted chart/workflow tests passed. Four specimens passed actual font loading, exact source values, keyboard disclosure, axe and reflow at 1440/390; desktop and mobile captures were visually reviewed. Full-suite and package results are recorded in the activation report. This remains local development; no blind superiority claim or external publication is implied.

## 2026-10-06 — 0.27.0: Content-led templates and scoped agent workflows

**Changed:** Rebuilt Legal, Professional and Business Word/HTML templates around different reader tasks. The memo uses native metadata and quiet record counts, the brief puts its decision before compact measures, and the proposal uses explicit terms and a delivery sequence. Updated typography, table treatment, continuation hierarchy, chart axes, native image descriptions and actual gallery captures. Proposal sections flow under editing rather than forcing a sparse intervening page. Removed the guidance-level quota for decorative treatments and added structure-before-styling and rendered comparison requirements. Retained the other seven document and ten UI compositions.

**Added:** A shared content-preserving architecture transformation, native paragraph roles, regression checks for content and hierarchy, and labelled keyboard-scrollable mobile tables. Also includes the original task-aware workflow/evidence helper and audit, layout, adapt, optimize, clarify and extract procedures from this local development cycle. Audit and critique remain read-only; evidence coverage is not independent verification.

**Why:** The first benchmark found every template unchanged: workflow guidance had not reached the generator. Shared title/metric/callout recipes produced surface variation despite different reading tasks. The fix changes actual artifact structure and preserves an immutable before/after comparison rather than treating test counts or color changes as design quality.

**Validation:** 85 Node tests and 67 Python tests pass, with one symlink-permission skip. All 20 browser templates pass desktop/mobile, axe, font, content and interaction checks, including keyboard scrolling in pilot tables. All ten Word samples render to the expected 20 pages; the six pilot pages were visually inspected against baseline renders made in the same Word environment. All authored content values and baseline Word text tokens are retained. Three combined editing-stress cases were rendered: Legal and Professional retain two pages; Business grows to three and retains a sparse closing page, so heavy edits still require repagination. Formatting, local links and the 707-file runtime inventory pass. All ten fresh ZIPs pass structure/resource checks and extracted-helper smoke tests within the 24 MB limits. The local gallery passes all 30 links and both viewports, and the field guide passes its browser regression suite. Changes are local and unpublished; no blind study or repeated agent-generation benchmark is claimed.

## 2026-10-06 — 0.26.0: Rebuilt working collection

**Changed:** Rebuilt all 30 templates with context-specific title treatments, tinted data tables, deliberate phrase emphasis and focused UI framing. Preserved the reconciled fictional data and existing interactions. Updated the field guide, gallery and host editions. The catalog now follows the package version.

**Added:** Shared editorial profiles, Word heading regression checks and browser checks covering generated headings before and after interactions. The browser bundle embeds the existing local heading rules without a filesystem dependency. Snapshot capture waits for the seating map to load.

**Why:** Make the shipped examples demonstrate the current design-first guidance, including purposeful color and protected Title Case. Correct a school-year mismatch and shorten two chart labels so they remain readable.

**Validation:** All ten Word documents rendered in Microsoft Word to their expected 20 pages and were visually reviewed, together with the 20 browser templates. LibreOffice was unavailable; Word PDF export and PDFium provided the native-document verification. 79 Node tests and 64 Python tests pass (one platform-specific skip). All 20 web templates pass desktop/mobile layout, automated accessibility, heading and interaction checks; the field guide and all 30 gallery links pass. Local links, formatting and the 703-file runtime inventory pass. Host ZIPs remain below 24 MB compressed and unpacked. Browser script budgets allow 12 KB of readable source including the shared casing rules.

## 2026-10-06 — 0.25.1: Focused amplification within the existing design

**Changed:** The bolder workflow now compares a weak section with its neighbors, reuses underused brand elements, strengthens one focal move and quiets competing emphasis. Reviews include adjacent pages or sections and scoped before/after checks. Existing Dazzler rules take precedence.

**Added:** An internal refinement procedure with regression coverage for retained tokens, colors and motion, a concise amplification pass, reviewed-source provenance and its Apache-2.0 license. The listing's inaccessible fork is distinguished from the primary reference actually inspected. Runtime code is Dazzler's own implementation.

**Why:** Fill a composition gap without adding extreme-scale defaults, palette bans, mandatory questions or another skill dependency. Keep the design-first editorial integration from 0.25.0.

**Validation:** 79 Node tests pass, including bolder routing and preservation of explicit type ratios, spacing, fonts, colors and motion. Existing cross-host, heading, license, runtime and package checks remain applicable. The guidance is qualitative; no automated aesthetic-quality claim is made.

## 2026-10-06 — 0.25.0: Design-first editorial craft

**Changed:** Dazzler now reviews newly authored or editable copy for empty phrasing, unsupported praise and inconsistent terminology. User intent, factual integrity, accessibility and the chosen design direction take precedence over writing preferences. Expressive formatting, purposeful fragments, protected wording and author voice remain intact.

**Added:** A concise editorial workflow, eight manual review scenarios, pinned source provenance and the retained MIT notice. All host editions and the portable prompt inherit the guidance without a runtime dependency.

**Why:** Improve the language inside designed artifacts without turning editorial heuristics into rigid bans or flattening the design. Visual-only work preserves supplied wording; critique-only work remains read-only.

**Validation:** 77 Node tests and 64 Python tests pass (one Windows symlink case skipped), including entrypoint size, cross-host routing and retained-license checks. Manual scenarios are provided for observed host evaluation, not claimed as automated editorial-quality passes.

## 2026-10-06 — 0.24.0: Final heading gates and deliberate document design

**Changed:** Every Dazzler document and web workflow now requires a final heading-case check, including custom exporters and other artifact tools. Document design defaults apply throughout the body: purposeful surfaces, editorial layouts, selective emphasis and useful callouts matched to the brief. Reserved styling retains a visual identity; explicit plain requests remain supported.

**Added:** A read-only, standard-library heading auditor for DOCX, PPTX, HTML, Markdown and rendered heading inventories; cross-host workflow tests; concise delivery and document-design guidance.

**Why:** A custom Word exporter bypassed the existing authoring helper. Checking saved headings closes that workflow gap without flattening formatted runs. Clear composition requirements prevent font-and-heading-only styling from being treated as a finished design.

**Validation:** 76 Node tests and 64 Python tests pass (one Windows symlink case skipped). Eight new regressions cover Word inheritance, tables, headers and split runs; nested HTML; slide titles; Markdown metadata; explicit exceptions; CLI outcomes; XML entity rejection; and cross-host delivery gates. Runtime integrity, links, formatting and version checks pass. Semantic coverage remains explicit: custom visual headings and dynamic pages need rendered comparison.

## 2026-09-29 — 0.23.1: Retire a flagged font dependency and constrain CSS import

**Changed:** Removed the complete Gap Sans distribution and catalog entry after a directory audit flagged its attribution domain. No copyright text was edited in retained fonts; the earlier distribution remains unchanged in Git history and earlier releases. The full catalog now bundles 23 families; the compact six-family selection is unchanged. CSS token import omits resource references, executable expressions, markup, controls and escaped declarations, reporting an omission count.

**Added:** Regression coverage for dependency retirement and CSS import with network/process calls blocked, plus concise documentation of enforced input boundaries and their limits.

**Why:** Remove an unnecessary flagged dependency rather than obscure its notices, and narrow the data imported into design proposals. Legitimate local design helpers remain available. Repository repairs do not by themselves clear a third-party audit.

**Validation:** 76 Node tests and 56 Python tests pass (one Windows symlink case skipped). All 121 retained font binaries match their recorded metadata and load in Chromium; the 695-file runtime inventory, local links, version guards and formatting checks pass. Rebuilt package checks and external reassessment are tracked in issue 40; no cleared public verdict is claimed.

## 2026-09-29 — Directory registration and source removal guidance

**Changed:** Corrected source-install removal guidance for shared project skill directories. Agent-specific removal can retain a discoverable copy; named-skill removal without an agent filter removes Dazzler across the current project.

**Added:** Verified skills.sh listing/badge, explicit removal postconditions and a separate audit follow-up in issue 40.

**Why:** Complete issue 20's discovery and lifecycle work without mistaking a successful CLI message for removal or a directory listing for security approval. Explicit host selection remains intentional; the managed installer does not guess which hosts to modify.

**Validation:** One official skills@1.7.0 project install with default telemetry passed the 701-file health check. Reproduced agent-specific retention; removal without an agent filter cleared the directory, lock entry and list result. The wildcard agent option was rejected. Public skill content, repository listing and one-install badge were observed. The audit remains Critical/Fail and is not claimed resolved. Documentation links and release guards pass; no runtime or release package changed.

## 2026-09-28 — 0.23.0: A redesigned field guide and portable distribution

**Changed:** Rebuilt the field guide around an editorial introduction, local prompt builder, searchable 30-example gallery, host setup and concise verification guidance. Source installs are prominent; compact downloads retain integrity checks and rollback.

**Added:** Portable, Claude, Cursor and Gemini manifests; square brand assets; Grok Bot and Gemini extension archives; SwiftUI, Compose and Flutter token proposals with regression fixtures. Release checks now guard onboarding commands and every manifest version.

**Why:** Make the skill easier to understand, discover and install while extending the existing token system to native app projects. Keep external host acceptance separate from local validation.

**Validation:** 76 Node tests and 54 Python tests pass (one Windows symlink case skipped). Guide browser checks cover fonts, axe, keyboard controls, copy denial, prompt injection, three viewports and actual 200% text scaling; all six print pages were inspected. All 30 gallery destinations pass. Portable schema and strict Claude manifests validate; Gemini compact install/discovery/uninstall passes under Node 22. Packages retain 24 MB compressed/unpacked gates and extracted-helper checks. See `maintenance/RELEASE-023.md` for exact host limits and remaining issues; no hosted-upload or controlled model-comparison success is claimed.

## 2026-09-28 — 0.22.0: Smaller packages and safer installation

- **Changed:** All host downloads use the compact profile with six font families, all 30 templates and complete rendering helpers. Both ZIP and unpacked content are capped at 24 MB. The full 24-family source collection is retained. README and platform guides lead with benefits and concise installation steps.
- **Added:** Non-executing installer integrity checks, whole-archive path preflight, bounded metadata reads, malicious-path/no-execution regressions and real package install/update/rollback/removal checks in CI. The compact Claude filename is a byte-identical compatibility alias.
- **Why:** Reduce downloads and staging I/O, avoid running code merely to validate an archive, and remove repeated documentation. Heading protection uses a character mask; installer inventory checks each entry once instead of repeatedly checking its ancestors.
- **Validation:** 72 Node and 51 Python tests passed; one Windows symlink test requires host privileges and is also covered on Linux CI. A dense 7,800-character heading fixture with 100 repeated protected terms fell from 9,731 ms to 22 ms median across five local runs with identical output; this is a stress case, not an end-to-end speed claim. A 547-file inventory took 0.49 seconds versus 1.77 seconds before on the same files, with identical hashes. Dependency audit reported no known advisories. Extracted archives, managed lifecycle tests, browser checks, offline rebuild and reproducible CI gate publication. Live cloud upload and host activation remain unverified.

## 2026-09-28 — 0.21.0 template continuation correction

- **Changed:** Template token exports retain the 4/8/12 responsive grid after their semantic aliases are appended. Heading tokenization keeps accented words intact rather than treating their letters as separate words.
- **Added:** A browser regression that applies a real template contract before measuring all three breakpoints, plus shared accented-name casing fixtures.
- **Why:** A later root-level alias could otherwise override the earlier responsive declarations during retheming.
- **Validation:** The real-template continuation fixture verifies 390/800/1440 widths, alongside existing text, print and saved-record checks. Runtime inventory, platform archives, marketplace pin and offline kit are regenerated together.

## 2026-09-28 — 0.21.0 release documentation correction

- **Changed:** Moved the field manual's notes, credits, download links and footer after all feature chapters.
- **Added:** None.
- **Why:** Later chapters had accumulated after the closing credits; the manual now follows the requested end-of-document attribution convention consistently.
- **Validation:** Local gallery/link checks cover the reordered manual. Runtime and platform archives are unchanged; the matching offline kit includes this documentation correction.

## 2026-09-28 — 0.21.0: Phase 6 design defaults and issue reconciliation

- **Changed:** New schema-3 systems choose context-sensitive tone, protected English heading case, 60ch maximum prose measure and responsive grid tokens. Explicit settings, brand locks and schema-1/2 records retain precedence. DOCX/HTML/UI templates and the field manual adopt the editorial policy; chart and illustration headings preserve data labels and IDs.
- **Added:** Twelve design principles with enforcement boundaries; shared Python/Node heading fixtures; project-local licensed-font import and coverage-based selection; package gates against private/unreviewed fonts; measured danger foregrounds and optional AAA text targets; browser reading-width, heading and target-size review candidates; six behavioral review briefs and a 30-template reconciliation with before/after captures.
- **Why:** Resolve the remaining actionable design ideas while distinguishing design preferences from accessibility requirements and local packaging checks from live-host verification. Correct Claude plugin starter namespaces, explain unmanaged-install/empty-rollback recovery, and ignore project backups without replacing existing ignore rules. No new runtime dependency or upstream source import is required.
- **Validation:** 72 Node and 49 Python tests passed; 20 HTML/UI examples passed responsive, font, interaction and data checks; native Word rendered 20 pages across ten templates with expected pagination. Grid breakpoints, 200% text, saved-system continuation, print fallbacks, bounded browser evidence, six composition fixtures and gallery navigation were checked. Integrity covers 700 files; 124 font binaries and 206 font/support assets passed. Archive, compact-size, offline-rebuild and cross-platform CI checks gate publication. Host upload/invocation, Grok, live Figma and native-app verification remain explicitly limited; see maintenance/phase6/README.md.

## 2026-09-28 — 0.20.0: Optional design handoffs and evidence-based guidance

- **Changed:** Supplied design files now route to a bounded read-only evidence workflow; optional comps route through actual implementation and browser review. Existing project choices remain authoritative. Platform guides, the field manual and website starters explain these conditional paths without adding a default questionnaire.
- **Added:** Figma evidence/mode/conflict mapping guidance, an opt-in raster-comp comparison procedure, a colorful handoff guide linked to existing template demos, a dated capability comparison and a local end-to-end handoff check. Host instructions remain progressively disclosed within package context budgets.
- **Why:** Make adjacent design workflows useful without inventing connector access, treating image proposals as functional interfaces, or promoting untested native/host support. No new runtime dependency or upstream code is imported.
- **Validation:** Existing 69 Node / 45 Python regression suite; local CSS conflict evidence, no automatic locks, raster-wrapper comparison, unchanged source, keyboard form checks and handoff-guide reflow/fonts/assets. Extracted archives, context/license inventories, Windows offline restore and cross-platform CI gate publication. Live Figma, image generation, Grok Bot installation, native-app exports and comparative output quality are not verified; see maintenance/PHASE5-VALIDATION.md.

## 2026-09-28 — 0.19.0 release validation correction

- **Changed:** The cross-runtime default-output fixture normalizes numeric metadata to 12 significant digits while retaining exact comparisons for exported strings. Runtime output is unchanged.
- **Added:** Portable baseline digests derived from the published 0.18.0 implementation, checked with Node 22 and 24; regenerated offline kit.
- **Why:** GitHub's Node 20/22 jobs exposed V8 floating-point diagnostic differences of up to 1.14e-13 against Node 24. These were not design changes; same-runtime old/new outputs remain byte-identical.
- **Validation:** Direct old/new comparisons for all three baseline inputs on Node 22 and 24, plus the composition regressions. Windows/Linux CI and uploaded asset hashes are checked before publishing the draft release.

## 2026-09-28 — 0.19.0: Purpose-based composition and controlled refinement

- **Changed:** Substantial layout work now selects a content contract before styling. Browser inspection separates measured composition candidates from accessibility findings and retains contextual exceptions. Named refinements preserve existing facts, controls, brand tokens and framework; critique is read-only and harden is scoped to UI resilience. Small refinements keep accepted font/color choices. Omitted controls preserve the selected schema’s defaults.
- **Added:** Eight responsive layout archetypes; a versioned five-rule composition registry with numeric evidence and snapshot node IDs; a shared resolver for bolder, quieter, typeset, colorize, polish, harden, critique and distill; optional saved variance/density/motion controls; independent rendered fixtures, comparison captures, reserved routing tasks and eight trigger prompts. Updated the field manual, public composition guide and all platform editions.
- **Why:** Give structure and refinement concrete, reusable support without imposing an aesthetic questionnaire or treating intentional repetition as a defect. Explicit choices win over optional dials, and content preservation matters more than reducing element or candidate counts. Runtime helpers remain internally maintained with no new external dependency. Platform-specific host details now load from a linked reference; archive validation enforces the 8 KB entrypoint and 12 KB reference budgets in every edition.
- **Validation:** 69 Node and 45 Python tests; six rendered composition fixtures with the benign form false-positive documented; two reserved routing tasks; narrow/wide refinement comparisons, reduced-motion and content/control checks; direct v0.18 default/legacy comparison; isolated local behavioral evaluations. Extracted-platform helpers, inventory/license/font checks and the Windows offline rebuild accompany publication. See maintenance/PHASE4-VALIDATION.md for evidence and limits. New implicit-trigger prompts remain unmeasured on live hosts; candidate counts are not a quality score or AI-authorship detector.

## 2026-09-28 — 0.18.0: Persistent systems, fluid typography and compatible themes

- **Changed:** Windows short-path aliases are canonicalized after link checks; shadcn detection reads actual color declarations and refuses mixed/unknown syntax. YAML comment-only values cannot become colors. Substantial design work discovers and continues existing project records before selecting a new direction. Schema 2 provides fluid type, leading, tracking, supported weights and static print values; explicit schema 1 preserves legacy output. HTML/DOCX exports consume typography metrics, and native document borders use the chosen palette. Platform guides and the field manual explain continuity and interchange boundaries.
- **Added:** Bounded read-only record discovery, safe DESIGN.md subset import/export, canonical resume with consistency checks, a development-only pinned conformance linter, Tailwind v3/v4 and static DTCG typography mappings, compatible shadcn light/dark proposals, a public typography specimen, continuation/security regressions and a compiled component/browser fixture. All full helper packages share the additions.
- **Why:** Preserve visual identity between sessions without requiring routine user configuration, make responsive type and print behavior explicit, and adapt to existing component conventions without installing or overwriting them. Unknown source fields remain evidence and exact color conflicts remain unresolved.
- **Validation:** 59 Node and 45 Python tests; pinned external linter; supported static-token round trips; direct legacy comparison against v0.17; fresh-process canonical continuation; Chromium narrow/wide, 200% text and print checks; native Word print review. Platform archives, font/license/integrity, release/link checks and a Windows offline rebuild accompany publication. See maintenance/PHASE3-VALIDATION.md for evidence and limits. Live AI-host triggering, Claude upload acceptance and Grok Bot remain unverified; deterministic fixtures do not establish host behavior.

## 2026-09-28 — 0.17.0: Managed installation and nineteen practical starting points

- **Changed:** Phase 2 onboarding now routes from one short prompt to the appropriate installed helpers and host tools. Platform builds translate starter invocation syntax and include a compact, on-demand reference index. The field manual links a new responsive starter library with local licensed typography. Evaluation reports distinguish observed outcomes, unavailable access and undefined metrics.
- **Added:** Nineteen structured starters across nine categories; an offline starter lookup; a release-only standalone managed installer with explicit host/scope/version selection, dry-run, bounded ZIP checks, extracted health verification, managed-file receipts, conflict refusal, one-version backup, rollback and owned-only uninstall. Added a Claude marketplace pinned to the actual plugin archive hash, a genuine Codex CLI evaluation adapter, isolated third-party CLI review evidence, installation regressions and browser checks. Grok Bot compatibility has an explicit evidence/status page.
- **Why:** Make ordinary design tasks easier to start without requiring users to choose fonts or configuration. Isolated testing proved that the established CLI replaces locally modified installations, justifying a small internally maintained installer. Preserve document/slide object boundaries and distinguish functional package checks from real host discovery.
- **Validation:** 53 Node tests and 41 Python tests passed during implementation, including corrupt hashes, failed health, traversal/link rejection, local-edit refusal, update/rollback/uninstall and trace grading. Starter gallery checks passed at 1440/390/320 pixels with local fonts and keyboard disclosures; the existing 30-card gallery/manual checks passed. Skills CLI 1.7.0 fresh project/user install, reinstall and removal were exercised in isolated roots with telemetry disabled; reinstall removed the sentinel edit as documented. All 60 original Codex baseline/current trials were attempted: each variant yielded 27 unrun, one observed false negative and two observed true negatives, with no observed positive load. Host tool-policy denials/timeouts prevent a valid triggering comparison; no improvement is claimed. Claude and Grok Bot live installation remain unverified. All eight release archives passed extracted-helper, resource and profile checks; the 5,913-file Windows kit restored and rebuilt all engines with Node network APIs blocked, matching the 682-file runtime inventory. CI and public release results are reported separately after push.

## 2026-09-28 — 0.16.0: Safer evidence, focused templates and explicit release profiles

- **Changed:** Repository instructions now require the current operator's active-session publication authority; identities and historical permissions do not transfer. Browser reports omit raw page prose and IDs, bound observations, label imported values as untrusted evidence, constrain navigation and reject unchecked HTTP redirects. CSS imports cap files, bytes and declaration counts. Font tokens use catalog-derived serif/mono/sans fallbacks with explicit overrides and matching Tailwind classification. UI scripts are compiled per layout, removing unrelated renderers and controls while preserving local preview behavior.
- **Added:** A versioned native Codex ZIP with host metadata and install/update/uninstall/checksum instructions; a compact Claude profile with six general font families and all 30 templates, including their licensed local subsets; per-profile version/capability inventories, compressed/unpacked size reports and a 24,000,000-byte compact budget. Full desktop editions remain available. Added hostile-evidence, redirect, fallback, authority and template DOM-reference regressions. Field manual, gallery and platform guides describe the current editions.
- **Why:** Address Phase 1 issues #11–#16 without transferring permission, changing user projects, fetching runtime resources or hiding missing capabilities. History is intentionally preserved: no force push, tag replacement, identity rewrite or old-release deletion is included. Public feedback remains jon@filmhedge.com. Scoped scripts reduce each UI payload from 19.8 KB to roughly 0.3–4.3 KB.
- **Validation:** 53 Node and 36 Python tests passed, plus all 20 HTML/UI templates at desktop/mobile sizes and the 30-card gallery. Browser regressions cover hostile text/IDs, bounded DOM evidence, cross-origin redirects, explicit allowed origins, local-file escape prevention, and actual serif/mono rendering with web fonts blocked. All eight ZIPs passed extracted helper, inventory, license, link and size checks; native skill/plugin validators and source font hashes passed. The compact archive is approximately 11.25 MB compressed / 19.38 MB unpacked; exact byte counts accompany the release. The Windows x64 offline kit is rebuilt with current source and pinned dependencies. Real Claude chat/API upload acceptance and native AI-host behavior remain unverified; issue #13 retains that outstanding host check. Browser boundaries reduce exposure but do not provide an OS sandbox or prompt-injection guarantee. Local asset inventories detect drift, not authenticity.

## 2026-09-28 — 0.15.0: Reviewable, portable maintenance and reusable themes

- **Changed:** Addressed issues #1–#10 with repository-only publishing authority, a 6 KB helper-first skill, per-family font references, consistent CLI help/errors, formatted authored code, version-addressed license files, normalized archive line endings and synchronized release versions. The café label contrast is corrected. All 20 HTML/UI sources now have readable styles and separate semantic token contracts; irrelevant example styles are omitted, and studio can produce a replacement token stylesheet. Font coverage deduplicates text once and binary-searches Unicode ranges. Package builds discard verified temporary staging copies after archiving instead of retaining every expanded platform.
- **Added:** Windows/Linux Node 20/22 CI, browser accessibility checks, release/link/context/license/CLI regressions, token contracts, and a 20-positive/10-negative implicit-trigger suite with baseline/current host-adapter reporting. The Windows x64 offline build ZIP moves to release assets; only its manifest remains tracked. Original notices and source attribution remain intact.
- **Why:** Keep user-project authority separate from maintainer permissions, reduce context and Git growth, expose maintainable customization points, and make releases reproducible and regressions visible.
- **Validation:** 51 Node and 32 Python tests passed, as did formatting, resource/font integrity, release/link checks and extracted platform checks. All 20 browser templates were checked at desktop/mobile widths, including automated accessibility and contextual interactions. All 20 Word-page previews were refreshed. A one-file café retheme passed desktop/mobile accessibility checks. The offline kit restored and rebuilt all three engine groups with Node network APIs blocked and matched the runtime inventory. ZIP entry order, platform metadata and authored line endings are explicitly normalized. Actual AI-host implicit selection remains unmeasured: absent runners report not-run, never pass. Automated accessibility checks do not certify complete accessibility. The offline kit is Windows x64 only; Node/Python and optional browser/Office tools remain prerequisites. CI status is reported separately after push.

## 2026-09-28 — 0.14.0: Thirty expressive, data-rich template demonstrations

- **Changed:** Rebuilt all ten Word documents, ten HTML documents and ten UI examples with context-specific typography, contrasting color roles, selective bold emphasis, italic voice and deliberate print layouts. Skill defaults now apply these treatments automatically when appropriate while preserving brand, readability and user constraints. Template exports carry their relevant datasets, charts and seating-guide assets. The revenue filter correctly selects each of all four quarters from twelve months.
- **Added:** Deterministic, explicitly fictional scenarios with reconciled financial totals, six plant observations, a 1,000-event delivery fixture, detailed operational records and richer restaurant content; twelve locally rendered chart assets; a working native seating-region guide; seven selected font families with five genuine italic companions. Added 30 captured thumbnails, all 20 actual Word-page images, source-hash capture records, a filterable gallery and full snapshot collections in the README and field manual. Added reproducible capture/publication tools and regression checks for dataset arithmetic, export completeness, snapshot freshness and document text-role contrast. All platform downloads and the offline maintenance kit are refreshed.
- **Why:** Make each example demonstrate a useful outcome rather than a generic layout. Data, editorial hierarchy, interaction and print treatment now support the specific decision or activity. The default skill selects relevant capabilities without turning design choices into user setup work. Actual artifact captures make the collection reviewable before download.
- **Validation:** 35 Node tests and 27 Python tests passed. All 20 HTML/UI templates passed 1440px/390px overflow, image/font loading and context-specific interaction checks with external requests blocked, including all revenue quarters and pointer/keyboard seating selection. Microsoft Word rendered the ten DOCX files to their intended 20 pages; the ten HTML document print editions also total 20 pages. Reviewed rendered layouts and corrected spillover pages and inherited Word font overrides. Checked 30 gallery cards, 30 field-manual cards, all four gallery filters and all linked examples/images; the README contains 30 snapshot links. Skill/plugin validators, resource integrity and all six platform archives passed. Word chart figures are static images with companion synthetic data, not editable native Office charts; the optional R adapter remains unrun. These checks do not certify complete accessibility or every AI host's design behavior.

## 2026-09-28 — 0.13.0: Local independence and runtime hardening

- **Changed:** Standalone image guides now use a 3.8 KB original browser-native adapter; existing React/Vue integrations remain available. Chart previews omit the compiler (791,505 to 519,022 bytes, 34% smaller), chart engines load on demand, and category ordering uses a linear lookup. Export directories are resolved outside the installed skill. Added bounded JSON/artwork reads, map geometry limits, restrictive interaction CSP, and readable descriptions when the interaction runtime fails. Corrected single-point map framing.
- **Added:** A complete retained source/build kit for the recorded Windows AMD64 platform, a local integrity inventory and health checker, deterministic routing hints, offline rebuild verification, native rectangle/circle/polygon tests, archive traversal tests and corruption detection. Package installation scripts are disabled by repository defaults. Updated the field guide, four interaction examples and platform packages.
- **Why:** Normal core use must not require original repositories, package registries, CDNs or model services. Maintainable licensed snapshots let Dazzler adopt reviewed upstream changes deliberately. Host Node/Python, browser inspection and optional native Office/document libraries remain explicit prerequisites; the kit does not claim to bundle all operating-system tools or establish a security certification.
- **Validation:** 35 Node and 24 Python tests passed. Four interaction adapters passed offline desktop/mobile, keyboard and touch checks; native geometry, cleanup, CSP rejection and missing-runtime fallback passed. Thirteen chart fixtures and four guide/gallery pages passed browser checks. The retained kit rebuilt all three engine groups with Node network APIs blocked and matched the resource inventory. npm advisory audit reported zero known vulnerabilities on the pinned set. Seven fresh-process samples on the maintenance host measured chart import median 164 to 107 ms and illustration import 127 to 113 ms; studio import varied from 97 to 118 ms, so this is not a blanket speed claim. Skill/plugin validation and extracted platform checks accompany the release. Native R chart execution remains unavailable on this host.

## 2026-09-28 — 0.12.0: Interactive artwork and image hotspots

- **Changed:** Added automatic selection between vector-region and image-hotspot adapters based on artwork and the existing framework. Updated the skill, field guide, public examples and platform packages; implementation credits remain in closing notes.
- **Added:** Validated static SVG import, measured PNG/JPEG dimensions, named regions, responsive image maps, pointer/touch/keyboard activation, selection details, text equivalents, vector zoom/pan/reset, portable integration modules, dependency fragments and 15 retained dependency notices with bundle hashes. Added separate React and Vue browser adapters, geometry/security regression checks and extracted-package export checks.
- **Why:** Turn supplied illustrations into useful explanations without requiring users to pick libraries or configure routine design details. The adapters preserve the application stack and artwork. They do not invent image regions, install frameworks into projects automatically or treat a successful export as completed browser verification.
- **Validation:** Unit and browser checks cover static SVG allowlisting, local paint references, invalid geometry, exact dimensions, escaping, overwrite refusal, license hashes, desktop/mobile layout, actual region clicks, keyboard selection, touch activation and zoom/reset. Review corrected an older Vue component's first-load lifecycle and replaced a text-obscuring SVG highlight with a separate selection outline. Original upstream bundles are unchanged except normal compilation. All 26 Node tests and 21 Python tests passed, along with skill/plugin validators, all six platform archives, extracted interactive exports and four responsive documentation/gallery pages. All three browser adapters passed offline desktop/mobile, pointer, keyboard and touch checks.

## 2026-09-28 — 0.11.1: Keep working guidance focused on the task

- **Changed:** Moved implementation credits, repository links, download/source references and inspiration acknowledgments into closing notes across authored documentation, platform instructions, the font catalog and public guides. Moved font-specific source and distribution details to the catalog's final notes while retaining technical selection data in each family entry. Removed speculative addition lists.
- **Added:** A maintenance convention for closing credits and a clear fine-print footer in generated color previews. Updated the catalog and template-gallery generators so regenerated pages retain the new organization. Refreshed platform downloads with the same instructions.
- **Why:** Keep the main reading experience focused on using Dazzler while retaining discoverable attribution, useful download links and exact license/provenance records. Chart data-source labels, original legal files, dependency identifiers and machine-readable audit metadata remain intact. The separately requested three-project assessment does not install new integrations or add a roadmap to the skill.
- **Validation:** 21 Python tests and 20 Node tests passed. Checked documentation link placement, catalog regeneration, guide/gallery layouts and interactions, skill/plugin structure and all six release archives. Full platform archives render a chart and execute core helpers after extraction. No new infographic dependency was installed or executed; this update does not change the existing native Office verification limitation.

## 2026-09-28 — 0.11.0: Automatic visualization adapters

- **Changed:** Extended automatic chart routing beyond palettes and mockups. The skill now selects Vega/Vega-Lite for seven standard chart types, selected D3 modules for networks/treemaps/maps, Microcharts for compact React trends, or an optional mschart route for native DOCX/PPTX charts. Updated the field guide to Edition 06, platform guides and downloadable packages.
- **Added:** Offline renderer bundles, exact dependency pins, 58 package license notices and output hashes; validated chart data and CSV/table equivalents; real SVG/HTML exports; responsive Vega rendering and scatter pan/zoom; actual Microcharts SSR and branded React source; guarded R export script and explicit native-runtime fallback reports; public rendered examples and adapter documentation. Added visualization unit/browser checks and rendering from extracted platform archives.
- **Why:** Add reproducible, data-driven geometry while preserving Dazzler's automatic design choices, licensed fonts, shared colors and the project's existing stack. Chart-selection references are recorded in the closing notes; no collection content or linked graphics were copied.
- **Validation:** 21 Python tests and 20 Node color/visualization tests passed. Thirteen actual outputs passed Chromium SVG/table/runtime checks at 1440px and 390px, including scatter zoom. Visual review fixed dark-axis contrast, mobile label sizing, categorical ordering, accidental filled line paths, area-stack imputation artifacts and a server-renderer process lifetime issue. Nine dedicated renderer tests cover invalid/missing/duplicate data, native fallback, escaping, overwrite refusal, topology and bundle hashes. Skill/plugin validation and six archive validations passed; full archives render a chart after extraction. Native Office creation remains untested because R is absent; its API was checked against upstream source and the missing-runtime path executed. No claim of native AI-host agent testing or full accessibility certification is made.

## 2026-09-28 — 0.10.0: Templates grounded in their intended use

- **Changed:** Reworked all 30 templates from generic outlines into contextual fictional examples. Documents now include relevant decisions, evidence gaps, payment schedules, weekly logistics, experiment results, campaign budgets, menu descriptions and technical contracts. Each UI has a distinct workflow and suitable information density. Updated the field guide to Edition 05, template selection guidance, gallery and every optional platform package.
- **Added:** Gallery thumbnails and a per-template review; reconciled revenue period/CSV calculations; support queue resolution and response targets; sprint assignee filtering; settings dirty/discard state; café quantity/subtotal controls; restaurant service-day validation; client deliverable review and local approval/revision. Split the authoring source into document, interface, style and interaction modules so categories can evolve independently. Catalog schema 2 records planned document pages and worked-example context.
- **Maintenance follow-up:** Removed the interface generator trailing blank line and BOM; no generated artifact changed. Staged whitespace validation passed.
- **Why:** A reusable template should model the actual task, not merely repeat a title, three cards and a generic table. Contextual examples demonstrate useful content density while the skill replaces every fictional fact with verified project details. Interactions remain explicitly local; no backend services or new runtime dependencies were added.
- **Validation:** All 21 Python tests passed. All 20 HTML/UI templates passed desktop/mobile overflow, font, JavaScript and contextual interaction checks, with visual review of screenshots. All 10 final DOCX files rendered through installed Word into 17 inspected pages. Simple-background text contrast, gallery/guide layouts, skill/plugin validators and six archive validations passed. Review fixed missing assignee options, a body/grid class collision and narrow-screen chart overflow. Bundled LibreOffice was unavailable; Word rendering used fresh working copies after repeated-file automation stalled. Real AI-host model sessions and production services remain untested.

## 2026-09-28 — 0.9.0: Thirty reusable templates

- **Changed:** Added automatic template selection/export to the skill, refreshed the field guide to Edition 04, and included the library in every full platform package. Added a browsable GitHub Pages gallery and a separate template-only download.
- **Added:** Ten editable DOCX files and ten matching HTML documents covering professional, legal, business, fun, family, presentation, school, marketing, restaurant and technical uses. Ten UI folders each contain HTML, CSS and JSON: three webapps, two data dashboards, four restaurant experiences and one business portal. Added a hashed catalog, safe copy helper, original local demo interactions, authoring/gallery build tools and template tests. All original layouts/demo code are Apache-2.0; existing font files retain their licenses.
- **Why:** Give the automatic design workflow practical starting structures without asking users to choose every design detail. Copying preserves required fonts and notices, refuses overwrites, and leaves the installed library intact. DOCX uses referenced desktop fonts; UI data and actions are explicitly illustrative and local.
- **Validation:** 21 Python tests passed, covering resource integrity, category counts, exports, overwrite refusal, Word tables/title styles and JSON consistency alongside existing font/project tests. All 20 HTML/UI templates passed Chromium checks at 1440px and 390px, font loading and applicable search, dialog, board, filter, form, cart and CSV actions. All ten DOCX files were rendered through installed Word to PDF and visually inspected as one-page documents; the bundled LibreOffice renderer was unavailable. All six ZIPs passed integrity checks; five full platform archives passed extracted helper checks. The gallery and guide passed responsive checks, and simple-background text contrast passed across the HTML/UI templates. Skill/plugin validation passed. Other-host agent sessions and arbitrary customized content are not certified by these checks.

## 2026-09-28 — 0.8.0: Integrated design studio

- **Changed:** Connected brand evidence, shared tokens, typography, charts, assets, design review and document output in the automatic skill workflow. Updated the field guide to Edition 03, the README, host guides and all platform packages. Existing brand constraints and host permission controls remain authoritative.
- **Added:** CSS/rendered brand import; complete system generation with CSS, supported DTCG primitives and Tailwind exports; rendered inspection; six content scenarios; a font pairing lab; categorical/sequential/diverging chart styling with non-color cues; 15 original Apache-licensed SVG assets; visual/text change previews with guarded apply/revert; HTML and optional native DOCX/PPTX exports; and four executable cross-platform evaluation briefs with explicit run status and artifact assertions.
- **Why:** Make the ten approved capabilities available through one invocation, using the existing licensed fonts and measured color engine. Optional browser/native libraries use the host runtime; the skill chooses supported paths and does not make users configure every design decision.
- **Validation:** 17 Python and 16 Node tests passed. Chromium checked deliberately flawed inspector fixtures, stress scenarios, actual font loading, responsive HTML documents/slides and field-guide controls. Native DOCX/PPTX content, tables, fonts and continuation structure passed structural checks. All five archives passed resource links, 206 font/support hashes, 15 graphic hashes, engine integrity and extracted helper checks; skill/plugin validation passed. Native office rendering and real Claude/Fable, Gemini, Cursor and Copilot model runs remain unverified. Contrast heuristics and chart checks are scoped measurements, not accessibility certification; prepared evaluation matrices remain not-run until a real runner executes them.

## 2026-09-28 — 0.7.0: Optional editions for other AI hosts

- **Changed:** Versioned the package at 0.7.0 and linked platform downloads from the README. Existing Codex skill behavior is unchanged. Fable is treated as an Anthropic model using the Claude edition, not an invented separate integration.
- **Added:** Claude/Fable, Gemini CLI, Cursor and Copilot adapter folders; complete downloadable skill ZIPs; a Claude Code plugin ZIP; a guidance-only portable prompt; a standard-library builder; checksum manifests; and an archive/resource/extracted-helper validator. Installation guides cite current official documentation and disclose host/account limitations.
- **Why:** Offer practical optional distributions while maintaining fonts, palette resources and design guidance in one canonical source. Exported packages omit Codex-specific routing/UI metadata and owner-specific maintenance/push permissions. All original asset bytes, credits and licenses remain intact.
- **Validation:** All five archives passed structure, local reference, 206 font/support-file hashes, bundled color-engine integrity, and extracted Python/Node helper execution checks. Four generated skill manifests and the existing plugin manifest passed validators. The portable prompt explicitly disclaims native installation, bundled assets and execution. Native Claude/Fable, Gemini CLI, Cursor and Copilot sessions and Claude chat uploads were not available/tested; packaging validity is not an end-to-end compatibility claim. Git staged whitespace validation passed. No design algorithm changes or new behavioral agent evaluation.

## 2026-09-28 — Preserve published font notices

- **Changed:** Excluded original documentation font notices from Git whitespace and line-ending normalization; removed trailing whitespace from embedded HTML comments.
- **Added:** Git attributes for documentation license files.
- **Why:** Preserve upstream license bytes while keeping authored HTML clean; the initial publishing check identified upstream trailing spaces.
- **Validation:** License content retained and staged whitespace checks passed. No rendered content or interaction changes.

## 2026-09-28 — Publish the Dazzler field manual

- **Changed:** Linked the live manual prominently from the README, preserving the owner's latest branding edits. Configured GitHub Pages to publish `main` / `docs` so future committed documentation updates deploy automatically.
- **Added:** The self-contained interactive manual at `docs/index.html`, `.nojekyll`, original font licenses, and documentation publishing guidance. Includes embedded fonts, chapter navigation, copyable prompts, a brief selector, creator story, feedback address, migration guidance, and upstream credits.
- **Why:** Let repository visitors read and use the HTML manual in a browser without downloading files or installing dependencies. This publication is explicitly authorized by the owner; it does not broaden permission to publish unrelated design projects.
- **Validation:** The manual is copied from the previously browser-verified Dazzler edition (desktop and 390/320px layouts, font loading, copying, selector, disclosures, focus and measured accent contrast). Checked copied file integrity and staged whitespace before publishing. Live deployment is verified separately after push; no plugin behavior or version change.

## 2026-09-28 — 0.6.0: Dazzler identity and repository migration

- **Changed:** Renamed the GitHub repository to `jongos/Dazzler`, plugin identifier to `dazzler`, display name to Dazzler, and skill folder/invocation to `dazzler-frontend` / `$dazzler-frontend`. Updated the SSH remote, canonical checkout, installed personal-skill junction, maintenance instructions, package metadata, helper/test paths, links, and byte-preserving Git attributes. Older release notes and upstream source names remain historical records.
- **Added:** Original spectrum SVG README banner, rewritten quick-start/toolkit/install/developer sections, upgrade guidance, Jon Gosier's creator credit and X-Men naming story, and `jon@filmhedge.com` for feedback, feature requests, and ideas (also in plugin author metadata).
- **Why:** Give the project a distinct identity while keeping automatic design behavior, licensed assets, upstream attribution, and the authorized commit/push workflow intact. Consumers must update path-based imports and invoke the renamed skill; use a new chat to refresh discovery. No font binaries, upstream notices, or design algorithms were changed.
- **Validation:** Plugin and skill validators passed. Nine font workflow tests and eleven color tests passed, including all 88 palette seeds. All 124 bundled fonts and 206 asset/support files passed checksum validation, including staged Git bytes. Active local Markdown references were checked and the banner was rendered and visually inspected in Chromium. Git diff whitespace checks passed. The installed junction resolves to the renamed skill. This release checks migration integrity, not a new behavioral evaluation of generated designs.

Each entry accompanies the commit and push containing the described changes.

## 2026-09-28 — 0.5.0: Automatic design orchestration with optional refinement

- **Changed:** Calling `$frontend-design` with a task now explicitly defaults to agent-selected fonts, colors, composition and interactions through implementation and verification. The agent runs existing helpers internally; routine aesthetic uncertainty no longer becomes a question, selector, approval gate or request for the user to run commands. Direct tweaks preserve unrelated choices. Skill/plugin prompts and README lead with this experience.
- **Added:** One automatic workflow connecting brief interpretation, deslop reasoning, font constraints/export, measured color generation, component craft and final review; a separate opt-in refinement guide for focused choices or actual interactive previews; three additional manual behavioral scenarios for automatic use, requested controls and missing runtimes.
- **Why:** Make the existing stack operate as one design capability without adding a duplicate decision engine or runtime dependency. The agent supplies contextual judgment, the helpers supply constraint evidence, and rendering checks the combined result. Brand locks, task scope and necessary external-action permissions remain intact; missing runtimes use available alternatives with explicit verification limits.
- **Validation:** Skill/plugin structure, local links, YAML/JSON/version consistency and staged whitespace checks. Compatibility smoke checks found eligible font families at 400/700 for editorial and numeric-interface samples and passing 44-pair light/dark color systems for cozy/professional directions. These verify helper compatibility, not aesthetic superiority. The 15 manual behavioral cases were reviewed as scenarios, not executed as independent agent evaluations. No font files, upstream algorithms, dependencies or preview code changed.

## 2026-09-28 — 0.4.0: Integrate the design framework

- **Changed:** The skill now connects artifact purpose, audience and existing design constraints to a deliberate direction, semantic tokens, component-state craft and an evidence-based review of the rendered result. Existing fonts, measured-color tools, brand locks, stack choices and project token authority remain in force. Small edits do not acquire a mandatory discovery or documentation cycle.
- **Added:** Four adapted guides covering the framework, durable design records, interface craft and design audits; 12 manual behavioral scenarios; creator credit, the original MIT notice, a pinned source revision and a 22-file source inventory with adaptation mapping. Only `skills/frontend-design-deslop` is integrated; the root license is retained solely as its governing notice. No wider-project features or new runtime dependencies are added.
- **Why:** Make design decisions specific to the task and improve component completeness beyond surface styling. The adaptation avoids blanket bans on fonts/colors, mandatory user approval gates, stale-document overrides and an unexplained numeric taste score. It also corrects upstream focus-outline and modal-focus recommendations and distinguishes WCAG 2.4.13 AAA from AA.
- **Validation:** Skill/plugin structure, local reference links, JSON/version consistency, license hash and staged whitespace checks. Manual instruction review covered brand locks, small edits, existing token authority, read-only screenshot audits and applicable component states. The new behavioral scenarios are not reported as executed agent evaluations. No rendering or executable helper changes were made, so previous browser/helper results were not rerun or claimed for this guidance update.

## 2026-09-28 — 0.3.0: Perceptual color selection and semantic palette validation

- **Changed:** The skill now selects color direction from the brief and existing brand, then measures functional roles instead of assuming a harmonious palette is accessible. Locked colors remain exact; conflicting requirements produce an explicit unresolved report and no CSS/HTML export. Typography and rendered-state review remain part of the workflow.
- **Added:** 88 attributed palette entries; an offline Node helper; a pinned, bundled color engine; OKLCH/gamut-aware generation; light/dark semantic tokens; per-candidate decisions, ramp diagnostics and full-precision contrast reports; portable CSS/JSON/HTML export with original licenses; theme and approximate color-vision previews. Added a reviewed palette importer, reproducible bundle build, behavioral tests and optional Chromium checks. No external color service is used.
- **Why:** Combine useful mood inspiration with deterministic color checks while avoiding upstream three-color mandates, incorrect accessibility heuristics, unsafe white-text choices and a commercial-use-restricted API. Explicit brand seeds override inspiration. Raw brand/accent swatches remain distinct from validated functional colors. MIT resources retain their notices alongside the Apache adapter.
- **Validation:** Eleven color tests and nine existing font tests passed, along with plugin/skill validators. Color checks cover near-threshold contrast, multiple-surface no-match cases, gamut mapping, grayscale/extreme ramp diagnostics, brand preservation, invalid input, portable license export and bundle integrity. All 88 catalog seeds generated light/dark systems passing their 44 listed role-pair checks. Chromium verified both themes, three simulations per theme, visible keyboard focus, the preview action, mobile overflow and zero external requests/page errors. A detected mobile overflow was fixed. These results cover specified opaque-color roles, not complete WCAG conformance or project-specific typography, gradients, alpha or chart differentiation.

## 2026-09-28 — 0.2.0: Typography selection and licensed open-font catalog

- **Changed:** Typography is now an explicit design foundation. The skill chooses a contextual best-fit font when the brief permits it, preserving brand requirements and filtering actual text, styles, features and byte budgets before visual judgment. The root Apache license now explicitly excludes third-party fonts. CSS mappings distinguish named styles from malformed legacy OS/2 metadata.
- **Added:** A crawl-based catalog of all 25 Open Foundry families, technical binary inventory, editorial descriptions, GitHub/source URLs, pinned downloads and hashes, 24 bundled families containing 124 unmodified font files, per-family license/copyright/source notices, and a full upstream archive for TeX Gyre Heros. Added offline recommendation/export tooling that preserves notices, developer crawl/inspection/validation tools, browser-load checks, and guidance for font approval or manual installation. No system fonts are installed.
- **Why:** Give design tasks a practical, reusable typography library while avoiding unsupported site claims, wrong-generation licenses, missing glyphs, fake styles, and font assets silently relicensed under Apache. Nimbus Sans L remains unbundled because its corresponding source-distribution evidence is incomplete. Mirrors and unavailable original repositories are labeled; Poppins, M+ and Roboto directory discrepancies are documented.
- **Validation:** Nine workflow tests passed, covering language/weight/style constraints, no-match behavior, byte/feature filters, license-preserving export, overwrite rejection, excluded-font rejection, and pre-write hash checks. All 124 font binaries and 206 total asset files passed checksum and re-inspected metadata validation. All 124 faces loaded in Chromium without font-load or page errors; desktop/mobile specimen sheets were captured. Plugin and skill validators passed. Browser checks establish loadability, not exhaustive language shaping or suitability for every project; those remain task-specific.

## 2026-09-28 — Link installed skill to source and publish maintenance updates

- **Changed:** Skill maintenance now routes to a canonical GitHub repository and a workflow that finishes authorized updates with a commit, push, and remote SHA verification. The owner's installed skill is linked to the permanent checkout rather than maintained as a separate copy.
- **Added:** Repository agent instructions, a maintenance guide, and this developer changelog. Each future update must document changed behavior, additions, rationale, and validation in the same commit.
- **Why:** Prevent divergence between the installed skill and GitHub and give developers a durable explanation of each published update. Publication applies to plugin maintenance, not client projects created with the skill.
- **Validation:** Plugin and skill structure validators; staged whitespace checks; installed-link target and file identity checks. Remote commit verification is performed after pushing. No background watcher is introduced.

## 2026-09-28 — Initial release, 0.1.0

Historical note for commit `1a84ba1` (recorded with the following maintenance update).

- **Changed:** Adapted the upstream frontend-design instructions for ChatGPT/Codex, preserving explicit brands and existing technology stacks.
- **Added:** Plugin manifest, skill UI metadata, optional host-tool routing, responsive and interaction verification guidance, README source credit, and preserved Apache 2.0 licensing.
- **Why:** Make the original design guidance reusable in the local OpenAI environment without requiring Claude tooling.
- **Validation:** Plugin and skill validators passed; the initial commit was verified against `origin/main`.

## Notes and credits

Version 0.4.0 adapted Samuel Berthe’s frontend-design-deslop framework. Version 0.3.0 used hue3 palette entries, @ankhorage/color-theory 0.3.1 and Culori 4.0.2. Version 0.11.0 credited bkrsln/dataviz for chart-reference discovery. Original notices and pinned provenance remain included.

Version 0.12.0 credits SVG.js 3.2.8, React Img Mapper 2.0.2, Vue Img Mapper 0.1.0, their React/Vue runtimes, and @xmldom/xmldom 0.9.12. See the third-party notice inventory for exact versions and original MIT terms.

## 2026-10-07 — Open Web Composition (0.27.0 Local Development)

**Changed:** New designs default to expressive treatment across industries; older saved policy remains stable on resume. Custom composition purposes are accepted.

**Added:** Optional authored page-composition CSS export with responsive regions, arbitrary proportional columns, deliberate surfaces and preserved design records; autonomous web design guidance grounded in reviewed references.

**Why:** Industry stereotypes and finite layout vocabulary were constraining the agent before it could make a subject-specific design.

**Validation:** Regression tests cover output, bounds, contrast and persistence. Rendered proof and final check results are recorded in the local web design review. This is not a published release or evidence of universal aesthetic superiority.

## 2026-10-07 — Maximum Character Within the Brief (0.27.0 Local Development)

**Changed:** Every Dazzler output now aims for an emphatic prompt-specific voice, including basic professional work; generic output requires revision. Small edits preserve scope and established identity.

**Added:** Research-grounded art-direction principles and structured distinction evidence across all workflow kinds/scopes. Passing claims without an observed design review, or with a generic/incoherent verdict, are rejected.

**Why:** An expressive default alone allowed acceptable-but-interchangeable work to count as finished. Constraints should redirect ambition into the available design dimensions rather than remove ambition.

**Validation:** Workflow regression tests exercise all output kinds, missing evidence, rejected generic passes and read-only behavior. Aesthetic effectiveness still requires rendered outputs and human evaluation; no universal reaction is guaranteed.

## 2026-10-07 — Continuous Palette Mathematics (0.27.0 Local Development)

**Changed:** New-palette guidance defaults to continuous exploration beyond the 88 reference palettes and seven named harmonies. Existing selected palettes and saved systems remain compatible.

**Added:** Original seed-rotated Halton exploration, a 24-step gamut chroma-boundary solve, perceptual farthest-first candidate selection, authored secondary/accent/neutral seeds and chromatic surfaces in the existing color generator; ordinary studio and export integration.

**Why:** Catalog matching, fixed hue offsets and nearly neutral surfaces limited the usable output space. The upstream math is now a foundation for new combinations, not a limit on the design vocabulary.

**Validation:** Regression coverage includes gamut boundaries, replay, separation, persisted studio output, malformed ranges, conflicting locks and honest partial/unresolved results. Mathematical diversity is not proof of aesthetic superiority.

### 2026-10-07 — Color relationship knowledge (local development)

- **Changed:** Active color workflow now connects geometric starting points to perceptual correction and continuous exploration.
- **Added:** Structured relationship formulas, square/rectangle distinction, coordinate-space and accessibility math, with community context separated from technical sources.
- **Why:** Extend the existing framework without forcing preset families or routine base-color questions.
- **Validation:** JSON parsing, reference/size checks and sealed runtime health; unchanged palette runtime retains the tested generation behavior.

### 2026-10-07 — Independent Style Science GDC consumer (0.27.0 local development)

- **Changed:** Browser document/interface workflow now routes to scoped GDC measurement in addition to existing design and delivery gates.
- **Added:** Versioned JavaScript/Python runtime copy, schema, example, provenance hashes and importer from the independent Style Science checkout.
- **Why:** Separate portable executable knowledge from plugin prompts, while retaining native medium semantics and honest unknown outcomes.
- **Validation:** Numerical, missing-evidence and cross-language conformance fixtures; actual browser adapter checks. Human quality benefits remain untested.

## 2026-10-23 — Cross-Link the Design and Testing Companions

- **Changed:** README and landing page explain Dazzler's creation role, Style Science's inspectable reasoning, and Longshot's independent task testing.
- **Added:** Longshot repository and live website links, current skill identifier, and a bounded create/check/challenge/retest workflow.
- **Why:** Make the three projects discoverable without implying automatic integration or human-validated usability.
- **Validation:** Focused rendered checks at 1280px and 390px confirmed reciprocal repository and website links; screenshots inspected. Staged whitespace checked. Existing gallery-release validation fails on the unchanged baseline version mismatch; Jon explicitly approved a documentation-only publication exception on 2026-10-23. No runtime or gallery changes.

## 2026-10-24 — Mojo Marketing Copy Review

**Changed:** Tightened product introductions and removed repeated qualifications and explanations. Preserved setup requirements, commands, material claims and each project’s voice.

**Added:** Mojo links in the companion lists.

**Why:** Help readers understand the product and choose their next action with less reading.

**Validation:** Local links and command preservation checked. Landing pages checked in Chrome at 1440, 390 and 320 pixels: no horizontal overflow, broken in-page anchors or script errors. Rendered desktop/mobile copy reviewed. Canonical skill instructions and runtime behavior are unchanged.
