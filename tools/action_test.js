const { chromium } = require('../node_modules/playwright');
const fs = require('fs');
const path = require('path');

const OUT = '/tmp/opencode/saint001-action-test';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/saint001.gb*', route => route.fulfill({
    status: 200,
    contentType: 'application/octet-stream',
    body: fs.readFileSync(path.join(__dirname, '../build_gb/saint001.gb')),
  }));
  await page.goto('http://localhost:8081/?action=' + Date.now(), {
    waitUntil: 'networkidle', timeout: 30000,
  });
  await page.waitForFunction(
    () => document.getElementById('game-status').textContent.includes('執行中'),
    { timeout: 20000 },
  );

  let index = 0;
  async function snap(name) {
    const data = await page.evaluate(() => document.getElementById('lcd').toDataURL('image/png'));
    const file = path.join(OUT, `${String(index++).padStart(2, '0')}-${name}.png`);
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
    console.log(file);
  }
  async function key(code, down = 90, after = 260) {
    await page.keyboard.down(code);
    await page.waitForTimeout(down);
    await page.keyboard.up(code);
    await page.waitForTimeout(after);
  }
  async function hold(code, ms) {
    await page.keyboard.down(code);
    await page.waitForTimeout(ms);
    await page.keyboard.up(code);
  }

  await page.waitForTimeout(500);
  await snap('stars');
  await key('Enter'); await snap('title');
  await key('Enter'); await snap('gamestart');
  await key('Enter'); await snap('party');
  await key('Enter'); await snap('status');
  await key('Enter', 90, 500); await snap('field');

  await hold('ArrowRight', 1250);
  await page.waitForTimeout(150);
  await snap('right-scroll');

  await page.keyboard.down('KeyX');
  await page.waitForTimeout(180);
  await snap('jump');
  await page.keyboard.up('KeyX');
  await page.waitForTimeout(1800);

  await page.keyboard.down('KeyZ');
  await page.waitForTimeout(30);
  await snap('attack');
  await page.keyboard.up('KeyZ');
  await page.waitForTimeout(300);

  await hold('ArrowDown', 250);
  await snap('crouch');
  await page.waitForTimeout(200);

  await key('Enter', 90, 150);
  await snap('pause');
  await key('Enter', 90, 150);
  await snap('resume');

  // Cross several original map pages; this catches screen-major/row-major
  // regressions and missing column loads that a short input cannot detect.
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 8; i++) {
    await page.keyboard.down('KeyX');
    await page.waitForTimeout(180);
    await page.keyboard.up('KeyX');
    await page.waitForTimeout(420);
  }
  await page.keyboard.up('ArrowRight');
  await snap('world-scroll');

  fs.writeFileSync(path.join(OUT, 'errors.txt'), errors.join('\n'));
  console.log('browser errors:', JSON.stringify(errors));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})();
