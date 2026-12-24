"""Prepare/run isolated synthetic same-brief trials. No automatic grading or publication.

No command runs without --run. All attempts, prompts, logs and timings are retained.
This is a descriptive pilot, not a causal or population-level quality estimate.
"""

import argparse
import hashlib
import json
import io
import os
from pathlib import Path
import shutil
import subprocess
import time
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/dazzler-frontend"


def digest(path):
    value = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(262144), b""):
            value.update(chunk)
    return value.hexdigest()


def inventory(root):
    return {
        p.relative_to(root).as_posix(): digest(p)
        for p in sorted(root.rglob("*"))
        if p.is_file() and "__pycache__" not in p.parts
    }


def validate_suite(suite):
    seen = set()
    for case in suite.get("cases", []):
        name = case.get("id", "")
        if (
            not name
            or any(c not in "abcdefghijklmnopqrstuvwxyz0123456789-" for c in name)
            or name in seen
        ):
            raise ValueError("Case IDs must be unique lowercase slugs")
        seen.add(name)
        if not isinstance(case.get("prompt"), str) or not case["prompt"].strip():
            raise ValueError("Each case needs a prompt")
        outputs = case.get("outputs", ["index.html"])
        if (
            not isinstance(outputs, list)
            or not outputs
            or any(
                not isinstance(p, str)
                or not p
                or p in [".", ".."]
                or any(c in p for c in "/\\:")
                for p in outputs
            )
        ):
            raise ValueError("Outputs must be nonempty filenames")
    if not seen:
        raise ValueError("Suite needs cases")


def summarize(lines, errors=()):
    """Read a live or completed trace once, retaining only review evidence."""
    result = dict(
        events=0,
        malformedEvents=0,
        lastEvent=None,
        lastItem=None,
        turnCompleted=False,
        turnFailed=False,
        successfulCommands=0,
        readyObserved=False,
        skillReadEvents=[],
        usage=None,
    )
    for line in lines:
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except ValueError:
            event = None
        if (
            not isinstance(event, dict)
            or not isinstance(event.get("type"), str)
            or not isinstance(event.get("item", {}), dict)
        ):
            result["malformedEvents"] += 1
            continue
        kind = event["type"]
        item = event.get("item", {})
        result.update(
            events=result["events"] + 1, lastEvent=kind, lastItem=item.get("type")
        )
        if kind == "turn.completed":
            result.update(turnCompleted=True, usage=event.get("usage"))
        elif kind == "turn.failed":
            result["turnFailed"] = True
        elif (
            kind == "item.completed"
            and item.get("type") == "command_execution"
            and item.get("exit_code") == 0
        ):
            result["successfulCommands"] += 1
            output = item.get("aggregated_output")
            if isinstance(output, str):
                if "READY" in output.splitlines():
                    result["readyObserved"] = True
                if (
                    "# Dazzler Frontend" in output
                    and "name: dazzler-frontend" in output
                ):
                    result["skillReadEvents"].append(item.get("id"))
    result["executionPolicyBlocked"] = any(
        "blocked by policy" in line.lower() for line in errors
    )
    return result


def trace_summary(raw, stderr=""):
    return summarize(io.StringIO(raw), io.StringIO(stderr))


def read_trace(folder):
    with (folder / "events.jsonl").open(
        encoding="utf-8-sig", errors="replace"
    ) as events, (folder / "stderr.txt").open(
        encoding="utf-8-sig", errors="replace"
    ) as errors:
        return summarize(events, errors)


def evidence_size(folder):
    """Logical trial bytes, including traces. Never follow trial links."""
    total = 0
    for path in folder.rglob("*"):
        if path.is_symlink() or getattr(path, "is_junction", lambda: False)():
            raise ValueError("Unexpected link in comparison evidence")
        if path.is_file():
            total += path.stat().st_size
    return total


def check_budget(out, manifest, budget):
    if budget is not None and budget < 1:
        raise ValueError("Trial byte budget must be positive")
    total = sum(evidence_size(out / trial["folder"]) for trial in manifest["trials"])
    manifest.update(trialBytes=total, maxTrialBytes=budget)
    if manifest.get("stoppedReason", "").startswith("Trial byte budget reached"):
        manifest.pop("stoppedReason")
    if budget is not None and total >= budget:
        manifest["stoppedReason"] = (
            "Trial byte budget reached. Preserve attempts and review storage before resuming."
        )
        write_manifest(out, manifest)
        return False
    return True


