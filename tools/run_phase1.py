"""Run prepared Phase 1 trials through automatic approval after a successful preflight."""

import argparse
import json
from pathlib import Path

from compare_value import digest, inventory, run, write_manifest, read_trace


def check_preflight(folder):
    events = folder / "events.jsonl"
    summary = read_trace(folder)
    if (
        not summary["turnCompleted"]
        or summary["turnFailed"]
        or summary["malformedEvents"]
        or summary["successfulCommands"] < 2
        or not summary["readyObserved"]
        or (folder / "probe.txt").read_text().strip() != "READY"
    ):
        raise ValueError(
            "Preflight needs successful traced write/read and actual READY file"
        )
    if summary["executionPolicyBlocked"]:
        raise ValueError("Preflight contains a policy denial")
    return {
        "eventsSha256": digest(events),
        "probeSha256": digest(folder / "probe.txt"),
        "stderrSha256": digest(folder / "stderr.txt"),
        "mode": "automatic-review",
    }


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--preflight", type=Path, required=True)
    p.add_argument("--limit", type=int)
    p.add_argument(
        "--max-trial-bytes",
        type=int,
        help="Stop between trials when total trial files reach this many bytes",
    )
    args = p.parse_args()
    out = args.out.resolve()
    manifest = json.loads((out / "manifest.json").read_text())
    evidence = check_preflight(args.preflight.resolve())
    if inventory(out / "skill/dazzler-frontend") != json.loads(
        (out / "skill-inventory.json").read_text()
    ):
        raise ValueError("Frozen skill changed")
    if inventory(out / "shared-fonts") != manifest["sharedFontsInventory"]:
        raise ValueError("Shared font assets changed")
    if digest(out / "suite.json") != manifest["suiteSha256"]:
        raise ValueError("Suite changed")
    if (
        any(t["status"] != "not-run" for t in manifest["trials"])
        and manifest.get("hostApprovalMode") != "automatic-review"
    ):
        raise ValueError("Do not mix approval modes in an existing run")
    manifest.update(
        hostApprovalMode="automatic-review",
        generationGate="preflight-passed",
        preflightEvidence=evidence,
    )
    write_manifest(out, manifest)
    run(out, manifest, "codex", args.limit, args.max_trial_bytes)


if __name__ == "__main__":
    main()
