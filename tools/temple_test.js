const { chromium } = require('../node_modules/playwright');
const fs = require('fs');
const path = require('path');

const OUT = '/tmp/opencode/saint001-temple-test';
const ADDR = {
  state: 0xC10A, charSel: 0xC10D,
  cosmo: 0xC110, life: 0xC114,
  cosmoMax: 0xC118, lifeMax: 0xC120,
  seventh: 0xC128, aries: 0xC12A, currentStage: 0xC12B,
  worldX: 0xC0E6, playerX: 0xC0D2, playerY: 0xC0D3,
  enemy0: 0xC0B4, enemy1: 0xC0C2,
};
fs.mkdirSync(OUT, { recursive: true });

let browser;
(async () => {
  browser = await chromium.launch({ headless: true });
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
  await page.goto('http://localhost:8081/?temple=' + Date.now(), {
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
  async function key(code, down = 70, after = 180) {
    await page.keyboard.down(code);
    await page.waitForTimeout(down);
    await page.keyboard.up(code);
    await page.waitForTimeout(after);
  }
  async function read(address) {
    return page.evaluate(address => emulator.module._emulator_read_mem(emulator.e, address), address);
  }
  async function read16(address) {
    return (await read(address)) | ((await read(address + 1)) << 8);
  }
  async function assertState(expected, label) {
    const actual = await read(ADDR.state);
    if (actual !== expected) throw new Error(`${label}: state ${actual}, expected ${expected}`);
  }

  for (let i = 0; i < 5; i++) await key('Enter');
  await assertState(8, 'field entered');

  // Deterministic WRAM fixture only: final page and the exact original door
  // coordinates.  This exercises field_frame -> temple_init, not a ROM patch.
  await page.evaluate(addr => {
    const m = emulator.module, e = emulator.e;
    const values = [
      [addr.worldX, 0xF8], [addr.worldX + 1, 0x06], // world_x = $06F8
      [addr.playerX, 0xD0], [addr.playerY, 0x40],   // player X/Y
      [addr.enemy0, 0], [addr.enemy1, 0],           // disable soldiers
    ];
    values.forEach(([address, value]) => m._emulator_write_mem(e, address, value));
  }, ADDR);
  await page.waitForTimeout(250);
  await assertState(11, 'temple entered from field');
  await snap('intro-mu');

  await key('KeyX'); await snap('intro-seiya');
  await key('KeyX'); await snap('menu');

  // DATA (bottom right), then return with B.
  await key('ArrowRight'); await key('ArrowDown'); await key('KeyX');
  await snap('data');
  await key('KeyZ');

  // CALL COMPANION (top right): select Shiryu and confirm with START.
  await key('ArrowUp'); await key('KeyX'); await snap('companion');
  await key('ArrowRight'); await key('Enter');
  if (await read(ADDR.charSel) !== 1) throw new Error('companion did not select Shiryu');

  // FIGHT retains Mu's three original refusal lines; no invented Boss battle.
  await key('ArrowLeft'); await key('KeyX'); await snap('fight-what');
  await key('KeyX'); await snap('fight-how');
  await key('KeyX'); await snap('fight-time');
  await key('KeyX');

  // First TALK: scars, repair intent, flash, repaired Cloths.
  await key('ArrowDown'); await key('KeyX'); await snap('talk1-scars');
  await key('KeyX'); await snap('talk1-intent');
  await key('KeyX'); await snap('repair-flash');
  await page.waitForTimeout(600);
  await snap('repair-cloths');
  await key('KeyX'); await snap('menu-after-talk1');

  // Second TALK: Gold Cloth power, Seventh Sense, departure and map.
  await key('KeyX'); await snap('talk2-hurry');
  await key('KeyX'); await snap('talk2-power');
  await key('KeyX'); await snap('talk2-seventh');
  await key('KeyX'); await snap('ending');
  await key('KeyX'); await snap('sanctuary-map');
  await page.waitForTimeout(2200);
  await assertState(6, 'next character select');

  const result = {
    seventh: await read16(ADDR.seventh),
    cleared: await read(ADDR.aries),
    stage: await read(ADDR.currentStage),
    cosmo: [], life: [], cosmoMax: [], lifeMax: [],
  };
  for (let i = 0; i < 4; i++) {
    result.cosmo.push(await read(ADDR.cosmo + i));
    result.life.push(await read(ADDR.life + i));
    result.cosmoMax.push(await read16(ADDR.cosmoMax + i * 2));
    result.lifeMax.push(await read16(ADDR.lifeMax + i * 2));
  }
  console.log('reward:', JSON.stringify(result));
  if (result.seventh !== 100 || result.cleared !== 1 || result.stage !== 1 ||
      !result.cosmo.every(v => v === 99) || !result.life.every(v => v === 99) ||
      !result.cosmoMax.every(v => v === 199) || !result.lifeMax.every(v => v === 199)) {
    throw new Error('Aries reward mismatch');
  }

  await key('Enter'); await snap('status-after-aries');
  await assertState(7, 'updated status');
  await key('Enter', 70, 400); await snap('taurus-field');
  await assertState(8, 'Taurus field after Aries');
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 8; i++) {
    await page.keyboard.down('KeyX'); await page.waitForTimeout(180);
    await page.keyboard.up('KeyX'); await page.waitForTimeout(420);
  }
  await page.keyboard.up('ArrowRight');
  await snap('taurus-scroll');
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ result, errors }, null, 2));
  console.log('browser errors:', JSON.stringify(errors));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch(async error => {
  console.error(error);
  if (browser) await browser.close();
  process.exitCode = 1;
});
