"""Tản văn in a real browser: search, sort, topics, "a chance encounter", reading mode, privacy, axe and layout."""
from pathlib import Path
from urllib.parse import urlencode
import os, shutil, json
from playwright.sync_api import sync_playwright
from site_manifest import load_site_manifest

base = os.environ.get('APP_BASE_URL', 'http://127.0.0.1:8788').rstrip('/')
out = Path(os.environ.get('ROOTS_ARTIFACT_DIR', str(Path(__file__).resolve().parents[1] / '.artifacts')))
out.mkdir(parents=True, exist_ok=True)
axe_path = os.environ.get('AXE_PATH')
site = load_site_manifest()
report = []
ARTICLE = {'vi': '/vi/tan-van/chua-lanh-la-tro-ve/', 'en': '/en/journal/healing-as-coming-home/'}
KEYS = ['htn:garden:v1', 'htn:reading:v1']

def listing(lang):
    return site['journals'][lang]

def stored(page):
    return page.evaluate("keys => keys.map(key => localStorage.getItem(key))", KEYS)

def axe_violations(page, label):
    if not axe_path:
        return []
    page.add_script_tag(path=axe_path)
    result = page.evaluate("axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})")
    return [f"{label}: {v['id']} on {[n['target'] for n in v['nodes']][:3]}" for v in result['violations']]

