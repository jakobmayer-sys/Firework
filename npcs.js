window.NPCs = {
  scene: null,
  npcs: [],
  init(scene) {
    this.scene = scene;
    this.npcs = [];
    const spawnPositions = [
      new THREE.Vector3(-10, 0, -5),
      new THREE.Vector3(5, 0, 10),
      new THREE.Vector3(-15, 0, 25),
      new THREE.Vector3(8, 0, -15),
      new THREE.Vector3(-5, 0, -35),
      new THREE.Vector3(12, 0, 30),
      new THREE.Vector3(-20, 0, 0),
      new THREE.Vector3(0, 0, -20)
    ];
    spawnPositions.forEach((pos, idx) => this.createNPC(pos, idx));
  },
  createNPC(pos, index) {
    const group = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({ color: index % 2 === 0 ? 0x2e8b57 : 0xff69b4, flatShading: true });
    const matHead = new THREE.MeshStandardMaterial({ color: 0xffdab9, flatShading: true });
    const matLimbs = new THREE.MeshStandardMaterial({ color: 0x4682b4, flatShading: true });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.7), matBody);
    torso.position.y = 1.4;
    group.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), matHead);
    head.position.y = 2.3;
    group.add(head);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 0.35), matLimbs);
    legL.position.set(-0.25, 0.5, 0);
    group.add(legL);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 0.35), matLimbs);
    legR.position.set(0.25, 0.5, 0);
    group.add(legR);
    group.position.copy(pos);
    this.scene.add(group);
    this.npcs.push({
      mesh: group, position: pos.clone(), velocity: new THREE.Vector3(), rotVelocity: new THREE.Vector3(),
      state: 'idle', targetPos: pos.clone().add(new THREE.Vector3((Math.random()-0.5)*20, 0, (Math.random()-0.5)*20)),
      wanderTimer: Math.random()*5, attachedTool: null, rocketMesh: null, fuseTime: 0
    });
  },
  tryAttachRocket(playerPos, toolType) {
    let attached = false;
    this.npcs.forEach(npc => {
      if (npc.state !== 'flying' && npc.position.distanceTo(playerPos) < 4.5 && !npc.attachedTool) {
        npc.attachedTool = toolType; npc.state = 'attached'; npc.fuseTime = 2.0;
        const rocketGroup = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 5), new THREE.MeshStandardMaterial({ color: 0xcc2222, flatShading: true }));
        body.rotation.x = Math.PI / 2;
        rocketGroup.add(body); rocketGroup.position.set(0, 1.5, -0.4);
        npc.mesh.add(rocketGroup); npc.rocketMesh = rocketGroup;
        if (window.AudioEngine) window.AudioEngine.playFuse();
        attached = true;
      }
    });
    return attached;
  },
  triggerPanic(explosionPos, radius) {
    this.npcs.forEach(npc => {
      if (npc.state === 'flying' || npc.state === 'landed') return;
      if (npc.position.distanceTo(explosionPos) < radius + 8.0) {
        npc.state = 'panic'; npc.wanderTimer = 4.0;
        const dir = npc.position.clone().sub(explosionPos).normalize();
        dir.y = 0; npc.targetPos.copy(npc.position).add(dir.multiplyScalar(15 + Math.random()*10));
      }
    });
  },
  update(dt) {
    this.npcs.forEach(npc => {
      if (npc.state === 'attached') {
        npc.fuseTime -= dt;
        npc.mesh.position.x = npc.position.x + (Math.random() - 0.5) * 0.2;
        npc.mesh.position.z = npc.position.z + (Math.random() - 0.5) * 0.2;
        if (npc.fuseTime <= 0) {
          npc.state = 'flying';
          if (window.AudioEngine) window.AudioEngine.playLaunch();
          const pwr = npc.attachedTool.includes('cluster') ? 25 : 18;
          npc.velocity.set((Math.random()-0.5)*10, pwr+Math.random()*5, (Math.random()-0.5)*10);
          npc.rotVelocity.set((Math.random()-0.5)*15, (Math.random()-0.5)*15, (Math.random()-0.5)*15);
        }
      } else if (npc.state === 'flying') {
        npc.velocity.y -= 9.8 * dt;
        npc.position.addScaledVector(npc.velocity, dt);
        npc.mesh.position.copy(npc.position);
        npc.mesh.rotation.x += npc.rotVelocity.x * dt;
        npc.mesh.rotation.y += npc.rotVelocity.y * dt;
        npc.mesh.rotation.z += npc.rotVelocity.z * dt;
        if (npc.position.y <= 0) {
          npc.position.y = 0; npc.mesh.position.copy(npc.position); npc.mesh.rotation.set(0,0,0);
          npc.state = 'landed';
          if (window.AudioEngine) window.AudioEngine.playExplosion();
          if (npc.rocketMesh) { npc.mesh.remove(npc.rocketMesh); npc.rocketMesh = null; }
          window.GAME_SIM.chaosScore += 200; window.GAME_SIM.money += 75;
          const cLbl = document.getElementById('chaos-label'), mLbl = document.getElementById('money-label');
          if (cLbl) cLbl.innerText = `Chaos: ${window.GAME_SIM.chaosScore} Pkt`;
          if (mLbl) mLbl.innerText = `Geld: $${window.GAME_SIM.money}`;
          setTimeout(() => { npc.state = 'idle'; npc.attachedTool = null; }, 5000);
        }
      } else {
        npc.wanderTimer -= dt;
        if (npc.wanderTimer <= 0) {
          npc.wanderTimer = 4 + Math.random()*6;
          const angle = Math.random() * Math.PI * 2;
          const dist = npc.state === 'panic' ? 15 : 6;
          npc.targetPos.set(Math.max(-80, Math.min(20, npc.position.x + Math.sin(angle)*dist)), 0, Math.max(-100, Math.min(100, npc.position.z + Math.cos(angle)*dist)));
        }
        const toT = npc.targetPos.clone().sub(npc.position); toT.y = 0;
        const dist = toT.length();
        if (dist > 0.5) {
          toT.normalize();
          const spd = npc.state === 'panic' ? 0.08 : 0.03;
          npc.position.addScaledVector(toT, spd);
          npc.mesh.position.copy(npc.position);
          npc.mesh.rotation.y = Math.atan2(toT.x, toT.z);
        }
      }
    });
  }
};

