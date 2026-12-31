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
    this.createBuildings();

    window.addEventListener('resize', () => this.onWindowResize());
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
