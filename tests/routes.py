"""Open each built lesson and verify the viewer and full reading at phone width."""
import json
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright
import shutil
from browser import URL

root = Path(__file__).resolve().parents[1]
catalog = """
  import {library} from './src/catalog.js'
  console.log(JSON.stringify(library.map(({id,title,steps})=>[id,title,steps.length])))
"""
lessons = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e", catalog], cwd=root
))

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 360, "height": 780})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("console", lambda m: errors.append(m.text[:140]) if m.type == "error" else None)
    page.set_default_timeout(16000)
    page.goto(URL)
    models = 0
    for uid, title, count in lessons:
        page.evaluate("id=>location.hash=id", uid)
        page.wait_for_function("title=>document.querySelector('h1')?.innerText.trim()===title", arg=title)
        assert page.locator(".segments button").count() == count, uid
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), uid
        if page.locator(".scene").count():
            models += 1
            page.wait_for_selector('.scene canvas[style*="opacity: 1"]')
            if uid not in ["tca","transcription","translation","replication"]:
                assert page.locator(".path-stop").count() == count, uid
                page.locator(".path-stop").last.click()
                assert page.locator(".path-stop").last.get_attribute("aria-current") == "step", uid
        page.locator(".under button").first.evaluate("b=>b.click()")
        page.wait_for_selector("dialog article")
        assert page.locator("article section").count() == count, uid
        assert page.locator("article table").count() == 1, uid
        page.locator("dialog header button").evaluate("b=>b.click()")
    assert models == 25 and not errors, errors
    print(len(lessons), "lessons,", sum(row[2] for row in lessons), "steps,", models, "3D scenes")
    browser.close()
