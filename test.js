import { chromium } from 'playwright';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const rootDir = '/workspaces/Firework';
const activeFile = path.join(rootDir, '.active_project');

if (!fs.existsSync(activeFile)) {
  console.error('QA ERROR: .active_project nicht gefunden');
  process.exit(1);
}

const proj = fs.readFileSync(activeFile, 'utf8').trim();
const projDir = path.join(rootDir, 'games', proj);

if (!fs.existsSync(path.join(projDir, 'index.html'))) {
  console.error(`QA ERROR: index.html fehlt in ${projDir}`);
  process.exit(1);
}

const killServer = (srv) => {
  try {
    if (srv && srv.pid) process.kill(-srv.pid);
  } catch {}
};

(async () => {
  const srv = spawn('npx', ['http-server', projDir, '-p', '5502', '-c-1'], {
    stdio: 'ignore',
    detached: true
  });

  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch('http://localhost:5502/index.html');
      if (r.ok) break;
    } catch {}
    await new Promise(r => setTimeout(r, 300));
  }

  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    const errors = [];

    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error' && !m.text().includes('ERR_CONNECTION_RESET')) {
        errors.push(m.text());
      }
    });
    page.on('response', res => {
      if (res.status() === 404) {
        errors.push(`404 Not Found: ${res.url()}`);
      }
    });

    await page.goto('http://localhost:5502/index.html', { waitUntil: 'load', timeout: 10000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(projDir, 'qa-preview.png') });

    const state = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      const sim = window.GAME_SIM || {};
      const vals = Object.values(sim).filter(v => typeof v === 'number');
      const hasNaN = vals.some(v => !Number.isFinite(v));
      let notAllBlack=true;if(c&&c.width>0&&c.height>0){const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,f=d[0]+","+d[1]+","+d[2];notAllBlack=false;for(let i=0;i<d.length;i+=40){if(d[i]+","+d[i+1]+","+d[i+2]!==f){notAllBlack=true;break;}}}const hasContent = !!c ? (c.width > 0 && c.height > 0 && notAllBlack) : document.body.innerText.trim().length > 0;
      return {
        project: document.title || 'untitled',
        hasContent,
        qaReady: !!window.__QA_READY,
        hasNaN
      };
    });

    await browser.close();
    killServer(srv);

    if (errors.length > 0 || !state.hasContent || state.hasNaN) {
      console.error('QA ERROR:', { proj, errors, state });
      process.exit(1);
    }

    console.log('QA SUCCESS:', { proj, ...state });
    process.exit(0);
  } catch (err) {
    if (browser) await browser.close();
    killServer(srv);
    console.error('QA EXCEPTION:', err.message);
    process.exit(1);
  }
})();
