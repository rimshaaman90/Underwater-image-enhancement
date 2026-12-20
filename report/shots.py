from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=[os.path.join(r,f) for r,d,f in os.walk('/opt/pw-browsers/chromium_headless_shell-1243') for f in f if f=='chrome-headless-shell'][0])
    pg=b.new_page(viewport={'width':1100,'height':900}); pg.goto('http://localhost:4173'); pg.wait_for_timeout(800)
    pg.screenshot(path='shots/app_01_dashboard.png',full_page=True)
    pg.click('text=Dataset 2'); pg.wait_for_timeout(300); pg.click('.thumb >> nth=3'); pg.wait_for_timeout(300)
    pg.screenshot(path='shots/app_02_dataset2.png',full_page=True)
    pg.click('text=Side by side'); pg.wait_for_timeout(300); pg.click('text=Dataset 3'); pg.wait_for_timeout(300)
    pg.screenshot(path='shots/app_03_sidebyside.png',full_page=True)
    pg.click('text=Toggle'); pg.click('text=CLAHE'); pg.wait_for_timeout(300)
    pg.screenshot(path='shots/app_04_toggle_clahe.png',full_page=True)
    b.close()
