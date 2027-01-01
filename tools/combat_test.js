const { chromium } = require('../node_modules/playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/saint001.gb*', route => route.fulfill({
    status: 200, contentType: 'application/octet-stream',
    body: fs.readFileSync(__dirname + '/../build_gb/saint001.gb'),
  }));
  await page.goto('http://localhost:8081/?combat=' + Date.now(), { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.getElementById('game-status').textContent.includes('執行中'));
  for (let i = 0; i < 5; i++) {
    await page.keyboard.down('Enter'); await page.waitForTimeout(90);
    await page.keyboard.up('Enter'); await page.waitForTimeout(250);
  }

  // Deterministic test fixture only: put slot 0 sixteen pixels ahead of the
  // player and disable slot 1.  This is WRAM setup, not a ROM/gameplay patch.
  await page.evaluate(() => {
    const m = emulator.module, e = emulator.e;
    const px = m._emulator_read_mem(e, 0xC0D2);
    const py = m._emulator_read_mem(e, 0xC0D3);
    const values = [1, 0x10, px + 16, py, 0, 0, 0xE7, 0xFF, 0, 5, 20, 0, 2, 2];
    values.forEach((value, i) => m._emulator_write_mem(e, 0xC0B4 + i, value));
    m._emulator_write_mem(e, 0xC0C2, 0);
  });

  const readEnemy = () => page.evaluate(() => {
    const m = emulator.module, e = emulator.e;
    return {
      active: m._emulator_read_mem(e, 0xC0B4),
      action: m._emulator_read_mem(e, 0xC0B5),
      hp: m._emulator_read_mem(e, 0xC0BE),
    };
  });

  let initial = await readEnemy();
  let death = null;
  const hpTrace = [initial.hp];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.down('KeyZ'); await page.waitForTimeout(45);
    await page.keyboard.up('KeyZ'); await page.waitForTimeout(105);
    const current = await readEnemy();
    hpTrace.push(current.hp);
    if (current.action >= 0xD0 || !current.active) { death = current; break; }
  }
  const data = await page.evaluate(() => document.getElementById('lcd').toDataURL('image/png'));
  fs.writeFileSync('/tmp/opencode/saint001-combat.png', Buffer.from(data.split(',')[1], 'base64'));
  console.log('HP trace:', hpTrace.join(' -> '), 'final:', death, 'errors:', errors);
  await browser.close();
  if (initial.hp !== 20 || !death || errors.length) process.exitCode = 1;
})();
