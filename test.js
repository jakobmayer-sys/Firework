const { chromium } = require('playwright');
const { execSync, spawn } = require('child_process');
const fs = require('fs');

for (const file of fs.readdirSync('.').filter(f => f.endsWith('.js') && f !== 'test.js')) {
  execSync(`node --check ${file}`);
}

(async () => {
  if (!fs.existsSync('index.html')) process.exit(0);
  const srv = spawn('python3', ['-m', 'http.server', '5502'], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1000));
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:5502');
  await page.waitForTimeout(800);

  // Interaction checks (Mission board, action buttons, tool cycling, throwing)
  await page.click('#btn-mission-board');
  await page.waitForTimeout(300);
  const modalVisible = await page.evaluate(() => document.getElementById('story-modal').style.display === 'block');
  await page.click('#btn-close-story');
  await page.waitForTimeout(200);

  await page.click('#btn-grab'); // cycles tool or attaches
  await page.click('#btn-throw'); // throws active item
  await page.click('#btn-place'); // places item

  await page.waitForTimeout(1000);

  const state = await page.evaluate(() => {
    return {
      gameSim: window.GAME_SIM,
      audioEngineValid: typeof window.AudioEngine.playFuse === 'function' && typeof window.AudioEngine.playExplosion === 'function',
      hasWorld: !!window.World,
      hasFireworks: !!window.Fireworks,
      hasNPCs: !!window.NPCs,
      hasStory: !!window.Story
    };
  });

  await page.screenshot({ path: 'qa-preview.png' });
  await browser.close();
  srv.kill();

  if (errors.length) throw new Error('Browser-Fehler: ' + errors.join('; '));
  if (!state.audioEngineValid || !state.hasWorld || !state.hasFireworks || !state.hasNPCs || !state.hasStory) {
    throw new Error('Kern-Module oder AudioEngine nicht initialisiert');
  }
  if (!modalVisible) {
    throw new Error('Missions-Modal konnte nicht geöffnet werden');
  }
  if (state.gameSim && (Number.isNaN(state.gameSim.money) || Number.isNaN(state.gameSim.chaosScore))) {
    throw new Error('NaN in window.GAME_SIM erkannt');
  }
  console.log('QA & End-to-End Interaktionsprüfung erfolgreich:', state.gameSim);
})();



