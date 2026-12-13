# -*- coding: utf-8 -*-
"""Lidea 选型 · 手册配图门禁：16 步逐页 eager 加载计数 + 截图 + 弹窗红线检查。
用法：仓库根起 python -m http.server 8093，再 python test/img-check.py
"""
import sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get("LIDEA_BASE", "http://127.0.0.1:8093/lidea-selector/")
OUT = Path(os.environ.get("LIDEA_SHOTS", Path(__file__).resolve().parent / "_img-shots"))
OUT.mkdir(exist_ok=True)
results = []

def check(name, cond, detail=""):
    results.append((name, bool(cond)))
    print(("[PASS] " if cond else "[FAIL] ") + name + (f" — {detail}" if detail else ""))

def js_click(page, sel):
    ok = page.evaluate("""(sel) => { const el = document.querySelector(sel); if (!el) return false; el.click(); return true; }""", sel)
    page.wait_for_timeout(120)
    return ok

def main():
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1000})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(BASE, wait_until="load")
        page.wait_for_selector("#wizStepper .wstep", timeout=15000)
        if page.locator("#pwGate.show").count():
            page.fill("#pwInput", "elf")
            js_click(page, "#pwBtn")
            page.wait_for_timeout(400)
        if page.locator("#hobbyNotice.show").count():
            js_click(page, "#hobbyNotice [data-close]")
            page.wait_for_timeout(300)
        check("页面无 JS 错误（加载时）", not errors, "; ".join(errors[:2]))

        # 红线：15万円优惠弹窗 untouched
        promo = page.evaluate("""() => ({
            jpy: window.LIDEA.quote.PROMO_JPY,
            wrap: !!document.getElementById('promoNotice'),
            btn: !!document.getElementById('pmUse')
        })""")
        check("红线：PROMO_JPY=150000 且弹窗 DOM  intact", promo["jpy"] == 150000 and promo["wrap"] and promo["btn"], str(promo))

        total_imgs = 0
        total_bad = 0
        shot_steps = {0, 2, 4, 8, 12, 13}
        for n in range(16):
            js_click(page, f'#wizStepper .wstep[data-step="{n}"]')
            page.wait_for_timeout(150)
            # spage 教训：lazy 图离屏 naturalWidth=0 属正常 → 先 eager 再计数
            stats = page.evaluate("""async () => {
                const imgs = [...document.querySelectorAll('#wizBody img, .wiz-body img, main img')];
                imgs.forEach(im => im.loading = 'eager');
                await Promise.all(imgs.map(im => im.complete ? 1 : new Promise(r => { im.onload = im.onerror = r; })));
                const bad = imgs.filter(im => !im.naturalWidth).map(im => im.getAttribute('src'));
                return { total: imgs.length, bad };
            }""")
            total_imgs += stats["total"]
            total_bad += len(stats["bad"])
            check(f"step {n:2d} 配图加载", stats["total"] > 0 and not stats["bad"],
                  f'{stats["total"]} 张' + (f' 失败:{stats["bad"][:3]}' if stats["bad"] else ''))
            if n in shot_steps:
                page.screenshot(path=str(OUT / f"step{n:02d}.png"), full_page=False)

        check("全部步骤配图 0 失败", total_bad == 0, f"共 {total_imgs} 张次")
        check("全程无 JS 错误", not errors, "; ".join(errors[:3]))
        browser.close()

    ok = all(c for _, c in results)
    print(f"\n{'✅ 全部通过' if ok else '❌ 有失败'}（{sum(1 for _, c in results if c)}/{len(results)}）")
    return 0 if ok else 1

if __name__ == "__main__":
    sys.exit(main())