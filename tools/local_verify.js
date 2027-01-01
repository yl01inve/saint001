const { chromium } = require('/root/saint001_gb/node_modules/playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 } });
  const logs = [];
  page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  page.on('pageerror', e => logs.push('PAGEERROR ' + e.message));
  await page.goto('http://localhost:8081/?t=' + Date.now(), { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForFunction(() => document.getElementById('game-status').textContent.includes('執行中'), { timeout: 20000 });
  console.log('VER badge:', await page.$eval('.status-value', el => el.textContent));
  console.log('title:', await page.title());
  const snap = async (name) => {
    const d = await page.evaluate(() => document.getElementById('lcd').toDataURL('image/png'));
    fs.writeFileSync('/tmp/lv-' + name + '.png', Buffer.from(d.split(',')[1], 'base64'));
  };
  const key = async (code, after = 400) => { await page.keyboard.down(code); await page.waitForTimeout(70); await page.keyboard.up(code); await page.waitForTimeout(after); };
  await page.waitForTimeout(600); await snap('stars');
  await key('Enter'); await snap('title');
  await key('Enter'); await key('KeyX'); await key('KeyX'); await key('Enter'); await snap('party');
  await key('Enter'); await snap('status');
  await key('Enter', 700); await snap('battle');
  console.log('errors:', logs);
  await browser.close();
})();
