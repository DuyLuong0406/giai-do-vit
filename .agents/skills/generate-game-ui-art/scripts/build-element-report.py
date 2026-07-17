#!/usr/bin/env python3
"""Build and validate the mandatory visual UI-element review report."""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
import tempfile
from pathlib import Path
from typing import Any

try:
    from PIL import Image, ImageDraw, ImageOps
except ImportError as error:  # pragma: no cover - exercised by the caller environment
    raise SystemExit("Pillow is required. Run this script in the bundled Codex Python runtime.") from error


ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]+$")


class InventoryError(ValueError):
    pass


def content_hash(inventory: dict[str, Any]) -> str:
    semantic = {key: value for key, value in inventory.items() if key != "review"}
    canonical = json.dumps(semantic, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return f"sha256:{hashlib.sha256(canonical.encode('utf-8')).hexdigest()}"


def read_inventory(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise InventoryError(f"Cannot read inventory {path}: {error}") from error
    if not isinstance(value, dict):
        raise InventoryError("Inventory root must be a JSON object.")
    return value


def require_id(value: Any, label: str) -> str:
    if not isinstance(value, str) or not ID_PATTERN.fullmatch(value):
        raise InventoryError(f"{label} must match {ID_PATTERN.pattern}.")
    return value


def validate_rect(rect: Any, label: str, width: int, height: int) -> tuple[int, int, int, int]:
    if not isinstance(rect, dict):
        raise InventoryError(f"{label} must be an object.")
    values = []
    for key in ("x", "y", "width", "height"):
        value = rect.get(key)
        if not isinstance(value, int) or isinstance(value, bool):
            raise InventoryError(f"{label}.{key} must be an integer.")
        values.append(value)
    x, y, rect_width, rect_height = values
    if x < 0 or y < 0 or rect_width < 1 or rect_height < 1:
        raise InventoryError(f"{label} must have non-negative origin and positive size.")
    if x + rect_width > width or y + rect_height > height:
        raise InventoryError(f"{label} exceeds the {width}x{height} reference bounds.")
    return x, y, rect_width, rect_height


def union_area(rects: list[tuple[int, int, int, int]]) -> int:
    if not rects:
        return 0
    x_edges = sorted({edge for x, _, width, _ in rects for edge in (x, x + width)})
    total = 0
    for left, right in zip(x_edges, x_edges[1:]):
        intervals = []
        for x, y, width, height in rects:
            if x < right and x + width > left:
                intervals.append((y, y + height))
        if not intervals:
            continue
        intervals.sort()
        covered_y = 0
        start, end = intervals[0]
        for next_start, next_end in intervals[1:]:
            if next_start > end:
                covered_y += end - start
                start, end = next_start, next_end
            else:
                end = max(end, next_end)
        covered_y += end - start
        total += (right - left) * covered_y
    return total


def validate_inventory(inventory: dict[str, Any], reference_size: tuple[int, int], require_approved: bool) -> dict[str, Any]:
    if inventory.get("schemaVersion") != 1:
        raise InventoryError("schemaVersion must be 1.")
    require_id(inventory.get("screenId"), "screenId")
    reference = inventory.get("reference")
    if not isinstance(reference, dict):
        raise InventoryError("reference is required.")
    width, height = reference_size
    if reference.get("width") != width or reference.get("height") != height:
        raise InventoryError(
            f"reference dimensions declare {reference.get('width')}x{reference.get('height')} "
            f"but the image is {width}x{height}."
        )
    if not str(reference.get("rightsDeclaration", "")).strip():
        raise InventoryError("reference.rightsDeclaration is required.")

    elements = inventory.get("elements")
    if not isinstance(elements, list) or not elements:
        raise InventoryError("elements must contain at least one item.")
    element_by_id: dict[str, dict[str, Any]] = {}
    element_rects: dict[str, tuple[int, int, int, int]] = {}
    for index, element in enumerate(elements):
        if not isinstance(element, dict):
            raise InventoryError(f"elements[{index}] must be an object.")
        element_id = require_id(element.get("id"), f"elements[{index}].id")
        if element_id in element_by_id:
            raise InventoryError(f"Duplicate element id: {element_id}.")
        expected_illustration = f"element-crops/{element_id}.png"
        if element.get("illustration") != expected_illustration:
            raise InventoryError(f"{element_id}.illustration must be {expected_illustration}.")
        element_rects[element_id] = validate_rect(element.get("sourceRect"), f"{element_id}.sourceRect", width, height)
        if not str(element.get("name", "")).strip() or not str(element.get("semanticRole", "")).strip():
            raise InventoryError(f"{element_id} needs a human-readable name and semanticRole.")
        require_id(element.get("componentId"), f"{element_id}.componentId")
        if element.get("status") not in {"captured", "needs-clarification"}:
            raise InventoryError(f"{element_id}.status is invalid.")
        questions = element.get("questions")
        if not isinstance(questions, list):
            raise InventoryError(f"{element_id}.questions must be an array.")
        confidence = element.get("confidence")
        if not isinstance(confidence, (int, float)) or isinstance(confidence, bool) or not 0 <= confidence <= 1:
            raise InventoryError(f"{element_id}.confidence must be between 0 and 1.")
        element_by_id[element_id] = element

    for element_id, element in element_by_id.items():
        parent_id = element.get("parentId")
        if parent_id and parent_id not in element_by_id:
            raise InventoryError(f"Unknown parentId {parent_id} for {element_id}.")
    visiting: set[str] = set()
    visited: set[str] = set()

    def visit(element_id: str) -> None:
        if element_id in visiting:
            raise InventoryError(f"Element parent cycle includes {element_id}.")
        if element_id in visited:
            return
        visiting.add(element_id)
        parent_id = element_by_id[element_id].get("parentId")
        if parent_id:
            visit(parent_id)
        visiting.remove(element_id)
        visited.add(element_id)

    for element_id in element_by_id:
        visit(element_id)

    ignored_regions = inventory.get("ignoredRegions")
    if not isinstance(ignored_regions, list):
        raise InventoryError("ignoredRegions must be an array, even when empty.")
    ignored_by_id: dict[str, dict[str, Any]] = {}
    ignored_rects: dict[str, tuple[int, int, int, int]] = {}
    for index, region in enumerate(ignored_regions):
        if not isinstance(region, dict):
            raise InventoryError(f"ignoredRegions[{index}] must be an object.")
        region_id = require_id(region.get("id"), f"ignoredRegions[{index}].id")
        if region_id in ignored_by_id or region_id in element_by_id:
            raise InventoryError(f"Duplicate element/ignored-region id: {region_id}.")
        expected_illustration = f"ignored-crops/{region_id}.png"
        if region.get("illustration") != expected_illustration:
            raise InventoryError(f"{region_id}.illustration must be {expected_illustration}.")
        if not str(region.get("reason", "")).strip():
            raise InventoryError(f"{region_id}.reason is required.")
        ignored_rects[region_id] = validate_rect(region.get("sourceRect"), f"{region_id}.sourceRect", width, height)
        ignored_by_id[region_id] = region

    coverage = inventory.get("coverage")
    if not isinstance(coverage, dict) or not isinstance(coverage.get("zones"), list) or not coverage["zones"]:
        raise InventoryError("coverage.zones must contain at least one zone.")
    minimum_ratio = coverage.get("minimumRatio")
    if not isinstance(minimum_ratio, (int, float)) or isinstance(minimum_ratio, bool) or not 0.9 <= minimum_ratio <= 1:
        raise InventoryError("coverage.minimumRatio must be between 0.9 and 1.")
    seen_zone_ids: set[str] = set()
    zone_rects: list[tuple[int, int, int, int]] = []
    mapped_element_ids: set[str] = set()
    mapped_ignored_ids: set[str] = set()
    for index, zone in enumerate(coverage["zones"]):
        if not isinstance(zone, dict):
            raise InventoryError(f"coverage.zones[{index}] must be an object.")
        zone_id = require_id(zone.get("id"), f"coverage.zones[{index}].id")
        if zone_id in seen_zone_ids:
            raise InventoryError(f"Duplicate coverage zone id: {zone_id}.")
        seen_zone_ids.add(zone_id)
        zone_rects.append(validate_rect(zone.get("sourceRect"), f"{zone_id}.sourceRect", width, height))
        element_ids = zone.get("elementIds")
        ignored_ids = zone.get("ignoredRegionIds")
        if not isinstance(element_ids, list) or not isinstance(ignored_ids, list):
            raise InventoryError(f"{zone_id} must define elementIds and ignoredRegionIds arrays.")
        if not element_ids and not ignored_ids:
            raise InventoryError(f"{zone_id} maps to no element or ignored region.")
        unknown_elements = set(element_ids) - set(element_by_id)
        unknown_ignored = set(ignored_ids) - set(ignored_by_id)
        if unknown_elements or unknown_ignored:
            raise InventoryError(f"{zone_id} references unknown ids: {sorted(unknown_elements | unknown_ignored)}.")
        mapped_element_ids.update(element_ids)
        mapped_ignored_ids.update(ignored_ids)

    unmapped_elements = set(element_by_id) - mapped_element_ids
    unmapped_ignored = set(ignored_by_id) - mapped_ignored_ids
    if unmapped_elements or unmapped_ignored:
        raise InventoryError(f"Coverage omits ids: {sorted(unmapped_elements | unmapped_ignored)}.")
    actual_ratio = union_area(zone_rects) / (width * height)
    if actual_ratio + 1e-9 < minimum_ratio:
        raise InventoryError(f"Coverage ratio {actual_ratio:.3f} is below required {minimum_ratio:.3f}.")

    review = inventory.get("review")
    if not isinstance(review, dict) or review.get("status") not in {"draft", "changes-requested", "approved"}:
        raise InventoryError("review.status must be draft, changes-requested, or approved.")
    current_hash = content_hash(inventory)
    unresolved = [
        element_id for element_id, element in element_by_id.items()
        if element.get("status") == "needs-clarification" or element.get("questions") or element.get("confidence", 0) < 0.8
    ]
    if review["status"] == "approved":
        if review.get("contentHash") != current_hash:
            raise InventoryError(
                f"Approval hash is stale: expected {current_hash}, received {review.get('contentHash')}."
            )
        if not str(review.get("approvedBy", "")).strip() or not str(review.get("approvedAt", "")).strip():
            raise InventoryError("Approved inventory requires approvedBy and approvedAt.")
        if unresolved:
            raise InventoryError(f"Approved inventory still has unresolved elements: {unresolved}.")
    if require_approved and review["status"] != "approved":
        raise InventoryError(f"Inventory is {review['status']}; developer approval is required before generation or Cocos mutation.")

    return {
        "contentHash": current_hash,
        "coverageRatio": actual_ratio,
        "elements": element_by_id,
        "elementRects": element_rects,
        "ignoredRegions": ignored_by_id,
        "ignoredRects": ignored_rects,
        "unresolved": unresolved,
    }


def crop_to_path(source: Image.Image, rect: tuple[int, int, int, int], target: Path) -> None:
    x, y, width, height = rect
    target.parent.mkdir(parents=True, exist_ok=True)
    source.crop((x, y, x + width, y + height)).save(target, format="PNG")


def create_contact_sheet(output_dir: Path, elements: list[dict[str, Any]]) -> Path:
    columns = 3
    tile_width, tile_height = 260, 220
    rows = (len(elements) + columns - 1) // columns
    sheet = Image.new("RGB", (columns * tile_width, rows * tile_height), "#20242B")
    draw = ImageDraw.Draw(sheet)
    for index, element in enumerate(elements):
        x = (index % columns) * tile_width
        y = (index // columns) * tile_height
        crop = Image.open(output_dir / element["illustration"]).convert("RGBA")
        preview = ImageOps.contain(crop, (tile_width - 20, tile_height - 55))
        px = x + (tile_width - preview.width) // 2
        py = y + 8 + (tile_height - 55 - preview.height) // 2
        sheet.paste(preview, (px, py), preview)
        draw.rectangle((x, y, x + tile_width - 1, y + tile_height - 1), outline="#596273")
        label = f"{element['id']} | {element['state']}"
        draw.text((x + 8, y + tile_height - 38), label[:42], fill="white")
        draw.text((x + 8, y + tile_height - 21), str(element["name"])[:42], fill="#B8C1D1")
    target = output_dir / "ui-element-contact-sheet.png"
    sheet.save(target, format="PNG")
    return target


def md_escape(value: Any) -> str:
    return str(value).replace("|", "\\|").replace("\n", " ")


def rect_label(rect: dict[str, int], width: int, height: int) -> str:
    return (
        f"px({rect['x']}, {rect['y']}, {rect['width']}, {rect['height']}); "
        f"normalized({rect['x'] / width:.4f}, {rect['y'] / height:.4f}, "
        f"{rect['width'] / width:.4f}, {rect['height'] / height:.4f})"
    )


def render_report(inventory: dict[str, Any], validation: dict[str, Any], output_dir: Path) -> str:
    width = inventory["reference"]["width"]
    height = inventory["reference"]["height"]
    review = inventory["review"]
    lines = [
        f"# UI Element Report — {inventory['screenId']}",
        "",
        "> This is the mandatory developer review gate. Do not generate final UI art, write `layout-spec.json`, or mutate Cocos until this inventory is approved.",
        "",
        "## Review gate",
        "",
        f"- Status: **{review['status']}**",
        f"- Inventory content hash: `{validation['contentHash']}`",
        f"- Elements: **{len(inventory['elements'])}**",
        f"- Intentionally ignored regions: **{len(inventory['ignoredRegions'])}**",
        f"- Coverage: **{validation['coverageRatio']:.2%}** (minimum {inventory['coverage']['minimumRatio']:.2%})",
        f"- Unresolved elements: **{len(validation['unresolved'])}**",
        "",
    ]
    if review["status"] == "approved":
        lines.extend([
            f"Approved by **{md_escape(review['approvedBy'])}** at `{review['approvedAt']}`.",
            "",
        ])
    else:
        lines.extend([
            "To approve, the developer confirms every crop, state, hierarchy, and omission below. Then set `review.status` to `approved`, copy the content hash above into `review.contentHash`, add `approvedBy`/`approvedAt`, and rerun with `--require-approved`.",
            "",
        ])
    lines.extend([
        "## Source reference",
        "",
        f"- Declared source: `{md_escape(inventory['reference']['path'])}`",
        f"- Rights: {md_escape(inventory['reference']['rightsDeclaration'])}",
        f"- Pixel size: {width} × {height}",
        "",
        "![Source reference](reference.png)",
        "",
        "## Element contact sheet",
        "",
        "![All extracted UI elements](ui-element-contact-sheet.png)",
        "",
        "## Coverage zones",
        "",
        "| Zone | Source rectangle | Elements | Ignored regions |",
        "|---|---|---|---|",
    ])
    for zone in inventory["coverage"]["zones"]:
        lines.append(
            f"| `{md_escape(zone['id'])}` — {md_escape(zone['name'])} | "
            f"{md_escape(rect_label(zone['sourceRect'], width, height))} | "
            f"{md_escape(', '.join(zone['elementIds']) or '—')} | "
            f"{md_escape(', '.join(zone['ignoredRegionIds']) or '—')} |"
        )
    lines.extend(["", "## Extracted elements", ""])
    for index, element in enumerate(inventory["elements"], start=1):
        parent = element.get("parentId", "screen root")
        interaction = element.get("interaction", {"type": "none"})
        lines.extend([
            f"### {index}. `{element['id']}` — {element['name']}",
            "",
            f"![{md_escape(element['name'])}]({element['illustration']})",
            "",
            "| Field | Agent interpretation |",
            "|---|---|",
            f"| Category / role | `{md_escape(element['category'])}` — {md_escape(element['semanticRole'])} |",
            f"| Parent / z-index | `{md_escape(parent)}` / `{md_escape(element.get('zIndex', 0))}` |",
            f"| Reusable component / state | `{md_escape(element['componentId'])}` / `{md_escape(element['state'])}` |",
            f"| Source rectangle | {md_escape(rect_label(element['sourceRect'], width, height))} |",
            f"| Content / asset plan | `{md_escape(element['contentPolicy'])}` / `{md_escape(element['assetStrategy'])}` |",
            f"| Dynamic / localized | `{element['dynamic']}` / `{element['localized']}` |",
            f"| Interaction | `{md_escape(interaction.get('type', 'none'))}` → `{md_escape(interaction.get('callback', '—'))}` |",
            f"| Responsive | `{md_escape(element['responsive']['mode'])}` at `{md_escape(element['responsive']['anchor'])}`, safe area `{element['responsive']['safeArea']}` |",
            f"| Nine-slice | `{element.get('nineSlice', {}).get('required', False)}` |",
            f"| Confidence / status | `{element['confidence']:.2f}` / `{md_escape(element['status'])}` |",
            f"| Visible content | {md_escape(element.get('visibleContent', '—')) or '—'} |",
            f"| Open questions | {md_escape('; '.join(element['questions']) or 'None')} |",
            "",
        ])
    if inventory["ignoredRegions"]:
        lines.extend(["## Intentionally ignored regions", ""])
        for region in inventory["ignoredRegions"]:
            lines.extend([
                f"### `{region['id']}` — {region['name']}",
                "",
                f"![{md_escape(region['name'])}]({region['illustration']})",
                "",
                f"Reason: {region['reason']}",
                "",
            ])
    lines.extend([
        "## Downstream traceability",
        "",
        "After approval, every extracted element must map to exactly one `layout-spec.json` element through `inventoryElementId`, or be explicitly represented as a runtime child of that element. Every generated/reused bitmap must also list the same element ID in `RESOURCE-REPORT.md`.",
        "",
    ])
    return "\n".join(lines)


def build_report(inventory_path: Path, output_dir: Path, require_approved: bool = False) -> dict[str, Any]:
    inventory_path = inventory_path.resolve()
    output_dir = output_dir.resolve()
    inventory = read_inventory(inventory_path)
    reference_value = inventory.get("reference", {}).get("path")
    if not isinstance(reference_value, str) or not reference_value.strip():
        raise InventoryError("reference.path is required.")
    reference_path = Path(reference_value)
    if not reference_path.is_absolute():
        reference_path = inventory_path.parent / reference_path
    if not reference_path.is_file():
        raise InventoryError(f"Reference image does not exist: {reference_path}")
    try:
        source = Image.open(reference_path).convert("RGBA")
    except OSError as error:
        raise InventoryError(f"Cannot decode reference image {reference_path}: {error}") from error
    validation = validate_inventory(inventory, source.size, require_approved)
    output_dir.mkdir(parents=True, exist_ok=True)
    source.save(output_dir / "reference.png", format="PNG")
    for element in inventory["elements"]:
        crop_to_path(source, validation["elementRects"][element["id"]], output_dir / element["illustration"])
    for region in inventory["ignoredRegions"]:
        crop_to_path(source, validation["ignoredRects"][region["id"]], output_dir / region["illustration"])
    create_contact_sheet(output_dir, inventory["elements"])
    report_path = output_dir / "UI-ELEMENT-REPORT.md"
    report_path.write_text(render_report(inventory, validation, output_dir), encoding="utf-8")
    return {
        "reportPath": str(report_path),
        "contentHash": validation["contentHash"],
        "approvalStatus": inventory["review"]["status"],
        "coverageRatio": round(validation["coverageRatio"], 6),
        "elementCount": len(inventory["elements"]),
        "unresolvedElementIds": validation["unresolved"],
    }


def sample_element(element_id: str, name: str, category: str, rect: dict[str, int], parent_id: str | None = None) -> dict[str, Any]:
    return {
        "id": element_id,
        "name": name,
        "category": category,
        "semanticRole": name.lower(),
        **({"parentId": parent_id} if parent_id else {}),
        "zIndex": 1,
        "componentId": element_id,
        "state": "default",
        "sourceRect": rect,
        "illustration": f"element-crops/{element_id}.png",
        "contentPolicy": "generated-bitmap" if category != "label" else "runtime-text",
        "assetStrategy": "generate" if category != "label" else "runtime",
        "visibleContent": "Confirm" if category == "label" else "",
        "dynamic": category == "label",
        "localized": category == "label",
        "interaction": {"type": "none"},
        "nineSlice": {"required": category in {"panel", "button"}},
        "responsive": {"mode": "fixed", "anchor": "center", "safeArea": False},
        "confidence": 0.95,
        "status": "captured",
        "questions": [],
    }


def self_test() -> None:
    with tempfile.TemporaryDirectory(prefix="ui-element-report-") as temp_value:
        root = Path(temp_value)
        reference = Image.new("RGB", (240, 160), "#202C46")
        draw = ImageDraw.Draw(reference)
        draw.rounded_rectangle((10, 10, 230, 150), radius=14, fill="#E9DFC5")
        draw.rounded_rectangle((70, 100, 170, 140), radius=8, fill="#D46C5C")
        draw.text((98, 115), "OK", fill="white")
        reference.save(root / "reference.png")
        elements = [
            sample_element("panel", "Main panel", "panel", {"x": 10, "y": 10, "width": 220, "height": 140}),
            sample_element("confirm-button", "Confirm button", "button", {"x": 70, "y": 100, "width": 100, "height": 40}, "panel"),
            sample_element("confirm-label", "Confirm label", "label", {"x": 95, "y": 110, "width": 50, "height": 20}, "confirm-button"),
        ]
        inventory = {
            "schemaVersion": 1,
            "screenId": "self-test-screen",
            "reference": {"path": "reference.png", "rightsDeclaration": "generated smoke fixture", "width": 240, "height": 160},
            "review": {"status": "draft"},
            "coverage": {
                "minimumRatio": 1,
                "zones": [{
                    "id": "whole-screen", "name": "Whole screen",
                    "sourceRect": {"x": 0, "y": 0, "width": 240, "height": 160},
                    "elementIds": [item["id"] for item in elements], "ignoredRegionIds": [],
                }],
            },
            "elements": elements,
            "ignoredRegions": [],
        }
        inventory_path = root / "ui-element-inventory.json"
        inventory_path.write_text(json.dumps(inventory, indent=2), encoding="utf-8")
        result = build_report(inventory_path, root / "report")
        report = Path(result["reportPath"]).read_text(encoding="utf-8")
        assert result["elementCount"] == 3
        assert report.count("![") == 5  # source, contact sheet, and one crop per element
        assert all((root / "report" / item["illustration"]).is_file() for item in elements)

        approved = copy.deepcopy(inventory)
        approved["review"] = {
            "status": "approved",
            "approvedBy": "smoke-test",
            "approvedAt": "2026-07-15T00:00:00Z",
            "contentHash": content_hash(approved),
        }
        inventory_path.write_text(json.dumps(approved, indent=2), encoding="utf-8")
        build_report(inventory_path, root / "approved-report", require_approved=True)

        approved["elements"][0]["name"] = "Changed after approval"
        inventory_path.write_text(json.dumps(approved, indent=2), encoding="utf-8")
        try:
            build_report(inventory_path, root / "stale-report", require_approved=True)
        except InventoryError as error:
            assert "stale" in str(error)
        else:
            raise AssertionError("A stale approval hash must be rejected.")
    print("UI element report self-test passed.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventory", type=Path)
    parser.add_argument("--output-dir", type=Path)
    parser.add_argument("--require-approved", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if args.inventory is None or args.output_dir is None:
        parser.error("--inventory and --output-dir are required unless --self-test is used.")
    try:
        print(json.dumps(build_report(args.inventory, args.output_dir, args.require_approved), ensure_ascii=False))
    except InventoryError as error:
        raise SystemExit(f"UI element inventory validation failed: {error}") from error


if __name__ == "__main__":
    main()
