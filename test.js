import { chromium } from 'playwright';
import { spawn } from 'child_process';

(async () => {
  const srv = spawn('npx', ['http-server', '-p', '5502', '-c-1'], { stdio: 'ignore' });
  for (let i = 0; i < 20; i++) {
    try { const r = await fetch('http://localhost:5502/index.html'); if (r.ok) break; } catch {}
    await new Promise(r => setTimeout(r, 300));
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('ERR_CONNECTION_RESET')) errors.push(m.text());
  });

  try {
    await page.goto('http://localhost:5502/index.html', { waitUntil: 'load', timeout: 10000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'qa-preview.png' });

    const state = await page.evaluate(() => {
      const c = document.getElementById('gameCanvas');
      const sim = window.GAME_SIM || {};
      const nums = [sim.speed, sim.lap, sim.position, sim.tireWear, sim.fuel];
      const hasNaN = nums.some(v => v !== undefined && !Number.isFinite(v));
      return {
        hasCanvas: !!c && c.width > 0 && c.height > 0,
        qaReady: !!window.__QA_READY,
        hasNaN
      };
    });

    await browser.close();
    srv.kill();

    if (errors.length > 0 || !state.hasCanvas || state.hasNaN) {
      console.error('QA ERROR:', { errors, state });
      process.exit(1);
    }
    console.log('QA SUCCESS:', state);
    process.exit(0);
  } catch (err) {
    await browser.close();
    srv.kill();
    console.error('QA EXCEPTION:', err.message);
    process.exit(1);
  }
})();
