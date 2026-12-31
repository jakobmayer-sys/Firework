window.World = {
  scene: null,
  renderer: null,
  camera: null,
  init(container) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a0a2a);
    this.scene.fog = new THREE.FogExp2(0x1a0a2a, 0.015);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 10, 20);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xff99bb, 0.7);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffcc44, 1.2);
    dirLight.position.set(50, 40, 30);
    this.scene.add(dirLight);

    // Low-Poly Ocean
    const oceanGeo = new THREE.PlaneGeometry(500, 500, 32, 32);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x113366,
      flatShading: true,
      roughness: 0.2
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.5;
    this.scene.add(ocean);

    // Low-Poly Beach Sand
    const beachGeo = new THREE.BoxGeometry(100, 1, 300);
    const beachMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      flatShading: true,
      roughness: 0.9
    });
    const beach = new THREE.Mesh(beachGeo, beachMat);
    beach.position.set(-60, -0.5, 0);
    this.scene.add(beach);

    // Low-Poly Wooden Pier
    const pierGroup = new THREE.Group();
    const plankMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a2b,
      flatShading: true,
      roughness: 0.8
    });

    for (let z = -100; z <= 100; z += 4) {
      const plankGeo = new THREE.BoxGeometry(8, 0.4, 3.5);
      const plank = new THREE.Mesh(plankGeo, plankMat);
      plank.position.set(0, 0.2, z);
      pierGroup.add(plank);

      // Pylons
      if (z % 16 === 0) {
        const pylonGeo = new THREE.CylinderGeometry(0.5, 0.5, 10, 5);
        const pylonMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, flatShading: true });
        const pylonLeft = new THREE.Mesh(pylonGeo, pylonMat);
        pylonLeft.position.set(-3.5, -4.5, z);
        pierGroup.add(pylonLeft);

        const pylonRight = new THREE.Mesh(pylonGeo, pylonMat);
        pylonRight.position.set(3.5, -4.5, z);
        pierGroup.add(pylonRight);
      }
    }
    this.scene.add(pierGroup);

    this.buildings = [];
    this.debris = [];
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.createBuildings();

    window.addEventListener('resize', () => this.onWindowResize());
  },
  triggerCameraShake(intensity = 0.4, duration = 0.3) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
  },
  updateCameraShake(dt) {
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetZ = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.add(new THREE.Vector3(offsetX, offsetY, offsetZ));
      if (this.shakeDuration <= 0) {
        this.shakeIntensity = 0;
      }
    }
  },
  createBuildings() {
    this.buildBuilding('Beach Hut', new THREE.Vector3(-30, 0, -20), [
      { size: [3, 2, 3], pos: [0, 1, 0], color: 0x228b22 },
      { size: [3.4, 1.5, 3.4], pos: [0, 2.7, 0], color: 0xff4500 }
    ]);
    this.buildBuilding('Market Stall', new THREE.Vector3(-25, 0, 15), [
      { size: [2.5, 2, 2.5], pos: [0, 1, 0], color: 0xcd853f },
      { size: [3, 0.4, 3], pos: [0, 2.2, 0], color: 0xdc143c }
    ]);
    this.buildBuilding('Wooden House', new THREE.Vector3(-40, 0, 40), [
      { size: [4, 3, 5], pos: [0, 1.5, 0], color: 0x8b4513 },
      { size: [4.6, 2, 5.6], pos: [0, 4, 0], color: 0x654321 }
    ]);
    this.buildBuilding('Watchtower', new THREE.Vector3(-35, 0, -60), [
      { size: [2, 7, 2], pos: [0, 3.5, 0], color: 0x708090 },
      { size: [3.5, 1.5, 3.5], pos: [0, 7.5, 0], color: 0x2f4f4f }
    ]);
  },
  loadChapter(chapter) {
    this.buildings.forEach(b => this.scene.remove(b.group));
    this.buildings = [];
    this.debris.forEach(d => this.scene.remove(d.mesh));
    this.debris = [];

    if (chapter === 1) {
      this.scene.background = new THREE.Color(0x1a0a2a);
      this.scene.fog = new THREE.FogExp2(0x1a0a2a, 0.015);
      this.createBuildings();
    } else if (chapter === 2) {
      this.scene.background = new THREE.Color(0x0f2027);
      this.scene.fog = new THREE.FogExp2(0x0f2027, 0.015);
      this.buildBuilding('Marktstand Alpha', new THREE.Vector3(-20, 0, -10), [
        { size: [4, 2.5, 4], pos: [0, 1.2, 0], color: 0xd2b48c },
        { size: [4.4, 0.5, 4.4], pos: [0, 2.7, 0], color: 0xff6347 }
      ]);
      this.buildBuilding('Marktstand Beta', new THREE.Vector3(20, 0, -15), [
        { size: [3.5, 2.5, 3.5], pos: [0, 1.2, 0], color: 0xdeb887 },
        { size: [3.9, 0.5, 3.9], pos: [0, 2.7, 0], color: 0x4682b4 }
      ]);
      this.buildBuilding('Großer Markt', new THREE.Vector3(0, 0, -35), [
        { size: [8, 4, 5], pos: [0, 2, 0], color: 0x8b7355 },
        { size: [8.6, 1, 5.6], pos: [0, 4.5, 0], color: 0xcd5c5c }
      ]);
    } else if (chapter === 3) {
      this.scene.background = new THREE.Color(0x2c1605);
      this.scene.fog = new THREE.FogExp2(0x2c1605, 0.015);
      this.buildBuilding('Abriss-Hütte 1', new THREE.Vector3(-15, 0, -20), [
        { size: [4, 3, 4], pos: [0, 1.5, 0], color: 0x8b5a2b },
        { size: [4.5, 1.5, 4.5], pos: [0, 3.7, 0], color: 0xa0522d }
      ]);
      this.buildBuilding('Abriss-Hütte 2', new THREE.Vector3(25, 0, -25), [
        { size: [5, 4, 5], pos: [0, 2, 0], color: 0x696969 },
        { size: [5.5, 1.5, 5.5], pos: [0, 4.7, 0], color: 0x808080 }
      ]);
      this.buildBuilding('Industrie-Ruine', new THREE.Vector3(0, 0, -45), [
        { size: [10, 6, 6], pos: [0, 3, 0], color: 0x555555 }
      ]);
    } else if (chapter === 4) {
      this.scene.background = new THREE.Color(0x0a1128);
      this.scene.fog = new THREE.FogExp2(0x0a1128, 0.015);
      this.buildBuilding('Festungs-Tor', new THREE.Vector3(0, 0, -30), [
        { size: [8, 6, 4], pos: [0, 3, 0], color: 0x414a4c },
        { size: [9, 2, 5], pos: [0, 7, 0], color: 0x2f4f4f }
      ]);
      this.buildBuilding('Festungs-Turm Links', new THREE.Vector3(-25, 0, -40), [
        { size: [4, 9, 4], pos: [0, 4.5, 0], color: 0x3b444b },
        { size: [5, 2, 5], pos: [0, 10, 0], color: 0x1f262a }
      ]);
      this.buildBuilding('Festungs-Turm Rechts', new THREE.Vector3(25, 0, -40), [
        { size: [4, 9, 4], pos: [0, 4.5, 0], color: 0x3b444b },
        { size: [5, 2, 5], pos: [0, 10, 0], color: 0x1f262a }
      ]);
    }
  },
  buildBuilding(name, position, parts) {
    const group = new THREE.Group();
    group.position.copy(position);
    const blocks = [];
    parts.forEach(part => {
      const mat = new THREE.MeshStandardMaterial({ color: part.color, flatShading: true, roughness: 0.7 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...part.size), mat);
      mesh.position.set(...part.pos);
      group.add(mesh);
      blocks.push({
        geometry: mesh.geometry,
        material: mat,
        localPos: mesh.position.clone()
      });
    });
    this.scene.add(group);
    this.buildings.push({
      name: name,
      position: position,
      group: group,
      blocks: blocks,
      destroyed: false,
      radius: 4.0
    });
  },
  checkExplosion(pos, radius) {
    this.buildings.forEach(b => {
      if (b.destroyed) return;
      if (b.position.distanceTo(pos) < radius + b.radius) {
        this.destroyBuilding(b, pos);
      }
    });
  },
  destroyBuilding(b, explosionPos) {
    b.destroyed = true;
    this.scene.remove(b.group);
    if (window.AudioEngine) window.AudioEngine.playCollapse();

    window.GAME_SIM.chaosScore += 100;
    window.GAME_SIM.money += 50;

    const chaosLabel = document.getElementById('chaos-label');
    const moneyLabel = document.getElementById('money-label');
    if (chaosLabel) chaosLabel.innerText = `Chaos: ${window.GAME_SIM.chaosScore} Pkt`;
    if (moneyLabel) moneyLabel.innerText = `Geld: $${window.GAME_SIM.money}`;

    b.blocks.forEach(blk => {
      const mesh = new THREE.Mesh(blk.geometry, blk.material);
      const worldPos = b.position.clone().add(blk.localPos);
      mesh.position.copy(worldPos);
      this.scene.add(mesh);

      const dir = worldPos.clone().sub(explosionPos).normalize();
      const speed = 4 + Math.random() * 8;
      const velocity = new THREE.Vector3(
        dir.x * speed + (Math.random() - 0.5) * 3,
        6 + Math.random() * 6,
        dir.z * speed + (Math.random() - 0.5) * 3
      );
      const rotSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );

      this.debris.push({
        mesh: mesh,
        position: mesh.position,
        velocity: velocity,
        rotSpeed: rotSpeed,
        life: 3.0
      });
    });
  },
  update(dt) {
    this.updateCameraShake(dt);
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      d.velocity.y -= 9.8 * dt;
      d.position.addScaledVector(d.velocity, dt);
      d.mesh.rotation.x += d.rotSpeed.x * dt;
      d.mesh.rotation.y += d.rotSpeed.y * dt;
      d.mesh.rotation.z += d.rotSpeed.z * dt;

      if (d.position.y < -0.5) {
        d.position.y = -0.5;
        d.velocity.set(0, 0, 0);
        d.rotSpeed.set(0, 0, 0);
      }

      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.debris.splice(i, 1);
      }
    }
  },
  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  },
  render() {
    this.renderer.render(this.scene, this.camera);
  }
};
