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
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:5502');
  await page.waitForTimeout(800);

  const state = await page.evaluate(() => {
    return {
      gameSim: window.GAME_SIM,
      audioEngineValid: typeof window.AudioEngine.playFuse === 'function' && typeof window.AudioEngine.playExplosion === 'function',
      hasWorld: !!window.World,
      hasFireworks: !!window.Fireworks
    };
  });

  await page.screenshot({ path: 'qa-preview.png' });
  await browser.close();
  srv.kill();

  if (errors.length) throw new Error('Browser-Fehler: ' + errors.join('; '));
  if (!state.audioEngineValid || !state.hasWorld || !state.hasFireworks) {
    throw new Error('Kern-Module oder AudioEngine nicht initialisiert');
  }
  if (state.gameSim && (Number.isNaN(state.gameSim.money) || Number.isNaN(state.gameSim.chaosScore))) {
    throw new Error('NaN in window.GAME_SIM erkannt');
  }
  console.log('QA erfolgreich:', state.gameSim);
})();



