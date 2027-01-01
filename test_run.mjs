import { chromium } from 'playwright';
import { spawn } from 'child_process';

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '5502'], { cwd: '/workspaces/Firework' });
  await new Promise(r => setTimeout(r, 1000));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5502');

  const playerY = await page.evaluate(() => {
    const box = new THREE.Box3().setFromObject(window.Player.mesh);
    return box.min.y;
  });

  const state = await page.evaluate(() => {
    return {
      gameSim: window.GAME_SIM,
      hasWorld: !!window.World,
      hasFireworks: !!window.Fireworks,
      hasNPCs: !!window.NPCs,
      hasStory: !!window.Story
    };
  });

  console.log('PLAYER_Y:', playerY);
  console.log('STATE:', state);

  await browser.close();
  srv.kill();

  if (playerY < -0.05 || playerY > 0.05) {
    console.error(`QA ERROR: Player box.min.y (${playerY}) is outside allowed range [-0.05, 0.05]!`);
    process.exit(1);
  }

  if (Math.abs(playerY) <= 0.05 && state.hasWorld && state.hasFireworks) {
    console.log('QA SUCCESS');
    process.exit(0);
  } else {
    console.error('QA ERROR: Missing required game modules or invalid state.');
    process.exit(1);
  }
})();
