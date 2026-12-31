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

  const check = await page.evaluate(() => {
    const sim = window.GAME_SIM;
    if (!sim) return { ok: false, reason: 'window.GAME_SIM fehlt' };
    if (Number.isNaN(sim.money) || Number.isNaN(sim.applause)) return { ok: false, reason: 'NaN im State' };
    const hud = document.getElementById('hud-clipboard');
    const btn = document.getElementById('btn-open-missions');
    if (hud && btn) {
      const hRect = hud.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      if (bRect.right > hRect.right + 5) return { ok: false, reason: 'Button ragt aus HUD heraus' };
    }
    return { ok: true, sim };
  });

  await page.screenshot({ path: 'qa-preview.png' });
  await browser.close();
  srv.kill();

  if (errors.length) throw new Error('Browser-Fehler: ' + errors.join('; '));
  if (!check.ok) throw new Error('QA-Check fehlgeschlagen: ' + check.reason);
  console.log('QA bestanden:', check.sim);
})();
