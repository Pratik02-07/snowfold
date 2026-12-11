"""Run with Python, Playwright, and a Chromium browser (see README)."""

import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def run():
    with sync_playwright() as playwright:
        launch = {"channel": os.environ.get("SNOWFOLD_BROWSER", "chrome")}
        browser = playwright.chromium.launch(**launch)
        page = browser.new_page(viewport={"width": 800, "height": 600})
        page.route("http://snowfold.test/", lambda route: route.fulfill(
            content_type="text/html",
            body='<button onclick="this.textContent=\'Clicked\'">Click</button>'
                 '<div id="pad" style="width:300px;height:200px"></div>'
        ))
        module = ROOT / "snowfold.js"
        page.route("http://snowfold.test/snowfold.js", lambda route: route.fulfill(
            content_type="text/javascript", body=module.read_text() if module.exists() else ""
        ))
        page.goto("http://snowfold.test/")
        assert page.evaluate("""async () => {
            const { startSnowfold } = await import('./snowfold.js');
            if (typeof startSnowfold !== 'function') return false;
            window.start = startSnowfold;
            window.stopSnow = startSnowfold({drawSurface: document.querySelector('#pad')});
            return true;
        }"""), "The browser module must start a snowfall."
        canvas = page.locator("canvas")
        assert canvas.count() == 1
        pixels = """c => c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)"""
        assert canvas.evaluate(pixels), "The initial viewport must contain crystals."
        before = canvas.evaluate("c => c.toDataURL()")
        page.wait_for_function("a => document.querySelector('canvas').toDataURL() !== a", arg=before)
        page.evaluate("""() => {
            Object.defineProperty(document, 'hidden', {configurable: true, value: true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        hidden = canvas.evaluate("c => c.toDataURL()")
        page.wait_for_timeout(100)
        assert canvas.evaluate("c => c.toDataURL()") == hidden
        page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
        page.wait_for_function("a => document.querySelector('canvas').toDataURL() !== a", arg=hidden)
        page.get_by_role("button").click()
        assert page.get_by_role("button", name="Clicked").count() == 1
        # Capture the final crystal's actual canvas transform on pointer-up.
        page.evaluate("""() => {
            const ctx = document.querySelector('canvas').getContext('2d');
            const stroke = ctx.stroke.bind(ctx);
            ctx.stroke = () => {
              const {e, f} = ctx.getTransform();
              window.lastCrystal = [e, f];
              stroke();
            };
            document.addEventListener('pointerup', () => {window.releaseAt = window.lastCrystal}, {once:true});
        }""")
        page.mouse.move(40, 60)
        page.mouse.down()
        page.mouse.move(210, 90, steps=8)
        page.mouse.up()
        launch_at = page.evaluate("window.releaseAt")
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("() => !document.querySelector('canvas').getContext('2d').getImageData(0,0,800,600).data.some(v=>v)")
        page.mouse.move(100, 60)
        page.mouse.down()
        page.mouse.move(130, 90, steps=5)
        page.mouse.move(145, 80, steps=4)
        page.mouse.up()
        assert canvas.evaluate(pixels), "A reduced-motion sketch stays visible at release."
        still = canvas.evaluate("c => c.toDataURL()")
        page.wait_for_timeout(120)
        assert canvas.evaluate("c => c.toDataURL()") == still
        page.evaluate("document.body.style.minHeight = '1600px'; scrollTo(0,500)")
        page.wait_for_function("scrollY === 500")
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        offscreen_ink = canvas.evaluate(pixels)
        page.evaluate("scrollTo(0,0)")
        page.set_viewport_size({"width": 375, "height": 660})
        page.wait_for_function("() => document.querySelector('canvas').width === 375")
        page.evaluate("stopSnow(); stopSnow();")
        assert canvas.count() == 0
        assert page.locator("#pad").evaluate("p => p.style.touchAction") == ""
        page.emulate_media(reduced_motion="no-preference")
        page.evaluate("() => { window.stopSnow = window.start(); }")
        assert canvas.count() == 1
        page.evaluate("stopSnow()")
        assert canvas.count() == 0
        failures = []
        if any(abs(a-b) > 0.1 for a, b in zip(launch_at, [210, 90])):
            failures.append(f"First released crystal was drawn at {launch_at}, expected [210,90].")
        if offscreen_ink:
            failures.append("A stationary crystal must leave the viewport with the sketchpad.")
        assert not failures, failures

        def serve_demo(route):
            name = route.request.url.rsplit("/", 1)[-1]
            assets = {"index.html": "text/html", "demo.js": "text/javascript",
                     "specimen.js": "text/javascript", "style.css": "text/css",
                     "snowfold.js": "text/javascript"}
            if name in assets:
                source = ROOT / name if name == "snowfold.js" else ROOT / "site" / name
                route.fulfill(content_type=assets[name], body=source.read_bytes())
            else:
                route.fulfill(status=404)

        page.route("http://snowfold.test/demo/**", serve_demo)
        page.emulate_media(reduced_motion="reduce")
        page.goto("http://snowfold.test/demo/index.html")
        page.wait_for_function("document.querySelector('#specimen').getContext('2d').getImageData(0,0,10,10).data.some(v=>v)")
        specimen = page.locator("#specimen")
        original = specimen.evaluate("c => c.toDataURL()")
        page.locator("#pad").click()
        assert specimen.evaluate("c => c.toDataURL()") == original, "An empty tap should restore the sample."
        browser.close()
        print("Passed browser checks for drift, visibility, click-through, release origin, reduced motion, scroll, tap, resize and cleanup.")


if __name__ == "__main__":
    run()
