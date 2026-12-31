const { chromium } = require('playwright');
const { execSync, spawn } = require('child_process');
const fs = require('fs');

for (const file of fs.readdirSync('.').filter(f => f.endsWith('.js') && f !== 'test.js')) {
  execSync(`node --check ${file}`);
}

(async () => {
  if (!fs.existsSync('index.html')) process.exit(0);
  const srv = spawn('npx', ['http-server', '-p', '5502', '-c-1'], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1500));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:5502', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const state = await page.evaluate(() => window.GAME_SIM || null);
  await page.screenshot({ path: 'qa-preview.png' });
  await browser.close();
  srv.kill();
  if (errors.length) throw new Error('Browser-Fehler: ' + errors.join('; '));
  if (state && (Number.isNaN(state.money) || Number.isNaN(state.chaosScore))) {
    throw new Error('NaN in window.GAME_SIM erkannt');
  }
  console.log('QA erfolgreich:', state);
})();
