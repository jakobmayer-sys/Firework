window.Fireworks = {
  scene: null, projectiles: [], explosions: [],
  tools: ['China-Böller', 'Standard-Rakete', '3er-Cluster', 'Gold-Vulkan', 'Mega-Abriss-Fass', 'Raketen-Gurt'],
  toolNames: ['China-Böller', 'Standard-Rakete', '3er-Cluster', 'Gold-Vulkan', 'Mega-Abriss-Fass', 'Raketen-Gurt'],
  inventory: { 0: Infinity, 1: 10, 2: 5, 3: 3, 4: 2, 5: Infinity },
  trajectoryLine: null, targetRing: null,
  init(scene) {
    this.scene = scene;
    const lMat = new THREE.LineDashedMaterial({ color: 0xffd700, dashSize: 0.3, gapSize: 0.2 });
    const lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0,0,0)]);
    this.trajectoryLine = new THREE.Line(lGeo, lMat); this.scene.add(this.trajectoryLine);
    const rGeo = new THREE.RingGeometry(0.6, 0.8, 16);
    this.targetRing = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ color: 0xff4500, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
    this.targetRing.rotation.x = -Math.PI / 2; this.targetRing.position.y = 0.05; this.scene.add(this.targetRing);
    const btnB = document.getElementById('btn-bundle');
    if (btnB) btnB.addEventListener('click', () => this.bundleItems());
    this.updateHUDTool(); this.updateInventoryDisplay();
  },
  cycleTool() {
    if (window.GAME_SIM) {
      window.GAME_SIM.activeTool = (window.GAME_SIM.activeTool + 1) % this.tools.length;
      this.updateHUDTool();
    }
  },
  updateHUDTool() {
    const label = document.getElementById('tool-label'), at = window.GAME_SIM ? window.GAME_SIM.activeTool : 0;
    if (label) label.textContent = 'Werkzeug: ' + this.toolNames[at];
    document.querySelectorAll('.pyro-slot').forEach((s, i) => s.classList.toggle('active', i === at));
  },
  updateInventoryDisplay() {
    document.querySelectorAll('.pyro-slot').forEach((s, i) => {
      const b = s.querySelector('.pyro-badge');
      if (b && this.inventory[i] !== undefined) b.textContent = this.inventory[i] === Infinity ? '∞' : this.inventory[i];
    });
  },
  bundleItems() {
    if (this.inventory[1] >= 3) {
      this.inventory[1] -= 3; this.inventory[2] += 1;
      this.updateInventoryDisplay(); this.showPopup('+1 Cluster gebündelt!');
      if (window.AudioEngine && window.AudioEngine.playFuse) window.AudioEngine.playFuse();
    } else { this.showPopup('Nicht genug Raketen!'); }
  },
  showPopup(msg) {
    const c = document.getElementById('floating-popups');
    if (!c) return;
    const d = document.createElement('div'); d.className = 'popup-msg'; d.textContent = msg;
    d.style.left = (window.innerWidth/2 - 80) + 'px'; d.style.top = (window.innerHeight/2 - 100) + 'px';
    c.appendChild(d); setTimeout(() => d.remove(), 1000);
  },
  throwItem() {
    const at = window.GAME_SIM ? window.GAME_SIM.activeTool : 0;
    if (this.inventory[at] <= 0) { this.showPopup('Keine Munition!'); return; }
    if (this.inventory[at] !== Infinity) { this.inventory[at]--; this.updateInventoryDisplay(); }
    if (window.AudioEngine && window.AudioEngine.playLaunch) window.AudioEngine.playLaunch();
    const pPos = window.Player && window.Player.position ? window.Player.position.clone().add(new THREE.Vector3(0,1,0)) : new THREE.Vector3();
    const yaw = window.Player ? window.Player.camYaw : 0;
    const vel = new THREE.Vector3(-Math.sin(yaw), 0.5, -Math.cos(yaw)).normalize().multiplyScalar(15);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3,0.3,0.3), new THREE.MeshStandardMaterial({color:0xff3333, flatShading:true}));
    mesh.position.copy(pPos); this.scene.add(mesh);
    this.projectiles.push({ mesh, velocity: vel, type: at, life: 3.0 });
  },
  placeItem() {
    const at = window.GAME_SIM ? window.GAME_SIM.activeTool : 0;
    if (this.inventory[at] <= 0) { this.showPopup('Keine Munition!'); return; }
    if (this.inventory[at] !== Infinity) { this.inventory[at]--; this.updateInventoryDisplay(); }
    const pPos = window.Player && window.Player.position ? window.Player.position.clone() : new THREE.Vector3();
    const yaw = window.Player ? window.Player.rotation : 0;
    this.explode(pPos.add(new THREE.Vector3(Math.sin(yaw)*2, 0.1, Math.cos(yaw)*2)), at);
  },
  explode(pos, type) {
    if (window.AudioEngine && window.AudioEngine.playExplosion) window.AudioEngine.playExplosion();
    if (window.World && window.World.checkExplosion) window.World.checkExplosion(pos, type === 4 ? 14 : 6);
    if (window.World && window.World.triggerCameraShake) window.World.triggerCameraShake(type === 4 ? 1.5 : 0.5, 0.4);
    if (window.NPCs && window.NPCs.triggerPanic) window.NPCs.triggerPanic(pos, 15);
    for (let i = 0; i < 25; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.15,0.15), new THREE.MeshBasicMaterial({color:0xffd700}));
      p.position.copy(pos); this.scene.add(p);
      const vel = new THREE.Vector3((Math.random()-0.5)*6, Math.random()*6, (Math.random()-0.5)*6);
      this.explosions.push({ mesh: p, velocity: vel, life: 0.8, type: 'particle' });
    }
  },
  update(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= delta; p.velocity.y -= 15 * delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      if (p.mesh.position.y <= 0.1 || p.life <= 0) {
        this.explode(p.mesh.position, p.type);
        this.scene.remove(p.mesh); this.projectiles.splice(i, 1);
      }
    }
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= delta;
      if (ex.velocity) { ex.velocity.y -= 10 * delta; ex.mesh.position.addScaledVector(ex.velocity, delta); }
      if (ex.life <= 0) { this.scene.remove(ex.mesh); this.explosions.splice(i, 1); }
    }
    if (window.Player && window.Player.position && this.targetRing) {
      const pPos = window.Player.position.clone().add(new THREE.Vector3(0,1,0));
      const yaw = window.Player.camYaw;
      const tPos = pPos.clone().add(new THREE.Vector3(-Math.sin(yaw)*5, -1, -Math.cos(yaw)*5));
      tPos.y = 0.05; this.targetRing.position.copy(tPos);
    }
  }
};