def prepare(
    out,
    model,
    effort,
    timeout,
    repetitions,
    *,
    suite_path=None,
    skill_source=None,
    freeze=None,
    runtime_notes="",
    all_fonts=False,
):
    skill_source = Path(skill_source or SKILL).resolve()
    out = Path(out).resolve()
    if any(
        out.is_relative_to(p) or p.is_relative_to(out)
        for p in [SKILL.resolve(), skill_source]
    ):
        raise ValueError("Trial output must not overlap the skill source")
    if not 30 <= timeout <= 1800 or not 1 <= repetitions <= 5:
        raise ValueError("Timeout must be 30–1800 seconds and repetitions 1–5")
    for value in (model, effort):
        if not value.strip() or len(value) > 120:
            raise ValueError("Explicit model and effort required")
    suite_path = Path(suite_path or ROOT / "maintenance/value-study/briefs.json")
    suite = json.loads(suite_path.read_text(encoding="utf-8"))
    validate_suite(suite)
    out.mkdir(parents=True, exist_ok=False)
    # A single frozen skill copy, never a live mutable source during the experiment.
    snapshot = out / "skill/dazzler-frontend"
    if freeze is None:
        shutil.copytree(
            skill_source, snapshot, ignore=shutil.ignore_patterns("__pycache__")
        )
    else:
        freeze(snapshot)
    skill_hashes = inventory(snapshot)
    shared_fonts = out / "shared-fonts"
    if all_fonts:
        shutil.copytree(snapshot / "assets/fonts", shared_fonts)
    (out / "skill-inventory.json").write_text(
        json.dumps(skill_hashes, indent=2) + "\n", encoding="utf-8"
    )
    options = [
        "-c",
        "project_doc_max_bytes=0",
        "-c",
        "skills.max_context_tokens=1",
        "-c",
        'approval_policy="never"',
        "-c",
        "model_reasoning_effort=" + json.dumps(effort),
    ]
    cases = []
    for rep in range(repetitions):
        for i, case in enumerate(suite["cases"]):
            # Counterbalance first arm; all attempts remain in the record.
            for arm in (
                ["baseline", "dazzler"]
                if (i + rep) % 2 == 0
                else ["dazzler", "baseline"]
            ):
                folder = out / f"{case['id']}-{rep+1}-{arm}"
                folder.mkdir()
                for family in ([] if all_fonts else ["inter", "eb-garamond"]):
                    shutil.copytree(
                        snapshot / "assets/fonts" / family,
                        folder / "fonts" / family,
                    )
                shared = (
                    "Synthetic controlled design task. Work only in this trial directory. Do not inspect neighboring trials, memory, private files or other projects. "
                    "Do not browse, install dependencies, use external services, deploy or commit. "
                    "You may use the available local Node/Python and Playwright runtimes for checks. "
                    "Both trial arms receive identical font files and notices. Use these or system fallbacks; no remote assets. "
                    "Create the artifact from the brief, review it with available tools, and finish within the assigned wall-clock budget. "
                    "Do not copy an existing example or template. Write a concise REVIEW.md with actual checks and limitations; no invented evidence.\n\n"
                )
                shared += (
                    "Both arms may read fonts and notices from ../shared-fonts; do not modify this shared directory. Copy only selected fonts into your output.\n"
                    if all_fonts
                    else "Font files and notices are in fonts/.\n"
                )
                instruction = (
                    "Use Dazzler by reading ../skill/dazzler-frontend/SKILL.md and relevant resources. That skill directory is an additional permitted read outside this trial, alongside the shared fonts and local runtimes. Do not modify it.\n"
                    if arm == "dazzler"
                    else "Use your ordinary design ability without loading any design skill or external design guidance.\n"
                )
                prompt = (
                    shared
                    + instruction
                    + f"Budget: {timeout} seconds.\n\n"
                    + runtime_notes
                    + "\n\n"
                    + case["prompt"]
                )
                (folder / "prompt.txt").write_text(prompt, encoding="utf-8")
                cases.append(
                    {
                        "id": case["id"],
                        "repetition": rep + 1,
                        "arm": arm,
                        "folder": folder.name,
                        "briefSha256": hashlib.sha256(
                            case["prompt"].encode()
                        ).hexdigest(),
                        "promptSha256": digest(folder / "prompt.txt"),
                        "status": "not-run",
                        "requiredOutputs": case.get("outputs", ["index.html"]),
                        "format": case.get("format", "html"),
                    }
                )
    manifest = {
        "schemaVersion": 1,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "modelRequested": model,
        "effortRequested": effort,
        "timeoutSeconds": timeout,
        "repetitions": repetitions,
        "suiteSha256": digest(suite_path),
        "skillInventorySha256": digest(out / "skill-inventory.json"),
        "sharedFontsInventory": inventory(shared_fonts) if all_fonts else None,
        "options": options,
        "selection": "All attempts; first completed output without maintainer repair. Alternating arm order.",
        "limitations": [
            "Requested model alias is not a provider snapshot pin.",
            "Host catalog suppression and instructions reduce contamination but do not prove isolation of provider/system context.",
            "Equal wall-clock caps are not equal token consumption; record actual usage.",
            "Artifact existence is not native editability, rendering or quality verification.",
            "No human preference, task success or aesthetic superiority is inferred from captures or tests.",
        ],
        "trials": cases,
    }
    write_manifest(out, manifest)
    return manifest


