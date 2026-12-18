"""Check interactive networks and inspect real ZIP downloads from file://."""

import csv
import io
import json
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1] / "pages"


def package(page, selector, count, photos, obs):
    with page.expect_download() as event:
        page.click(selector)
    with zipfile.ZipFile(event.value.path()) as archive:
        assert archive.testzip() is None
        manifest = json.loads(archive.read("manifest.json"))
        assert (
            len(manifest["species"]),
            manifest["images"],
            manifest["observations"],
        ) == (count, photos, obs)
        assert len(json.loads(archive.read("species.json"))) == count
        assert (
            len(
                list(
                    csv.DictReader(
                        io.StringIO(archive.read("species.csv").decode("utf-8-sig"))
                    )
                )
            )
            == count
        )
        assert (
            "observations.csv" in archive.namelist()
            if obs
            else "observations.csv" not in archive.namelist()
        )
        if obs:
            records = archive.read("observations.csv").decode("utf-8-sig")
            assert "OBS-2026-006" not in records
            assert "lat" not in records.splitlines()[0].split(",")
        for name in archive.namelist():
            if name.endswith(".jpg"):
                assert archive.read(name).startswith(b"\xff\xd8")
        assert sum(path.endswith(".jpg") for path in archive.namelist()) == photos


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.context.set_offline(True)
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "species.html").as_uri() + "?id=ray-nau")
    package(page, "#sp-download", 1, 1, 1)
    page.click("#sp-download-many")
    expect(page.locator("#pack-total")).to_contain_text("1 loài")
    page.fill("#pack-search", "nhen soi")
    page.click("#pack-all")
    package(page, "#pack-zip", 2, 2, 2)
    page.fill("#pack-search", "")
    page.check("#pack-images-only")
    expect(page.locator("#pack-list label:visible")).to_have_count(12)
    page.uncheck("#pack-images-only")
    page.click("#pack-all")
    package(page, "#pack-zip", 36, 12, 20)
    page.uncheck("#pack-obs")
    page.uncheck("#pack-photos")
    package(page, "#pack-zip", 36, 0, 0)
    page.click("#pack-clear")
    expect(page.locator("#pack-zip")).to_be_disabled()
    page.goto((ROOT / "ecology-web.html").as_uri())
    for scene in ["garden", "mangrove", "wetland", "rice"]:
        page.click('[data-scene="' + scene + '"]')
        assert page.locator(".net-node").count() >= 2
        assert page.evaluate(
            "document.querySelector('#kg-svg-stage').scrollWidth <= innerWidth"
        )
    page.locator(".net-edge").first.press("Enter")
    expect(page.locator("#kg-inspector h2")).to_contain_text("→")
    page.click("#net-pack")
    expect(page.locator("#pack-total")).to_contain_text("8 loài")
    page.goto((ROOT / "knowledge-graph.html").as_uri())
    page.click('[data-kg-hops="2"]')
    for value in page.locator("#kg-seed-select option").evaluate_all(
        "els=>els.map(e=>e.value)"
    ):
        page.select_option("#kg-seed-select", value)
        assert page.locator(".net-edge").count() > 0
        assert page.locator(".net-node").count() >= 2
    page.select_option("#kg-seed-select", "ray-nau")
    page.locator('[data-node="nhen-soi"]').press("Enter")
    expect(page.locator("#kg-inspector h2")).to_have_text("Nhện sói")
    page.get_by_text("Đặt làm trung tâm").click()
    expect(page.locator("#kg-seed-select")).to_have_value("nhen-soi")
    page.click("#kg-zoom-in")
    expect(page.locator("#kg-zoom-label")).to_have_text("125%")
    page.locator("#kg-conf-slider").press("End")
    expect(page.locator(".net-blank")).to_be_visible()
    page.click("#net-reset")
    page.fill("#net-search", "ray nau")
    assert page.locator("#net-rows button").count() >= 1
    assert not errors, errors
    browser.close()
print(
    "PASS ecology habitats, graph nodes and evidence, ZIP contents for one, multiple and all species"
)
