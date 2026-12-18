"""Check camera, atlas and species flows with synthetic video and intercepted HTTP only."""

from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def camera(page):
    requests = []

    def recognize(route):
        req = route.request
        assert req.url == "http://localhost:5110/api/recognize"
        assert req.method == "POST"
        assert req.headers["content-type"].startswith("multipart/form-data; boundary=")
        body = req.post_data_buffer
        assert (
            body.count(b'name="image"') == 1
            and b"image/jpeg" in body
            and b"\xff\xd8" in body
        )
        requests.append(req.url)
        data = {
            "matches": [
                {
                    "label": "BPH",
                    "scientificName": "Nilaparvata lugens",
                    "vietnameseName": "Rầy nâu",
                    "confidence": 0.89,
                }
            ]
        }
        if len(requests) == 3:
            data["isStub"] = True
        route.fulfill(
            status=401 if len(requests) == 1 else 200,
            json=data,
            headers={"Access-Control-Allow-Origin": "*"},
        )

    page.route("**/api/recognize", recognize)
    page.goto((ROOT / "pages/identify.html").as_uri())
    for _ in range(2):
        page.click("#camera-open")
        expect(page.locator("#camera-snap")).to_be_enabled()
        track = page.evaluate_handle(
            "document.querySelector('video').srcObject.getTracks()[0]"
        )
        page.click("#camera-snap")
        expect(page.locator("#camera-send")).to_be_visible()
        expect(page.locator("#sample-result")).to_be_hidden()
        assert track.evaluate("t => t.readyState") == "ended"
        assert not requests
    page.click("#camera-send")
    expect(page.locator("#ai-upload-filename")).to_contain_text("đăng nhập")
    page.click("#camera-send")
    expect(page.locator("#camera-result")).to_contain_text("89%")
    expect(page.locator("#camera-result a")).to_have_attribute(
        "href", "species.html?id=ray-nau"
    )
    page.click("#camera-send")
    expect(page.locator("#camera-result")).to_contain_text("mô phỏng")
    assert len(requests) == 3
    page.click('[data-sample="blast"]')
    expect(page.locator("#sample-result")).to_be_visible()
    expect(page.locator("#ai-top1-name")).to_contain_text("Đạo ôn")
    expect(page.locator("#camera-send")).to_be_hidden()
    page.click("#camera-open")
    expect(page.locator("#camera-snap")).to_be_enabled()
    page.click('[data-mode="ask"]')
    assert page.evaluate("document.querySelector('video').srcObject === null")
    page.goto((ROOT / "pages/ask.html").as_uri())
    page.click('[data-mode="identify"]')
    page.evaluate("""() => {navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('Denied', 'NotAllowedError');
    }}""")
    page.click("#camera-open")
    expect(page.locator("#camera-fallback")).to_be_visible()
    expect(page.locator("#camera-send")).to_be_hidden()
    page.set_input_files(
        "#ai-upload-input",
        {"name": "nhen.png", "mimeType": "image/png", "buffer": b"xxx"},
    )
    expect(page.locator("#ai-upload-filename")).to_contain_text("Không đọc được")
    sample = page.locator("#ai-preview-img").get_attribute("src")
    page.set_input_files("#ai-upload-input", ROOT / "pages" / sample)
    expect(page.locator("#camera-send")).to_be_visible()
    expect(page.locator("#sample-result")).to_be_hidden()
    assert len(requests) == 3