def write_manifest(out, manifest):
    temporary = out / "manifest.tmp"
    temporary.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    temporary.replace(out / "manifest.json")


def local_skill_config():
    """Suppress skills on the execution host without baking its paths into a plan."""
    home = Path.home()
    configured = os.environ.get("CODEX_HOME")
    codex = Path(configured).expanduser() if configured else home / ".codex"
    if not codex.is_absolute():
        raise ValueError("CODEX_HOME must be absolute for isolated trials")
    disabled = {
        entry.parent.resolve().as_posix()
        for base in (home / ".agents" / "skills", codex / "skills")
        if base.is_dir()
        for entry in base.rglob("SKILL.md")
        if entry.is_file()
    }
    return (
        "skills.config=["
        + ",".join(
            "{path=" + json.dumps(path) + ",enabled=false}" for path in sorted(disabled)
        )
        + "]"
    )


def run(out, manifest, codex, limit=None, max_trial_bytes=None):
    if manifest.get("generationGate", "").startswith("blocked"):
        raise ValueError(
            "Generation blocked: record a successful authorized host preflight first"
        )
    if limit is not None and not 1 <= limit <= len(manifest["trials"]):
        raise ValueError("Trial limit is outside the prepared range")
    budget = (
        max_trial_bytes
        if max_trial_bytes is not None
        else manifest.get("maxTrialBytes")
    )
    if manifest.get("invalidated"):
        raise ValueError("Cannot resume an invalidated comparison")
    if not check_budget(out, manifest, budget):
        return
    executable = shutil.which(codex)
    if not executable:
        raise ValueError("Codex CLI unavailable")
    manifest["hostVersion"] = subprocess.run(
        [executable, "--version"], capture_output=True, text=True, timeout=30
    ).stdout.strip()
    local_config = local_skill_config()
    for trial in manifest["trials"][:limit]:
        if trial["status"] != "not-run":
            continue
        if budget is not None and manifest["trialBytes"] >= budget:
            check_budget(out, manifest, budget)
            break
        folder = out / trial["folder"]
        previous_bytes = evidence_size(folder)
        if digest(folder / "prompt.txt") != trial["promptSha256"]:
            raise ValueError("Trial prompt changed after preparation")
        automatic_review = manifest.get("hostApprovalMode") == "automatic-review"
        options = list(manifest["options"])
        # Older plans may already carry exclusions. Preserve those explicitly.
        if not any(value.startswith("skills.config=") for value in options):
            options.extend(["-c", local_config])
        if automatic_review:
            index = options.index('approval_policy="never"')
            if options[index - 1] != "-c":
                raise ValueError("Unexpected approval option structure")
            del options[index - 1 : index + 1]
        command = [
            executable,
            "exec",
            "--ignore-user-config",
            "--ephemeral",
            "--json",
            *(
                ["--approve-for-me"]
                if automatic_review
                else ["--sandbox", "workspace-write"]
            ),
            "--skip-git-repo-check",
            "-m",
            manifest["modelRequested"],
            "-C",
            str(folder),
            *options,
            "-",
        ]
        trial["startedAt"] = datetime.now(timezone.utc).isoformat()
        trial["command"] = command
        trial["status"] = "running"
        trial["generationStage"] = "executing"
        write_manifest(out, manifest)
        start = time.monotonic()
        # Files retain partial output on timeout instead of discarding a failed attempt.
        with (folder / "events.jsonl").open("w", encoding="utf-8") as stdout, (
            folder / "stderr.txt"
        ).open("w", encoding="utf-8") as stderr:
            try:
                result = subprocess.run(
                    command,
                    input=(folder / "prompt.txt").read_text(encoding="utf-8"),
                    text=True,
                    encoding="utf-8",
                    stdout=stdout,
                    stderr=stderr,
                    cwd=folder,
                    timeout=manifest["timeoutSeconds"],
                    shell=False,
                )
                trial.update(
                    status="completed" if result.returncode == 0 else "host-failed",
                    exitCode=result.returncode,
                )
            except subprocess.TimeoutExpired:
                trial["status"] = "timeout"
            except OSError as error:
                trial.update(status="unavailable", error=str(error))
        trial["seconds"] = round(time.monotonic() - start, 3)
        trial["finishedAt"] = datetime.now(timezone.utc).isoformat()
        trial["generationStage"] = "finished"
        trial["evidenceBytes"] = evidence_size(folder)
        manifest["trialBytes"] += trial["evidenceBytes"] - previous_bytes
        trial.update(read_trace(folder))
        if trial["executionPolicyBlocked"]:
            trial["status"] = "host-policy-blocked"
        trial["artifactPresent"] = all(
            (folder / name).is_file() and (folder / name).stat().st_size > 0
            for name in trial.get("requiredOutputs", ["index.html"])
        )
        trial["files"] = inventory(folder)
        trial["reviewStatus"] = "not-run"
        # Do not infer successful generation from the child's exit code.
        trial["eligibleForReview"] = (
            trial["status"] == "completed"
            and trial["turnCompleted"]
            and not trial["turnFailed"]
            and not trial["malformedEvents"]
            and trial["artifactPresent"]
            and (
                bool(trial["skillReadEvents"])
                if trial["arm"] == "dazzler"
                else not trial["skillReadEvents"]
            )
        )
        write_manifest(out, manifest)
        print(
            trial["folder"],
            trial["status"],
            "artifact",
            trial["artifactPresent"],
            "eligible",
            trial["eligibleForReview"],
            flush=True,
        )
        if trial["status"] == "host-policy-blocked" or (
            trial["status"] in ["host-failed", "unavailable"]
            and not trial["turnCompleted"]
        ):
            manifest["stoppedReason"] = (
                "Host failed; remaining trials retained as not-run"
            )
            break
    if inventory(out / "skill/dazzler-frontend") != json.loads(
        (out / "skill-inventory.json").read_text()
    ):
        manifest["invalidated"] = "Frozen skill changed during trials"
    if (
        manifest.get("sharedFontsInventory") is not None
        and inventory(out / "shared-fonts") != manifest["sharedFontsInventory"]
    ):
        manifest["invalidated"] = "Shared font assets changed during trials"
    write_manifest(out, manifest)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--model", required=True)
    p.add_argument("--effort", required=True)
    p.add_argument("--timeout", type=int, default=240)
    p.add_argument("--repetitions", type=int, default=1)
    p.add_argument("--run", action="store_true")
    p.add_argument("--codex", default="codex")
    p.add_argument("--limit", type=int)
    p.add_argument(
        "--max-trial-bytes",
        type=int,
        help="Stop between trials when total trial files reach this many bytes",
    )
    a = p.parse_args()
    manifest = prepare(a.out, a.model, a.effort, a.timeout, a.repetitions)
    if a.run:
        run(a.out.resolve(), manifest, a.codex, a.limit, a.max_trial_bytes)
    print(a.out.resolve() / "manifest.json")
