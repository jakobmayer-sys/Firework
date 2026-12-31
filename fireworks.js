window.Fireworks = {
  scene: null,
  projectiles: [],
  explosions: [],
  tools: ['firecracker', 'rocket', 'cluster2', 'cluster3', 'cluster5'],
  toolNames: {
    'firecracker': 'China-Böller',
    'rocket': 'Standard-Rakete',
    'cluster2': '2er Cluster',
    'cluster3': '3er Cluster',
    'cluster5': '5er Cluster'
  },
  init(scene) {
    this.scene = scene;
    window.GAME_SIM.activeTool = 'firecracker';
    this.updateHUDTool();
  },
  cycleTool() {
    const idx = this.tools.indexOf(window.GAME_SIM.activeTool);
    window.GAME_SIM.activeTool = this.tools[(idx + 1) % this.tools.length];
    this.updateHUDTool();
    if (window.AudioEngine) window.AudioEngine.playFuse();
  },
  updateHUDTool() {
    let hud = document.getElementById('tool-label');
    if (!hud) {
      const stats = document.getElementById('hud-stats');
      if (stats) {
        hud = document.createElement('span');
        hud.id = 'tool-label';
        stats.appendChild(hud);
      }
    }
    if (hud) hud.innerText = `Werkzeug: ${this.toolNames[window.GAME_SIM.activeTool]}`;
  },
  throwItem(pos, camAngle) {
    if (!this.scene) return;
    const tool = window.GAME_SIM.activeTool;
    if (window.AudioEngine) window.AudioEngine.playFuse();

    const group = new THREE.Group();
    const matRed = new THREE.MeshStandardMaterial({ color: 0xcc2222, flatShading: true });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xffaa00, flatShading: true });
    const count = tool === 'cluster2' ? 2 : tool === 'cluster3' ? 3 : tool === 'cluster5' ? 5 : 1;

    for (let i = 0; i < count; i++) {
      const sub = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 5), matRed);
      body.position.x = (i - (count - 1) / 2) * 0.35;
      sub.add(body);
      group.add(sub);
    }
    group.position.set(pos.x, pos.y + 1.5, pos.z);
    this.scene.add(group);

    const speed = tool === 'firecracker' ? 14 : 20;
    const velocity = new THREE.Vector3(Math.sin(camAngle) * speed, 8, Math.cos(camAngle) * speed);

    this.projectiles.push({
      mesh: group,
      position: group.position,
      velocity: velocity,
      type: tool,
      fuseTime: tool === 'firecracker' ? 1.5 : 2.5,
      isLaunched: tool !== 'firecracker'
    });
    if (tool !== 'firecracker' && window.AudioEngine) window.AudioEngine.playLaunch();
  },
  placeItem(pos, camAngle) {
    this.throwItem(pos, camAngle);
  },
  explode(pos, type) {
    if (!this.scene) return;
    if (window.AudioEngine) window.AudioEngine.playExplosion();
    if (window.World && window.World.triggerCameraShake) {
      window.World.triggerCameraShake(0.5, 0.3);
    }
    window.GAME_SIM.chaosScore += type === 'firecracker' ? 15 : 50;
    window.GAME_SIM.money += type === 'firecracker' ? 10 : 35;

    const chaosLabel = document.getElementById('chaos-label');
    const moneyLabel = document.getElementById('money-label');
    if (chaosLabel) chaosLabel.innerText = `Chaos: ${window.GAME_SIM.chaosScore} Pkt`;
    if (moneyLabel) moneyLabel.innerText = `Geld: $${window.GAME_SIM.money}`;

    if (window.World && window.World.checkExplosion) {
      window.World.checkExplosion(pos, 8.0);
    }
    if (window.NPCs && window.NPCs.triggerPanic) {
      window.NPCs.triggerPanic(pos, 10.0);
    }

    const light = new THREE.PointLight(0xff5500, 3, 20);
    light.position.copy(pos);
    this.scene.add(light);
    setTimeout(() => this.scene.remove(light), 300);

    const pGroup = new THREE.Group();
    pGroup.position.copy(pos);
    const colors = [0xff2222, 0xffaa00, 0xffff00, 0x00ffff, 0xff00ff, 0xffffff];
    for (let i = 0; i < 30; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.2, 0.2),
        new THREE.MeshBasicMaterial({ color: colors[Math.floor(Math.random() * colors.length)] })
      );
      const speed = 5 + Math.random() * 10;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI;
      p.userData = {
        velocity: new THREE.Vector3(Math.sin(ph)*Math.cos(th)*speed, Math.cos(ph)*speed, Math.sin(ph)*Math.sin(th)*speed),
        life: 1.0
      };
      pGroup.add(p);
    }
    this.scene.add(pGroup);
    this.explosions.push({ group: pGroup, age: 0, maxAge: 1.0 });
  },
  update(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.fuseTime -= dt;
      if (!p.isLaunched && p.fuseTime <= 0) {
        p.isLaunched = true;
        if (window.AudioEngine) window.AudioEngine.playLaunch();
      }
      p.velocity.y -= 9.8 * dt;
      p.position.addScaledVector(p.velocity, dt);
      p.mesh.position.copy(p.position);

      if (p.fuseTime <= 0 || p.position.y < -0.5) {
        this.explode(p.position, p.type);
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.age += dt;
      ex.group.children.forEach(p => {
        p.position.addScaledVector(p.userData.velocity, dt);
        p.scale.multiplyScalar(0.95);
      });
      if (ex.age >= ex.maxAge) {
        this.scene.remove(ex.group);
        this.explosions.splice(i, 1);
      }
    }
  }
};

