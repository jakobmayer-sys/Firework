window.NPCs = {
  scene: null, npcs: [],
  init(scene) {
    this.scene = scene; this.npcs = [];
    for (let i = 0; i < 6; i++) {
      this.createNPC(new THREE.Vector3((Math.random()-0.5)*40, 0, (Math.random()-0.5)*40 - 5), i % 3);
    }
  },
  createNPC(pos, type = 0) {
    if (!this.scene) return;
    const g = new THREE.Group(), mat = (c, r=0.5) => new THREE.MeshStandardMaterial({color: c, roughness: r, flatShading: true});
    let sc = type === 1 ? 0xffcc00 : (type === 2 ? 0x444444 : 0x3366cc);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.4), mat(sc));
    torso.position.y = 0.4; torso.castShadow = true; g.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), mat(0xffdbac));
    head.position.y = 1.0; head.castShadow = true; g.add(head);
    if (type === 2) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.05), mat(0x8B4513));
      b.position.set(0.3, 0.5, 0.2); b.rotation.y = -0.3; g.add(b);
    }
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.18), mat(sc));
    leftArm.position.set(-0.4, 0.6, 0); g.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.18), mat(sc));
    rightArm.position.set(0.4, 0.6, 0); g.add(rightArm);
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.2), mat(0x222222));
    leftLeg.position.set(-0.15, -0.3, 0); g.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.2), mat(0x222222));
    rightLeg.position.set(0.15, -0.3, 0); g.add(rightLeg);

    g.position.copy(pos); this.scene.add(g);
    const obj = { mesh: g, type, state: 'idle', timer: Math.random()*10, velocity: new THREE.Vector3(), targetPos: new THREE.Vector3(pos.x+10, 0, pos.z+10), parachuteMesh: null, rocketMesh: null };
    this.npcs.push(obj); return obj;
  },
  tryAttachRocket(npc) {
    if (!npc || npc.state === 'flying' || npc.state === 'parachute') return;
    npc.state = 'flying'; npc.velocity.set(0, 15, 0);
    if (window.GAME_SIM) { window.GAME_SIM.applause = Math.max(0, (window.GAME_SIM.applause || 50) - 25); window.GAME_SIM.chaosScore = (window.GAME_SIM.chaosScore || 0) + 10; }
    if (window.Fireworks && window.Fireworks.showPopup) window.Fireworks.showPopup('Buh! -25 Applaus (NPC angebunden!)');
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 6), new THREE.MeshStandardMaterial({color: 0xff0000, flatShading: true}));
    r.position.set(0, 1.2, 0); npc.mesh.add(r); npc.rocketMesh = r;
  },
  triggerPanic(pos, radius) {
    this.npcs.forEach(npc => {
      if (npc.mesh.position.distanceTo(pos) < radius) {
        if (Math.random() > 0.5) {
          npc.state = 'panic'; npc.timer = 4.0;
          npc.targetPos.copy(npc.mesh.position).addScaledVector(new THREE.Vector3().subVectors(npc.mesh.position, pos).normalize(), 15);
        } else {
          npc.state = 'clapping'; npc.timer = 3.0;
          if (window.GAME_SIM) { window.GAME_SIM.applause = (window.GAME_SIM.applause || 50) + 5; window.GAME_SIM.money = (window.GAME_SIM.money || 100) + 10; }
          if (window.Fireworks && window.Fireworks.showPopup) window.Fireworks.showPopup('+5 Applaus! +10$');
        }
      }
    });
  },
  update(delta) {
    this.npcs.forEach(npc => {
      npc.timer -= delta;
      if (npc.state === 'idle') {
        if (npc.timer <= 0) { npc.timer = 5 + Math.random()*5; npc.targetPos.set((Math.random()-0.5)*40, 0, (Math.random()-0.5)*40); }
        const d = new THREE.Vector3().subVectors(npc.targetPos, npc.mesh.position); d.y = 0;
        if (d.length() > 0.5) { d.normalize(); npc.mesh.position.addScaledVector(d, 2 * delta); npc.mesh.rotation.y = Math.atan2(d.x, d.z); npc.mesh.position.y = Math.abs(Math.sin(performance.now()*0.01))*0.1; }
      } else if (npc.state === 'panic') {
        const d = new THREE.Vector3().subVectors(npc.targetPos, npc.mesh.position); d.y = 0;
        if (d.length() > 0.5) { d.normalize(); npc.mesh.position.addScaledVector(d, 5 * delta); npc.mesh.rotation.y = Math.atan2(d.x, d.z); }
        if (npc.timer <= 0) npc.state = 'idle';
      } else if (npc.state === 'clapping') {
        npc.mesh.position.y = Math.abs(Math.sin(performance.now()*0.02))*0.3;
        if (npc.timer <= 0) { npc.state = 'idle'; npc.mesh.position.y = 0; }
      } else if (npc.state === 'flying') {
        npc.velocity.y -= 10 * delta; npc.mesh.position.addScaledVector(npc.velocity, delta); npc.mesh.rotation.z += delta * 15;
        if (npc.velocity.y < -5 && !npc.parachuteMesh) {
          const p = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1, 8), new THREE.MeshStandardMaterial({color: 0x00ffcc, flatShading: true, side: THREE.DoubleSide}));
          p.position.set(0, 2.0, 0); npc.mesh.add(p); npc.parachuteMesh = p; npc.state = 'parachute';
        }
      } else if (npc.state === 'parachute') {
        npc.mesh.position.y -= 3 * delta; npc.mesh.rotation.z = Math.sin(performance.now()*0.01)*0.1;
        if (npc.mesh.position.y <= 0) {
          npc.mesh.position.y = 0; npc.mesh.rotation.z = 0;
          if (npc.rocketMesh) { npc.mesh.remove(npc.rocketMesh); npc.rocketMesh = null; }
          if (npc.parachuteMesh) { npc.mesh.remove(npc.parachuteMesh); npc.parachuteMesh = null; }
          npc.state = 'idle'; npc.timer = 5;
        }
      }
    });
  }
};