def atlas(page):
    page.goto((ROOT / "pages/map.html").as_uri() + "?province=Long%20An")
    expect(page.locator(".atlas-region")).to_have_count(6)
    expect(page.locator("#map-province-select")).to_have_value("Tây Ninh")
    expect(page.locator("#atlas-description")).to_contain_text("Long An")
    expect(page.locator("#atlas-empty")).to_contain_text("Tây Ninh")
    expect(page.locator("#atlas-inspector")).to_be_hidden()
    aliases = page.evaluate("MEKONG.legacy.map(s=>[s,MEKONG.unit(s)])")
    assert len(aliases) == 13 and len(set(unit for old, unit in aliases)) == 6
    page.select_option("#map-province-select", "An Giang")
    expect(page.locator(".obs-row:visible")).to_have_count(2)
    expect(page.locator(".atlas-pins [data-site]:visible")).to_have_count(2)
    page.click("#pin-uminh")
    expect(page.locator("#inspector-station")).to_contain_text(
        "An Giang (Kiên Giang cũ)"
    )
    page.fill("#obs-search", "kien giang")
    expect(page.locator(".obs-row:visible")).to_have_count(1)
    page.fill("#obs-search", "")
    page.click("#atlas-legacy")
    expect(page.locator("#map-province-select")).to_have_value("Kiên Giang")
    expect(page.locator(".atlas-region")).to_have_count(13)
    page.select_option("#map-province-select", "Long An")
    expect(page.locator("#atlas-empty")).to_contain_text("Long An")
    expect(page.locator("#atlas-inspector")).to_be_hidden()
    page.select_option("#map-province-select", "all")
    page.locator("#pin-cantho").press("Enter")
    expect(page.locator("#map-province-select")).to_have_value("Cần Thơ")
    expect(page.locator("#inspector-title")).to_have_text("Nhện sói")
    expect(page.locator(".obs-row:visible")).to_have_count(1)
    page.click("#map-zoom-in")
    expect(page.locator("#map-zoom-label")).to_have_text("125%")
    page.click("#map-zoom-label")
    expect(page.locator("#map-zoom-label")).to_have_text("100%")
    page.select_option("#map-province-select", "all")
    for key, selector in [
        ("mask", ".mask-ring"),
        ("pins", ".atlas-pins"),
        ("labels", ".atlas-labels"),
        ("grid", "#wgs84-grid-overlay"),
    ]:
        layer = page.locator(selector).first
        expect(layer).to_be_visible()
        page.uncheck("#toggle-" + key)
        expect(layer).to_be_hidden()
        page.check("#toggle-" + key)
    page.select_option("#map-province-select", "Bến Tre")
    expect(page.locator("#atlas-inspector")).to_be_hidden()
    expect(page.locator("#obs-empty")).to_be_visible()
    page.locator(".region-btn").first.click()
    expect(page.locator(".obs-row:visible")).to_have_count(6)
    page.click("#atlas-current")
    expect(page.locator("#map-province-select")).to_have_value("core")
    page.goto((ROOT / "pages/province-atlas.html").as_uri() + "?province=Hậu%20Giang")
    expect(page.locator("#pa-prov-name")).to_have_text("TP. Cần Thơ")
    page.click('[data-pa-prov="An Giang"]')
    expected = page.evaluate("MEKONG.species('An Giang').length")
    expect(page.locator("#pa-species-list a")).to_have_count(expected)
    page.goto((ROOT / "index.html").as_uri())
    page.locator('#home-mekong-map [data-area="Tây Ninh"]').press("Enter")
    expect(page.locator("#hp-name")).to_have_text("Tây Ninh")
    expect(page.locator("#hp-coords")).to_contain_text("Long An")


def dossier(page):
    page.goto(
        (ROOT / "pages/species-360.html").as_uri() + "?id=ray-nau#sec-ecology",
        wait_until="commit",
    )
    page.wait_for_url("**/species.html?id=ray-nau#sec-ecology")
    expect(page.locator("#sp-chapter option")).to_have_count(15)
    page.click("#sp-view-mode-btn")
    expect(page.locator("[data-chapter]:visible")).to_have_count(1)
    page.select_option("#sp-chapter", "sec-ecology")
    expect(page.locator("#sp-web")).to_be_visible()
    page.click("#sp-next")
    expect(page.locator("#sec-distribution")).to_be_visible()
    page.click("#sp-prev")
    page.locator('#sp-web a[href$="id=nhen-soi"]:visible').click()
    expect(page.locator("#sp-title")).to_have_text("Nhện sói")
    expect(page.locator("#sp-chapter option")).to_have_count(9)
    expect(page.locator("#sec-lifecycle")).to_have_count(0)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            args=[
                "--use-fake-device-for-media-stream",
                "--use-fake-ui-for-media-stream",
            ]
        )
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        camera(page)
        atlas(page)
        dossier(page)
        assert not errors, errors
        browser.close()
    print(
        "PASS camera capture, retake, upload, server responses, map layers, filters and unified dossier"
    )
