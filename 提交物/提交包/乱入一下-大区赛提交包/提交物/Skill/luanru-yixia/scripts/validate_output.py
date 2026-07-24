#!/usr/bin/env python3
"""Validate a luanru-yixia JSON result without third-party dependencies."""

from __future__ import annotations

import json
import sys
from pathlib import Path


REQUIRED_TOP_LEVEL = {
    "status",
    "analysis_mode",
    "openings",
    "candidates",
    "selected_candidate_id",
    "capture_prompt",
    "capture_guide",
    "edit_recipe",
    "evaluation",
    "new_opening",
}
RELATIONS = {"catch", "twist", "continue"}
EDGES = {"top", "right", "bottom", "left"}


def fail(message: str) -> None:
    raise ValueError(message)


def validate_anchor(anchor: object, field: str) -> None:
    if not isinstance(anchor, list) or len(anchor) != 2:
        fail(f"{field} must be [x, y]")
    if not all(isinstance(value, (int, float)) and 0 <= value <= 1 for value in anchor):
        fail(f"{field} values must be between 0 and 1")


def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    missing = REQUIRED_TOP_LEVEL - data.keys()
    if missing:
        fail(f"missing top-level fields: {sorted(missing)}")

    if data["status"] == "NO_VALID_JOIN":
        if data["openings"] or data["candidates"]:
            fail("NO_VALID_JOIN must not include fabricated openings or candidates")
        return data

    if data["status"] != "OK":
        fail("status must be OK or NO_VALID_JOIN")
    if not 2 <= len(data["openings"]) <= 4:
        fail("OK result must include 2-4 openings")

    opening_ids = set()
    for index, opening in enumerate(data["openings"]):
        field = f"openings[{index}]"
        for key in ("port_id", "start_ms", "key_ms", "end_ms", "edge", "anchor_xy",
                    "source_action", "evidence", "compatible_grammars"):
            if key not in opening:
                fail(f"{field}.{key} is required")
        if not opening["start_ms"] <= opening["key_ms"] <= opening["end_ms"]:
            fail(f"{field} timestamps are not ordered")
        if opening["edge"] not in EDGES:
            fail(f"{field}.edge is invalid")
        validate_anchor(opening["anchor_xy"], f"{field}.anchor_xy")
        if not opening["evidence"]:
            fail(f"{field}.evidence must not be empty")
        opening_ids.add(opening["port_id"])

    if len(data["candidates"]) != 3:
        fail("result must include exactly three candidates")
    relations = {candidate.get("relation") for candidate in data["candidates"]}
    if relations != RELATIONS:
        fail("candidate relations must be catch, twist and continue")
    if any(candidate.get("port_id") not in opening_ids for candidate in data["candidates"]):
        fail("every candidate must reference a real opening")
    if any(not candidate.get("primary_grammar") for candidate in data["candidates"]):
        fail("every candidate needs a primary_grammar")

    if len(data["capture_prompt"]) > 32:
        fail("capture_prompt must be at most 32 characters")
    recipe = data["edit_recipe"]
    if recipe.get("seam_visible") is not True:
        fail("edit_recipe.seam_visible must be true")
    if recipe.get("background_fusion") is not False:
        fail("edit_recipe.background_fusion must be false")

    evaluation = data["evaluation"]
    label = evaluation.get("label")
    score = evaluation.get("score")
    required_passed = evaluation.get("required_checks_passed")
    redline = evaluation.get("redline_triggered")
    if label not in {"CONNECTED", "MISJOINED"}:
        fail("evaluation.label must be CONNECTED or MISJOINED")
    if not isinstance(score, (int, float)) or not 0 <= score <= 100:
        fail("evaluation.score must be between 0 and 100")
    should_connect = score >= 80 and required_passed is True and redline is False
    if (label == "CONNECTED") != should_connect:
        fail("evaluation label conflicts with score, required checks or redline")

    return data


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: validate_output.py <result.json>", file=sys.stderr)
        return 2
    try:
        data = validate(Path(sys.argv[1]))
    except (OSError, json.JSONDecodeError, ValueError) as error:
        print(f"INVALID: {error}", file=sys.stderr)
        return 1
    print(
        f"VALID: status={data['status']} "
        f"openings={len(data['openings'])} candidates={len(data['candidates'])}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
