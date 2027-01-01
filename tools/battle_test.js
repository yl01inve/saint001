const { chromium } = require('/root/saint001_gb/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const OUT = '/tmp/gbtest2';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1000, height: 1200 } });
  const page = await context.newPage();
  const logs = [];
  page.on('console', msg => { if (msg.type() === 'error') logs.push('BROWSER-ERR: ' + msg.text()); });
  page.on('pageerror', err => logs.push('PAGEERROR: ' + err.message));
  await page.route('**/saint001.gb*', route => {
    route.fulfill({ status: 200, contentType: 'application/octet-stream', body: fs.readFileSync('/root/saint001_gb/build_gb/saint001.gb') });
  });
  await page.goto('http://localhost:8081/?t=' + Date.now(), { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForFunction(() => document.getElementById('game-status').textContent.includes('執行中'), { timeout: 20000 });

  let idx = 0;
  const snap = async (name) => {
    const dataUrl = await page.evaluate(() => document.getElementById('lcd').toDataURL('image/png'));
    fs.writeFileSync(path.join(OUT, `${String(idx).padStart(2, '0')}-${name}.png`), Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
    const px = await page.evaluate(() => {
      const c = document.getElementById('lcd');
      const d = c.getContext('2d').getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    });
    console.log('snap', name, 'pixel(0,0)=', px.join(','));
    idx++;
  };
  const key = async (code, down = 70, after = 300) => {
    await page.keyboard.down(code); await page.waitForTimeout(down);
    await page.keyboard.up(code); await page.waitForTimeout(after);
  };
  const hold = async (code, ms) => {
    await page.keyboard.down(code); await page.waitForTimeout(ms); await page.keyboard.up(code);
  };
  const pixel = async (x, y) => page.evaluate(([x, y]) => {
    const d = document.getElementById('lcd').getContext('2d').getImageData(x, y, 1, 1).data;
    return d[0] + d[1] + d[2];
  }, [x, y]);

  // go to battle quickly
  await key('Enter', 80, 400);   // stars -> title
  await key('Enter', 80, 400);   // title -> story1
  await key('KeyX', 70, 350);    // story2
  await key('KeyX', 70, 350);    // map
  await key('Enter', 80, 500);   // party
  await key('Enter', 80, 500);   // status
  await key('Enter', 80, 600);   // battle
  await snap('battle-start');

  // fight: move right a bit, then attack repeatedly while edging right
  await hold('ArrowRight', 450);
  let won = false;
  for (let i = 0; i < 70 && !won; i++) {
    await key('KeyZ', 60, 90);
    if (i % 6 === 0) await hold('ArrowRight', 90);
    if (i % 12 === 0) {
      const p = await pixel(2, 2);
      if (p < 100) { // dark background -> clear screen (sky is light)
        await page.waitForTimeout(600);
        await snap('clear');
        won = true;
      } else {
        await snap('fight-' + i);
      }
    }
  }
  if (!won) {
    await page.waitForTimeout(1200);
    await snap('not-won');
  } else {
    // back to stars
    await key('Enter', 80, 500);
    await snap('back-to-stars');
    await key('Enter', 80, 400); // title
    await key('ArrowDown', 70, 300);
    await key('Enter', 80, 500); // nosave
    await snap('nosave');
    await key('Enter', 80, 400); // title (cont sel)
    await snap('title-cont');
    await key('ArrowUp', 70, 300);
    // enter battle again for gameover test
    await key('Enter', 80, 400); // story1
    await key('Enter', 80, 350); // story2 (A or START)
    await key('Enter', 80, 350); // map
    await key('Enter', 80, 500); // party
    await key('Enter', 80, 500); // status
    await key('Enter', 80, 600); // battle
    await snap('battle-idle-start');
    let over = false;
    for (let t = 0; t < 32 && !over; t++) {
      await page.waitForTimeout(1000);
      const p = await pixel(2, 2);
      const st = await page.evaluate(() => window.frameCount || 0);
      console.log('idle t=', t, 'pixel', p);
      if (p < 100) {
        await page.waitForTimeout(600);
        await snap('gameover');
        over = true;
      }
    }
    if (!over) await snap('idle-end');
  }
  fs.writeFileSync('/tmp/gbtest2/logs.txt', logs.join('\n'));
  await browser.close();
  console.log('done');
})();
