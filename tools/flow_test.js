const { chromium } = require('/root/saint001_gb/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const OUT = '/tmp/gbtest';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1000, height: 1200 } });
  const page = await context.newPage();
  const logs = [];
  page.on('console', msg => logs.push('BROWSER: ' + msg.text()));
  page.on('pageerror', err => logs.push('PAGEERROR: ' + err.message));

  await page.route('**/saint001.gb*', route => {
    route.fulfill({ status: 200, contentType: 'application/octet-stream', body: fs.readFileSync('/root/saint001_gb/build_gb/saint001.gb') });
  });

  await page.goto('http://localhost:8081/?t=' + Date.now(), { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForFunction(() => document.getElementById('game-status').textContent.includes('執行中'), { timeout: 20000 });
  console.log('status:', await page.$eval('#game-status', el => el.textContent));

  let idx = 0;
  const snap = async (name) => {
    const dataUrl = await page.evaluate(() => document.getElementById('lcd').toDataURL('image/png'));
    const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    const f = path.join(OUT, `${String(idx).padStart(2, '0')}-${name}.png`);
    fs.writeFileSync(f, Buffer.from(b64, 'base64'));
    console.log('snap', path.basename(f));
    idx++;
  };
  const key = async (code, down = 70, after = 350) => {
    await page.keyboard.down(code);
    await page.waitForTimeout(down);
    await page.keyboard.up(code);
    await page.waitForTimeout(after);
  };
  const hold = async (code, ms) => {
    await page.keyboard.down(code);
    await page.waitForTimeout(ms);
    await page.keyboard.up(code);
  };

  await page.waitForTimeout(700);
  await snap('stars');

  await key('Enter', 80, 500);
  await snap('title');
  await key('ArrowDown', 70, 350);
  await snap('title-continue');
  await key('ArrowUp', 70, 350);
  await key('Enter', 80, 500);
  await snap('story1');
  await key('KeyX', 70, 450);
  await snap('story2');
  await key('KeyX', 70, 450);
  await snap('map');
  await key('Enter', 80, 600);
  await snap('party0');
  await key('ArrowRight', 70, 350);
  await snap('party1');
  await key('ArrowDown', 70, 350);
  await snap('party3');
  await key('ArrowLeft', 70, 350);
  await snap('party2');
  await key('ArrowUp', 70, 350);
  await key('Enter', 80, 600);
  await snap('status');
  await key('Enter', 80, 700);
  await snap('battle-start');

  // pause/resume
  await key('Enter', 80, 500);
  await snap('pause');
  await key('Enter', 80, 500);
  await snap('battle-resumed');

  // approach and fight
  await hold('ArrowRight', 900);
  await snap('battle-approach');
  const attacks = [];
  for (let i = 0; i < 14; i++) {
    await key('KeyZ', 60, 120);
    if (i % 3 === 0) await hold('ArrowRight', 140);
    await page.waitForTimeout(90);
    if (i === 4) await snap('battle-fight1');
    if (i === 9) await snap('battle-fight2');
  }
  await snap('battle-after');
  await page.waitForTimeout(1500);
  await snap('after-wait');
  await key('KeyZ', 60, 200);
  await snap('after-more');
  await page.waitForTimeout(1200);
  await snap('post-battle');

  // try START to see clear
  await key('Enter', 80, 700);
  await snap('clear-or-next');

  fs.writeFileSync('/tmp/gbtest/logs.txt', logs.join('\n'));
  await browser.close();
  console.log('done');
})();
