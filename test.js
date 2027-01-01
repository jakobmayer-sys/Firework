import { chromium } from 'playwright';
import { spawn } from 'child_process';

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '5502']);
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

  if (Math.abs(playerY) < 0.1 && state.hasWorld && state.hasFireworks) {
    console.log('QA SUCCESS');
    process.exit(0);
  } else {
    process.exit(1);
  }
})();
