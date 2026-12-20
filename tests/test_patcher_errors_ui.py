"""Real browser checks for the patcher error box. Synthetic files only."""
import json
from pathlib import Path
import shutil
import pytest
from playwright.sync_api import sync_playwright, expect
from test_choice_installer import registry_fixture


def page_for(tmp_path, p, **context):
    root = Path(__file__).resolve().parents[1]/'browser'
    for name in ('index.html', 'style.css', 'choices.js', 'app.js', 'patcher-errors.js'):
        shutil.copyfile(root/name, tmp_path/name)
    (tmp_path/'patch-data.js').write_text('const SNATCHER_PROFILE_REGISTRY='+json.dumps(registry_fixture())+';const SNATCHER_COMPONENTS_BASE64={};')
    browser = p.chromium.launch()
    page = browser.new_context(**context).new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((tmp_path/'index.html').as_uri())
    return browser, page, errors


@pytest.fixture
def ui(tmp_path):
    with sync_playwright() as p:
        browser, page, errors = page_for(tmp_path, p, viewport={'width': 1440, 'height': 1000})
        yield page, errors
        browser.close()


def test_archive_pick_shows_fix_and_link(ui, tmp_path):
    page, errors = ui
    assert page.locator('#patcher-error').is_hidden()
    archive = tmp_path/'Snatcher.zip'
    archive.write_bytes(b'PK\x03\x04' + bytes(4096))
    page.locator('#bin').set_input_files(str(archive))
    box = page.locator('#patcher-error')
    expect(box).to_be_visible()
    expect(box).to_contain_text('ZIP archive')
    expect(box).to_contain_text('Extract it first')
    assert box.locator('a').first.get_attribute('href').endswith('snatcher-uncut-segacd#archive')
    expect(page.locator('#status')).to_have_attribute('data-error', 'true')
    page.locator('#preset').select_option('english')
    assert box.is_hidden()
    assert not errors, errors


def test_default_label_and_beta_warning_at_patch_time(ui, tmp_path):
    page, errors = ui
    expect(page.locator('#preset option[value="all"]')).to_contain_text('console-tested default')
    assert page.locator('#preset').input_value() == 'all'
    page.locator('#preset').select_option('cameos')
    expect(page.locator('#preset-note')).to_contain_text('Not tested on a console yet')
    page.evaluate('''() => { SnatcherInstaller.patch = () => new Promise(() => {}); }''')
    source = tmp_path/'source.bin'
    source.write_bytes(b'fixture')
    page.locator('#bin').set_input_files(str(source))
    page.locator('#apply').click()
    box = page.locator('#patcher-error')
    expect(box).to_contain_text('Beta options are on.')
    expect(box).to_contain_text('SP2:')
    expect(box).to_contain_text('every restoration on')
    assert 'patcher-warning' in box.get_attribute('class')
    assert not errors, errors


def test_uncaught_error_unfreezes_page_with_diagnostic(ui, tmp_path):
    page, errors = ui
    page.evaluate('''() => { SnatcherInstaller.patch = () => { setTimeout(() => { null.boom; }); return new Promise(() => {}); }; }''')
    source = tmp_path/'source.bin'
    source.write_bytes(b'fixture')
    page.locator('#bin').set_input_files(str(source))
    page.locator('#apply').click()
    box = page.locator('#patcher-error')
    expect(box).to_contain_text('Something went wrong in the patcher.')
    expect(box.locator('.patcher-diagnostic')).to_contain_text('snatcher-uncut-segacd')
    assert 'issues/new' in box.locator('a', has_text='Open an issue').get_attribute('href')
    expect(page.locator('#apply')).to_be_enabled()
    assert errors  # the TypeError reached the page handler, which the catalog turned into the message above


def test_phone_warning_on_load(tmp_path):
    with sync_playwright() as p:
        browser, page, errors = page_for(tmp_path, p, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                         user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148')
        expect(page.locator('#patcher-error')).to_contain_text('Phones and tablets')
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        assert not errors, errors
        browser.close()
