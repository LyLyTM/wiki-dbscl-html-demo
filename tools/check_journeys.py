"""Offline browser acceptance tests for navigation, saved searches and access previews."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT/'index.html').as_uri()


def check(browser):
    errors = []
    page = browser.new_page(viewport={'width':390, 'height':844}, reduced_motion='reduce')
    page.set_default_timeout(3500)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.context.set_offline(True)
    page.goto(HOME)
    page.locator('#wiki-mega-trigger').click()
    page.fill('#wiki-mega-filter','P107')
    expect(page.locator('#wiki-mega-panel a[data-page-code="P30"]')).to_be_visible()
    expect(page.locator('#wiki-mega-panel a[data-page-code="P30"]')).to_contain_text('P107')
    page.keyboard.press('Escape')
    expect(page.locator('#wiki-mega-trigger')).to_be_focused()
    page.locator('#home-search-input').fill('ray nau')
    page.locator('#home-search-form button').click()
    expect(page.locator('#result-count')).to_have_text('1 hồ sơ')
    page.select_option('[name="province"]','An Giang')
    page.click('#save-filter')
    page.fill('#save-form input','Tìm ở An Giang')
    page.click('#save-form button:first-child')
    expect(page.locator('#save-dialog')).not_to_be_visible()
    page.locator('main a[href="collections.html#tab-searches"]').first.click()
    page.locator('main a[href^="advanced-search.html?"]').first.click()
    expect(page.locator('[name="province"]')).to_have_value('An Giang')
    expect(page.locator('[name="q"]')).to_have_value('ray nau')
    page.fill('[name="q"]','khong khop')
    expect(page.locator('#results button')).to_be_visible()
    page.click('#results button')
    expect(page.locator('[name="q"]')).to_have_value('')
    page.keyboard.press('Control+k')
    page.fill('#wiki-cmd-input','P107')
    page.press('#wiki-cmd-input','Enter')
    page.wait_for_url('**/learn.html*')
    def visit(slug, frag=''):
        page.goto((ROOT/'pages'/f'{slug}.html').as_uri() + frag)

    visit('learn', '#tab-flashcards')
    page.get_by_role('button', name='Lật thẻ').click()
    page.get_by_role('button', name='Lưu vào Ôn tập').click()
    visit('learn', '#tab-review')
    assert page.evaluate("JSON.parse(localStorage.getItem('wiki_flashcard_review_v1') || '[]').length > 0")
    visit('field-trips', '#tab-checklist')
    page.locator('.j-check input').first.check()
    page.reload()
    expect(page.locator('.j-check input').first).to_be_checked()
    visit('disease-compare')
    before = page.input_value('#fg-left')
    page.click('#fg-swap')
    expect(page.locator('#fg-right')).to_have_value(before)
    visit('discover')
    page.fill('#directory-q','P118')
    expect(page.locator('#results a')).to_have_count(0)
    for role in ('member','entomologist','admin','director','guest'):
        page.locator('#wiki-role-dock summary').click()
        page.select_option('#role-switcher',role)
        page.keyboard.press('Escape')
        expect(page.locator('#results a')).to_have_count(int(role in ('admin','director')))
        assert page.evaluate('''role => {
          const w = window.WIKI_MANIFEST;
          const shown = [...document.querySelectorAll('#wiki-mega-panel a[data-page-code]')].map(a=>a.dataset.pageCode);
          return w.Pages.every(p => !p.showInNav || !w.MENU_GROUPS.includes(p.menuGroup) || shown.includes(p.code) === w.isPageAllowed(role,p.code));
        }''', role), role
    page.goto((ROOT/'pages/import-data.html').as_uri())
    page.wait_for_url('**/403.html*')
    page.goto(HOME)
    page.click('#wiki-theme-btn')
    expect(page.locator('html')).to_have_class('dark')
    for size in ('100','112','125'):
        page.evaluate("s=>localStorage.setItem('kb-text-size',s)",size)
        page.reload()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        expect(page.locator("html")).to_have_css("font-size", {"100":"16px","112":"18px","125":"20px"}[size])
    page.evaluate("WIKI_ROLES.setRole('admin')")
    visit('import-data')
    page.click('#rp-sample')
    page.click('#rp-commit')
    page.wait_for_url('**/import-data.html#tab-history')
    assert page.evaluate("JSON.parse(localStorage.wiki_imports_v1)[0].good.length > 0")
    visit('scheduled-reports')
    page.fill('#rp-name', 'Kiểm tra báo cáo')
    page.click('#rp-schedule button[type=submit]')
    page.reload()
    expect(page.locator('#rp-results')).to_contain_text('Kiểm tra báo cáo')
    print('PASS flashcards, checklist persistence, comparison, sample import and scheduled reports')
    assert not errors, errors
    print('PASS offline search, saved filters, keyboard, five roles, 403, dark mode and text size')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        check(pw.chromium.launch())
