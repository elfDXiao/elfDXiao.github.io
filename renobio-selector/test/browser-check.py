"""Run with Python, Playwright and Edge. Optional SITE_URL for published-site checks."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
url = os.getenv("SITE_URL", ROOT.as_uri()).rstrip("/")
with sync_playwright() as pw, TemporaryDirectory() as folder:
    out = Path(os.getenv("SCREEN_DIR", folder))
    browser = pw.chromium.launch(channel="msedge", headless=True)
    for width in (1366, 390):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
        page.on("dialog", lambda d: d.accept())
        page.goto(url + "/renobio-selector/index.html", wait_until="domcontentloaded")
        page.fill("#pwInput", "elf")
        page.click("#pwBtn")
        page.click("#hobbyNotice [data-close]")
        page.locator("#app").scroll_into_view_if_needed()
        page.evaluate("document.querySelector('#app').scrollIntoView()")
        assert "841,500" in page.inner_text("#sumJPY")
        assert page.get_attribute(".dl-box a", "href").endswith("13vGSnN0PviliCwdpHP-uxA?pwd=j67r")
        page.screenshot(path=out / f"start-{width}.jpg")
        page.click(".block-size .enlarge")
        page.click("#zoom")
        assert page.evaluate("detail.naturalWidth>0 && viewer.open")
        page.click("#close")
        page.click('[data-lang="ja"]')
        assert "サイズ" in page.inner_text("#wizBody")
        page.click('[data-lang="zh"]')
        page.click('[data-mode="plans"]')
        page.click('[data-key="planSize"][data-value="1014"]')
        assert "939,040" in page.inner_text("#sumJPY")
        page.click('[data-cold="1"]')
        assert "944,040" in page.inner_text("#sumJPY")
        page.click('[data-key="plan"][data-value="BK98A"]')
        assert "960,300" in page.inner_text("#sumJPY")
        page.click('[data-mode="edit"]')
        assert "960,300" in page.inner_text("#sumJPY")
        page.click('[data-lang="both"]')
        for step in range(14):
            page.click(f'[data-step="{step}"]')
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), step
            if step == 2:
                page.screenshot(path=out / f"wall-{width}.jpg")
            if step == 5:
                assert page.is_disabled('[data-value="X1"]')
            if step == 8:
                assert page.is_disabled('[data-value="B2"]')
        page.fill("#rate", "0.05")
        page.click("#btnFinish")
        assert "BLKS-1116LBB-B+CRL" in page.inner_text("#quoteDoc")
        assert "42,253" in page.inner_text("#quoteDoc")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        page.fill("#customerName", "Fit Test")
        with page.expect_download() as dl:
            page.click("#btnCsv")
        csv=dl.value.path().read_text(encoding="utf-8-sig")
        assert "Fit Test" in csv and "960300" in csv and "42253" in csv
        if width>700:
            pdf = page.pdf(format="A4", path=out / "fit.pdf")
            assert len(pdf)>20000
        page.click("#btnBack")
        page.click("#reset")
        page.click("#btnNext")
        page.click('[data-value="4A"]')
        page.click('[data-step="3"]')
        assert page.is_disabled('[data-value="D"]')
        page.click('[data-step="4"]')
        page.click('[data-value="K9"]')
        assert "848,500" in page.inner_text("#sumJPY")
        page.click("#btnNext")
        assert page.is_disabled('[data-value="W1"]')
        assert not errors,errors
        print("OK",width,page.url)
        page.close()
    browser.close()
