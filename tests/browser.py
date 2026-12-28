"""Run with Python Playwright while npm run preview is serving the build."""
import json
import os
import shutil

from playwright.sync_api import expect, sync_playwright

URL = os.environ.get("BIOCHEM_URL", "http://127.0.0.1:4173/").rstrip("/") + "/"
STORAGE = "biochem.progress.1"


def exercise(pw, fallback=False):
    args = ["--disable-webgl"] if fallback else ["--enable-unsafe-swiftshader"]
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=args)
    page = browser.new_page(viewport={"width": 375 if fallback else 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(12000)
    page.goto(URL + "#glycolysis")

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.locator("dialog").evaluate_all("els => els.every(d=>d.scrollWidth<=d.clientWidth+1)")

    page.wait_for_selector(".path-area.flat" if fallback else ".path-area.ready")
    expect(page.locator(".path-stop")).to_have_count(10)
    page.locator(".path-stop").last.click()
    expect(page.locator(".path-label")).to_contain_text("Pyruvate")
    click("Reset view")
    expect(page.locator(".path-label")).to_contain_text("Glucose 6-phosphate")
    click("Full screen")
    click("Forward")
    click("Exit full screen")
    click("Hide labels")
    expect(page.locator(".path-label")).to_have_count(0)
    click("Show labels")
    click("3D view")
    click("Rebuild")
    expect(page.locator(".rebuild button")).to_have_count(11)
    click("Shuffle")
    click("Rebuild")
    click("Diagram")
    expect(page.locator(".flow button")).to_have_count(10)
    fits()
    if fallback:
        click("Library")
        fits()
        click("Integration")
        expect(page.locator(".cards .item")).to_have_count(9)
        page.locator(".item").first.click()
        click("Clinical")
        expect(page.locator(".clinical-icon")).to_be_visible()
        click("Full lesson")
        expect(page.locator("dialog table")).to_be_visible()
        fits()
        click("Close")
        click("Progress")
        fits()
        assert not errors, errors
        browser.close()
        return

    click("3D Lab")
    expect(page.locator(".models button")).to_have_count(25)
    click("Close")
    page.keyboard.press("/")
    query = page.get_by_label("Search lessons")
    expect(query).to_be_focused()
    expect(page.locator(".cards .item")).to_have_count(71)
    for chapter in range(1, 34):
        page.get_by_label("Textbook chapter").select_option(str(chapter))
        assert page.locator(".cards .item").count() > 0, chapter
    page.get_by_label("Textbook chapter").select_option("")
    query.fill("beta oxidation")
    query.press("Enter")
    expect(page.locator("h1")).to_contain_text("β-oxidation")
    click("Bookmark lesson")
    click("Note")
    page.get_by_label("Notes", exact=True).fill("Remember activation cost.")
    page.reload()
    click("Progress")
    click("Notes (1)")
    page.locator(".note-row").click()
    expect(page.get_by_label("Notes", exact=True)).to_have_value("Remember activation cost.")
    click("Recall")
    click("Show hint")
    click("Reveal answer")
    click("With help")
    click("Review")
    click("5 mixed questions")
    for index in range(1, 6):
        expect(page.locator(".tabs")).to_contain_text(f"Question {index} of 5")
        question = page.locator("aside h2").inner_text()
        page.keyboard.press("ArrowRight")
        expect(page.locator("aside h2")).to_have_text(question)
        expect(page.get_by_label("Timeline")).to_be_disabled()
        click("Reveal answer")
        click("Got it" if index < 5 else "Again")
    expect(page.locator("dialog [role=status]")).to_contain_text("4 of 5")
    click("Close")
    click("Progress")
    expect(page.locator(".overview")).to_contain_text("4 of 307")
    with page.expect_download() as download:
        click("Export")
    backup = download.value.path()
    data = json.loads(backup.read_text())
    assert data["saved"] == ["oxidation"] and len(data["records"]) == 6
    uploader = page.locator('input[type="file"]')
    uploader.set_input_files({"name":"bad.json", "mimeType":"application/json", "buffer":b"{}"})
    expect(page.locator("dialog [role=status]")).to_contain_text("valid biochem backup")
    page.evaluate("key=>localStorage.setItem(key,'unreadable')", STORAGE)
    page.reload()
    expect(page.locator(".storage-alert")).to_be_visible()
    assert page.evaluate("key=>localStorage.getItem(key)", STORAGE) == "unreadable"
    click("Progress")
    page.once("dialog", lambda dialog: dialog.accept())
    uploader.set_input_files(backup)
    expect(page.locator("dialog [role=status]")).to_contain_text("Progress restored")
    assert json.loads(page.evaluate("key=>localStorage.getItem(key)", STORAGE)) == data
    assert not errors, errors
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        exercise(playwright, fallback=True)
        print("Mobile and no-WebGL checks passed")
        exercise(playwright)
        print("Desktop, chapter, review, note and backup checks passed")