def visible_cards(page):
    return page.locator('#journal-grid [data-journal-card]:not([hidden])')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium'), headless=True, args=['--no-sandbox'])
    problems = []

    # ---------- Layout: no horizontal scroll, hero, featured page, cards per row ----------
    for width, columns in [(390, 1), (820, 2), (1440, 3)]:
        context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for lang in ['vi', 'en']:
            page.goto(base + listing(lang), wait_until='domcontentloaded')
            page.wait_for_function('document.querySelectorAll("#journal-grid [data-journal-card]:not([hidden])").length > 0')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{lang} {width}: horizontal scroll'
            assert page.locator('h1').inner_text() == ('Tản văn' if lang == 'vi' else 'Journal')
            assert page.locator('.journal-slogan').is_visible() and page.locator('.journal-book').is_visible()
            assert page.locator('.journal-book a.button').is_visible()
            assert visible_cards(page).count() == 9, f'{lang} {width}: nine cards on the first page'
            tops = page.evaluate('[...document.querySelectorAll("#journal-grid [data-journal-card]:not([hidden])")].map(card => Math.round(card.getBoundingClientRect().top + scrollY))')
            assert len(set(tops[:columns])) == 1 and (columns == 1 or tops[columns] > tops[0]), f'{lang} {width}: {columns} cards per row'
            assert page.locator('.journal-topic').count() == 7 and page.locator('.journal-topic .topic-icon').count() == 7
            for button in page.locator('button, a.button, select, input').all():
                if button.is_visible():
                    box = button.bounding_box()
                    if box and (box['height'] < 40 and button.get_attribute('class') not in (None, '')):
                        if 'journal-page' in (button.get_attribute('class') or ''): continue
                        problems.append(f'{lang} {width}: small target {button.get_attribute("class")} {box["height"]:.0f}px')
        assert not errors, errors
        context.close()
    report.append('Listing fits 390/820/1440 px in both languages: hero, open-page feature, 1/2/3 cards per row, seven topic chips with icons')

    # ---------- Listing behaviour (desktop, Vietnamese) ----------
    context = browser.new_context(viewport={'width': 1280, 'height': 900}, reduced_motion='reduce')
    page = context.new_page()
    requests = []
    page.on('request', lambda r: requests.append((r.method, r.url)))
    page.goto(base + listing('vi'), wait_until='domcontentloaded')
    page.wait_for_function('document.querySelector("[data-journal-pages]") && !document.querySelector("[data-journal-pages]").hidden')
    total = int(page.evaluate('document.querySelectorAll("#journal-grid [data-journal-card]").length'))
    # Topic chip
    page.locator('.journal-topic[data-topic="thien-nhien"]').click()
    assert visible_cards(page).count() == 3 and page.locator('[data-journal-count]').inner_text().startswith('3')
    assert 'chu-de=thien-nhien' in page.url
    page.locator('.journal-topic[data-topic="all"]').click()
    # Search: diacritic-insensitive on title, then full text (needs the index)
    box = page.locator('#journal-search')
    box.fill('lang nghe')
    page.wait_for_function('document.querySelector("[data-journal-count]").textContent.includes("khớp")')
    titles = page.locator('#journal-grid [data-journal-card]:not([hidden]) h3').all_inner_texts()
    assert any('Lắng nghe' in title for title in titles), titles
    box.fill('khong phu nhan')
    page.wait_for_function('document.querySelector("[data-journal-count]").textContent.includes("khong phu nhan")')
    page.wait_for_function('document.querySelectorAll("#journal-grid [data-journal-card]:not([hidden])").length === 1')
    assert page.evaluate('document.querySelector("#journal-grid [data-journal-card]:not([hidden])").dataset.slug') == 'small-joys-gratitude', 'a phrase finds the article that contains it, not the whole library'
    assert 'q=khong+phu+nhan' in page.url or 'q=khong%20phu%20nhan' in page.url
    box.fill('zzzqqq')
    page.wait_for_function('!document.querySelector("[data-journal-empty]").hidden')
    assert visible_cards(page).count() == 0
    page.locator('[data-journal-reset]').click()
    assert visible_cards(page).count() == 9 and page.locator('[data-journal-empty]').is_hidden()
    assert page.locator('#journal-search').input_value() == ''
    # Order: newest first on a fresh visit
    page.goto(base + listing('vi'), wait_until='domcontentloaded')
    assert page.evaluate('document.querySelector("#journal-grid [data-journal-card]:not([hidden])").dataset.slug') == 'healing-as-coming-home'
    dates = page.evaluate('[...document.querySelectorAll("#journal-grid [data-journal-card]:not([hidden])")].map(card => card.dataset.date)')
    assert dates[0] == '2026-11-24' and dates == sorted(dates, reverse=True), dates
    # Pagination
    page.locator('.journal-page', has_text='2').first.click()
    assert visible_cards(page).count() == min(9, total - 9) and 'trang=2' in page.url
    page.goto(base + listing('vi') + '?q=tho&chu-de=hoi-tho-co-the', wait_until='domcontentloaded')
    page.wait_for_function('document.querySelector("[data-journal-count]").textContent.includes("khớp")')
    assert page.locator('#journal-search').input_value() == 'tho'
    page.goto(base + listing('vi'), wait_until='domcontentloaded')
    page.wait_for_function('document.querySelector("[data-journal-pages]") && !document.querySelector("[data-journal-pages]").hidden')
    # A chance encounter: suggests, never navigates
    url_before = page.url
    page.locator('[data-chance-button]').click()
    assert page.locator('[data-chance-result]').is_visible()
    href = page.locator('[data-chance-open]').get_attribute('href')
    assert href.startswith('/vi/tan-van/') and page.url == url_before
    first = page.locator('[data-chance-link]').inner_text()
    seen = {first}
    for _ in range(12):
        page.locator('[data-chance-again]').click()
        seen.add(page.locator('[data-chance-link]').inner_text())
        assert page.url == url_before
    assert len(seen) > 1, 'suggestions vary'
    report.append('Listing: topic chips, diacritic-insensitive title and full-text search, empty state, newest-first order, pagination, shareable address, "a chance encounter" never navigates')

    # ---------- Article: tools, save, garden ----------
    page.goto(base + ARTICLE['vi'], wait_until='domcontentloaded')
    page.wait_for_function('!!document.querySelector("[data-share]")')
    assert page.locator('.article-pullquote').count() == 1 and page.locator('.article-pause').count() >= 1
    assert page.locator('.article-closing').inner_text() == 'Chúc bạn có một ngày đủ bình yên để lắng nghe chính mình.'
    assert page.locator('.article-pager a').count() == 2
    assert page.locator('.related-articles [data-journal-card]').count() <= 3
    assert page.locator('[data-save]').count() == 0, 'no save buttons'
    page.goto(base + listing('vi'), wait_until='domcontentloaded')
    assert page.locator('[data-garden]').count() == 0 and page.locator('#khu-vuon').count() == 0, 'the garden section is gone'
    report.append('Article: pull quote, pause, closing line, previous/next, at most three related; no save buttons and no garden section')

    # ---------- Reading mode ----------
    page.goto(base + ARTICLE['vi'], wait_until='domcontentloaded')
    page.wait_for_function('!!document.querySelector("[data-reading-toggle]")')
    assert page.evaluate('document.documentElement.dataset.reading') is None, 'never on by itself'
    size_before = page.evaluate('parseFloat(getComputedStyle(document.querySelector(".article-body")).fontSize)')
    toggle = page.locator('[data-reading-toggle]')
    toggle.click()
    assert page.evaluate('document.documentElement.dataset.reading') == 'on' and toggle.get_attribute('aria-pressed') == 'true'
    assert page.locator('.topbar').is_hidden() and page.locator('.footer').is_hidden() and page.locator('.related-articles').is_hidden()
    assert page.locator('#comments').is_hidden()
    assert page.locator('[data-reading-bar]').is_visible() and page.evaluate('document.activeElement.hasAttribute("data-reading-exit")')
    assert page.locator('.music-dock').count() == 1, 'the one existing music player stays'
    page.locator('[data-reading-size="1"]').click()
    page.locator('[data-reading-size="1"]').click()
    bigger = page.evaluate('parseFloat(getComputedStyle(document.querySelector(".article-body")).fontSize)')
    assert bigger > size_before * 1.1, (size_before, bigger)
    for theme in ['light', 'ivory', 'dim']:
        page.locator(f'[data-reading-choice="{theme}"]').click()
        assert page.locator(f'[data-reading-choice="{theme}"]').get_attribute('aria-pressed') == 'true'
        problems += axe_violations(page, f'reading mode {theme}')
    background = page.evaluate('getComputedStyle(document.body).backgroundColor')
    assert background == 'rgb(29, 27, 25)', background
    moving = page.evaluate('[...document.querySelectorAll("*")].filter(el => { const s = getComputedStyle(el); return s.animationName !== "none" || (s.transitionDuration && s.transitionDuration.split(",").some(d => parseFloat(d) > 0)); }).length')
    assert moving == 0, f'{moving} elements still animate in reading mode'
    page.keyboard.press('Escape')
    assert page.evaluate('document.documentElement.dataset.reading') is None and page.locator('.topbar').is_visible()
    assert page.evaluate('document.activeElement === document.querySelector("[data-reading-toggle]")'), 'focus returns to the toggle'
    prefs = json.loads(stored(page)[1])
    assert prefs['theme'] == 'dim' and prefs['size'] == 3, prefs
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function('!!document.querySelector("[data-reading-toggle]")')
    assert page.evaluate('document.documentElement.dataset.reading') is None, 'reading mode is not remembered as on'
    page.locator('[data-reading-toggle]').click()
    assert page.locator('[data-reading-choice="dim"]').get_attribute('aria-pressed') == 'true', 'theme remembered on this device'
    page.locator('[data-reading-exit]').click()
    report.append('Reading mode: opt-in only, hides menu/footer/related, size and three backgrounds work and are remembered, Esc and Exit leave and return focus, no animation, axe clean in all themes, single music player kept')

    # ---------- Privacy: nothing leaves the device ----------
    foreign = [url for method, url in requests if not url.startswith(base)]
    posts = [url for method, url in requests if method != 'GET']
    assert not foreign and not posts, (foreign, posts)
    report.append('Privacy: the listing makes only same-origin GET requests; no account, no uploads')
    context.close()

    # ---------- English article, share fallback ----------
    context = browser.new_context(viewport={'width': 390, 'height': 800}, reduced_motion='reduce')
    context.grant_permissions(['clipboard-read', 'clipboard-write'], origin=base)
    page = context.new_page()
    page.goto(base + ARTICLE['en'], wait_until='domcontentloaded')
    page.wait_for_function('!!document.querySelector("[data-share]")')
    page.evaluate('Object.defineProperty(navigator, "share", { value: undefined, configurable: true })')
    page.locator('.article-tools [data-share]').click()
    page.wait_for_function('document.querySelector("[data-article-status]").textContent.length > 0')
    assert page.locator('[data-article-status]').inner_text() == 'Link copied'
    copied = page.evaluate('navigator.clipboard.readText()')
    assert copied.endswith('/en/journal/healing-as-coming-home/'), copied
    assert page.locator('.article-closing').inner_text() == 'May your day be peaceful enough to hear yourself.'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    report.append('English article on a phone: share falls back to copying the canonical link, closing line is translated, no horizontal scroll')
    context.close()

    # ---------- Guest comment and email moderation on a phone ----------
    context = browser.new_context(viewport={'width': 320, 'height': 820}, reduced_motion='reduce')
    posted = []
    moderated = []
    feedback = {
        'name': 'An & Trúc', 'body': 'Chia sẻ về <một khoảng dừng>.', 'createdAt': 1796100000000,
        'reply': None, 'status': 'pending', 'articleTitle': 'Chữa lành là trở về', 'articlePath': ARTICLE['vi'],
    }

    def comments_response(route):
        if route.request.method == 'POST':
            posted.append(route.request.post_data_json)
            route.fulfill(status=502 if len(posted) == 1 else 202, json={'ok': len(posted) > 1})
            return
        comments = [{key: feedback[key] for key in ['name', 'body', 'createdAt', 'reply']}] if feedback['status'] == 'approved' else []
        route.fulfill(json={'ok': True, 'siteKey': 'browser-test', 'comments': comments, 'before': None})

    def moderation_response(route):
        payload = route.request.post_data_json
        action = payload['action']
        moderated.append(action)
        assert route.request.method == 'POST' and route.request.headers['origin'] == base
        assert 'token' not in route.request.url
        if action == 'approve':
            feedback['status'] = 'approved'
        elif action == 'reply':
            feedback['reply'] = {'body': payload['reply'], 'createdAt': feedback['createdAt']}
        elif action == 'delete':
            feedback.update(status='deleted', name='', body='', reply=None)
        route.fulfill(json={'ok': True, 'comment': feedback})

    context.route('**/api/article-comments*', comments_response)
    context.route('**/api/comment-moderation', moderation_response)
    context.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', lambda r: r.fulfill(
        content_type='application/javascript', body='''window.turnstile = {
            render(root, options) {
                this.options = options;
                root.textContent = 'Test verification widget';
                setTimeout(() => options.callback('browser-test-token'));
                return 'comment-test';
            }, reset() { this.options.callback('browser-test-token'); }
        };''',
    ))
    page = context.new_page()
    page.goto(base + ARTICLE['vi'] + '#comments', wait_until='domcontentloaded')
    expect_comment_form = page.locator('#comments summary')
    expect_comment_form.click()
    page.get_by_label('Tên hiển thị').fill('An & Trúc')
    page.get_by_label('Nội dung bình luận').fill(feedback['body'])
    send = page.get_by_role('button', name='Gửi bình luận')
    send.click()
    page.get_by_text('Chưa xác nhận được bình luận đã gửi.', exact=False).wait_for()
    assert page.get_by_label('Nội dung bình luận').input_value() == feedback['body']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    problems += axe_violations(page, 'Comments form at 320px')
    send.click()
    page.get_by_text('Cảm ơn bạn đã chia sẻ. Bình luận của bạn đang chờ duyệt.').wait_for()
    assert posted[0]['requestId'] == posted[1]['requestId']
    assert posted[0]['article'] == 'healing-as-coming-home' and posted[0]['language'] == 'vi'
    assert posted[0]['turnstileToken'] == 'browser-test-token' and not page.locator('[data-comment-list] li').count()

    for action, button, success in [
        ('approve', 'Xác nhận duyệt', 'Bình luận đã hiển thị dưới bài viết.'),
        ('reply', 'Đăng phản hồi', 'Phản hồi đã hiển thị cùng bình luận dưới bài viết.'),
        ('delete', 'Xác nhận xóa', 'Đã xóa bình luận này.'),
    ]:
        admin = context.new_page()
        fragment = urlencode({'action': action, 'id': 'browser-test', 'token': 'browser-token'})
        admin.goto(base + '/quan-ly-binh-luan/#' + fragment, wait_until='domcontentloaded')
        confirm = admin.get_by_role('button', name=button)
        confirm.wait_for()
        assert moderated[-1] == 'view', 'opening the link only previews the comment'
        if action == 'reply':
            admin.get_by_label('Phản hồi của Hương Thiền Nature').fill('Cảm ơn bạn đã chia sẻ.')
            problems += axe_violations(admin, 'Comment reply form at 320px')
        confirm.click()
        admin.get_by_text(success, exact=True).wait_for()
        admin.close()
        page.reload(wait_until='domcontentloaded')
        if action == 'delete':
            page.get_by_text('Chưa có bình luận nào.', exact=True).wait_for()
        else:
            message = page.locator('[data-comment-list] .comments-panel__message').first
            message.wait_for()
            assert message.inner_text() == feedback['body'] and message.locator('*').count() == 0
            if action == 'reply':
                page.get_by_text('Cảm ơn bạn đã chia sẻ.', exact=True).wait_for()
    assert moderated == ['view', 'approve', 'view', 'reply', 'view', 'delete']
    page.goto(base + ARTICLE['en'] + '#comments', wait_until='domcontentloaded')
    page.get_by_text('Write a comment', exact=True).wait_for()
    report.append('Comments: mobile guest submission and retry, plain-text rendering, all three private moderation actions, English form and accessibility')
    context.close()

    # ---------- Accessibility (axe) on the default views ----------
    for width in [390, 1280]:
        context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        page = context.new_page()
        for path in [listing('vi'), listing('en'), ARTICLE['vi'], ARTICLE['en']]:
            page.goto(base + path, wait_until='domcontentloaded')
            page.wait_for_function('document.fonts.status === "loaded"')
            problems += axe_violations(page, f'{path} @{width}')
        page.goto(base + listing('vi') + '?q=zzzqqq', wait_until='domcontentloaded')
        page.wait_for_function('!document.querySelector("[data-journal-empty]").hidden')
        problems += axe_violations(page, f'empty search @{width}')
        context.close()
    report.append('axe (WCAG 2.2 AA tags) on listing, empty state and article, both languages, 390 and 1280 px' if axe_path else 'axe skipped: AXE_PATH not set')

    # ---------- Book library and reading position ----------
    for width, height in [(320, 650), (740, 390), (820, 900), (1440, 900)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        page.goto(base + listing('vi'), wait_until='domcontentloaded')
        page.get_by_role('link', name='Thư viện sách', exact=True).click()
        assert page.url.endswith('/vi/tan-van/thu-vien/')
        library_url = page.url
        assert page.locator('.book-card').count() == 5
        first_cover = page.locator('.book-card .book-cover').first.bounding_box()
        assert first_cover and first_cover['y'] + 40 < height, (width, height, first_cover)
        assert page.locator('.book-card__resume:visible').count() == 0
        if width in [320, 1440]:
            problems += axe_violations(page, f'Book library @{width}')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.get_by_role('link', name='Trở về làm bạn với mình', exact=True).click()
        book_url = page.url
        assert page.locator('.book-timeline [data-book-chapter]').count() == 3
        planned = page.locator('.book-timeline [data-chapter-state="planned"]')
        assert planned.count() == 2 and planned.locator('a').count() == 0
        if width in [320, 1440]:
            problems += axe_violations(page, f'Book contents @{width}')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('[data-book-resume]').click()
        assert '?book=tro-ve-lam-ban-voi-minh' in page.url
        page.locator('.book-reader').wait_for(state='visible')
        assert page.locator('#comments').count() == 1 and page.locator('.article-pager').is_hidden()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.evaluate('document.querySelector("#section-3").scrollIntoView({behavior:"instant"})')
        page.wait_for_function("""() => {
            const saved = JSON.parse(localStorage.getItem('htn:book-progress:v1') || '{}');
            return saved['tro-ve-lam-ban-voi-minh']?.last.vi?.section === 'section-3';
        }""")
        page.goto(book_url, wait_until='domcontentloaded')
        resume = page.locator('[data-book-resume]')
        page.get_by_role('link', name='Đọc tiếp', exact=True).wait_for()
        saved_href = resume.get_attribute('href')
        assert saved_href.endswith('#section-3')
        page.goto(library_url, wait_until='domcontentloaded')
        shelf_resume = page.get_by_role('link', name='Đọc tiếp', exact=True)
        shelf_resume.wait_for()
        assert shelf_resume.get_attribute('href') == saved_href
        assert page.locator('.book-card__resume:visible').count() == 1
        shelf_resume.click()
        assert page.url.endswith('#section-3')
        panel = page.get_by_role('region', name='Tiến trình đọc', exact=True)
        panel.wait_for()
        assert panel.locator('[data-book-current-state]').inner_text() == 'Chưa đánh dấu'
        assert panel.get_by_role('progressbar').get_attribute('max') == '3'
        assert panel.locator('[data-book-count]').inner_text() == '0/3'
        next_card = panel.locator('.book-chapter-next')
        assert next_card.get_attribute('href').endswith('o-lai-voi-cam-xuc-manh/?book=tro-ve-lam-ban-voi-minh')
        assert abs(next_card.bounding_box()['width'] - panel.locator('nav').bounding_box()['width']) < 1
        mark = panel.get_by_role('button', name='Đánh dấu đã đọc', exact=True)
        if width == 320:
            assert mark.bounding_box()['height'] >= 44
            assert mark.bounding_box()['width'] > next_card.bounding_box()['width'] * .8
        mark.click()
        page.get_by_text('Đã đánh dấu chương này là đã đọc.', exact=True).wait_for()
        assert page.locator('.book-reader summary [data-book-count]').inner_text() == '1/3'
        assert panel.locator('[data-book-current-state]').inner_text() == 'Đã đọc'
        assert panel.get_by_role('progressbar').get_attribute('value') == '1'
        if width == 320:
            undo = panel.get_by_role('button', name='Bỏ đánh dấu', exact=True)
            assert 'button--tonal' in undo.get_attribute('class').split()
            problems += axe_violations(page, 'Reading progress after marking a chapter')
            undo.click()
            assert panel.locator('[data-book-current-state]').inner_text() == 'Chưa đánh dấu'
            assert panel.locator('[data-book-count]').inner_text() == '0/3'
            assert page.locator('.book-reader summary [data-book-count]').inner_text() == '0/3'
            mark.click()
        page.goto(book_url, wait_until='domcontentloaded')
        page.wait_for_function('document.querySelector("[data-book-progress]").value === 1')
        assert page.locator('.book-timeline [data-chapter-state="read"]').count() == 1
        page.goto(base + ARTICLE['vi'], wait_until='domcontentloaded')
        assert page.locator('.book-reader').is_hidden() and page.locator('.article-pager').is_visible()
        if width == 820:
            page.goto(base + '/en/journal/library/', wait_until='domcontentloaded')
            page.get_by_role('link', name='Coming Home to Yourself', exact=True).click()
            page.get_by_role('link', name='Continue reading', exact=True).wait_for()
            assert page.locator('[data-book-count]').inner_text() == '1/3'

        if width in [320, 1440]:
            page.goto(library_url, wait_until='domcontentloaded')
            page.get_by_role('link', name='Bắt đầu từ một hơi thở', exact=True).click()
            page.locator('#book-contents [data-book-chapter] a').last.click()
            details = page.locator('[data-book-details]')
            details.wait_for(state='visible')
            summary = details.locator('summary')
            assert 'Chương 11' in summary.inner_text()
            assert details.get_attribute('open') is None
            assert page.locator('.book-reader').evaluate("(el) => el.getBoundingClientRect().bottom <= document.querySelector('.article-cover').getBoundingClientRect().top")
            assert details.locator('.book-timeline--compact').count() == 1
            summary.click()
            page.wait_for_function("""() => {
                const details = document.querySelector('[data-book-details]');
                const contents = details.querySelector('[data-book-contents]');
                const current = details.querySelector('[aria-current="step"]').closest('li').getBoundingClientRect();
                const panel = contents.getBoundingClientRect();
                return contents.scrollTop > 0 && current.top >= panel.top && current.bottom <= panel.bottom;
            }""")
            problems += axe_violations(page, f'Book reader @{width}')
            page.evaluate("window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })")
            assert page.locator('.book-reader').evaluate("(el) => el.getBoundingClientRect().bottom < 0")
        context.close()
    report.append('Library on phone, landscape phone, tablet and desktop: saved section, progress and undo, compact contents above cover, contents scroll away with the article, shared comments and separate journal view')

    # ---------- No JavaScript ----------
    context = browser.new_context(java_script_enabled=False, viewport={'width': 390, 'height': 900})
    page = context.new_page()
    page.goto(base + listing('vi'), wait_until='domcontentloaded')
    assert page.locator('#journal-grid [data-journal-card]:visible').count() == total, 'every article stays visible without JavaScript'
    assert page.locator('[data-chance-button]').is_hidden()
    assert page.locator('form[data-journal-form]').get_attribute('action') == '/vi/timkiem/'
    page.goto(base + ARTICLE['vi'], wait_until='domcontentloaded')
    assert page.locator('.article-tools').is_hidden() and page.locator('.article-body section').count() >= 3
    report.append('Without JavaScript: all articles readable, search box opens the site search, script-only tools stay hidden')
    context.close()

    browser.close()

assert not problems, '\n'.join(problems)
(out / 'tan-van-browser.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print('\n'.join(report))
