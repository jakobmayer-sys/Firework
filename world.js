window.World = {
  scene: null, camera: null, renderer: null, buildings: [], debris: [], cameraShakeTime: 0, cameraShakeIntensity: 0, originalCameraPos: new THREE.Vector3(),
  init(scene, camera, renderer) { this.scene = scene; this.camera = camera; this.renderer = renderer; this.createBuildings(); },
  clearWorld() {
    this.buildings.forEach(b => { if (b.mesh) this.scene.remove(b.mesh); });
    this.buildings = [];
    this.debris.forEach(d => { if (d.mesh) this.scene.remove(d.mesh); });
    this.debris = [];
  },
  createBuildings() {
    this.scene.background = new THREE.Color(0x111928);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x273549, roughness: 0.9, flatShading: true }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; this.scene.add(ground); this.buildings.push({ mesh: ground, isStatic: true });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x1b4965, roughness: 0.3, flatShading: true }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.2, 80); water.receiveShadow = true; this.scene.add(water); this.buildings.push({ mesh: water, isStatic: true });
    [
      { x: -25, z: -15, w: 10, h: 12, d: 10, color: 0xd9534f },
      { x: -10, z: -20, w: 12, h: 14, d: 12, color: 0xf0ad4e }
    ].forEach(cfg => this.buildBuilding(cfg));
    const tuk = new THREE.Group();
    const tukMesh = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 5), new THREE.MeshStandardMaterial({ color: 0xe76f51 }));
    tukMesh.position.set(0, 1.3, 0);
    tuk.add(tukMesh);
    tuk.position.set(-15, 0, -2); this.scene.add(tuk); this.buildings.push({ mesh: tuk, isStatic: true, type: 'tuktuk' });
  },
  buildBuilding(cfg) {
    const group = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), new THREE.MeshStandardMaterial({ color: cfg.color }));
    walls.position.y = cfg.h / 2; group.add(walls);
    group.position.set(cfg.x, 0, cfg.z); this.scene.add(group);
    this.buildings.push({ mesh: group, isStatic: false, type: 'house', config: cfg });
  },
  loadChapter(chapterNum) { this.clearWorld(); this.createBuildings(); },
  checkExplosion(pos, radius) {
    this.buildings.forEach(b => {
      if (!b.isStatic && b.mesh && b.mesh.position.distanceTo(pos) < radius + 6) {
        this.destroyBuilding(b);
      }
    });
  },
  destroyBuilding(building) {
    if (!building.mesh) return;
    const pos = building.mesh.position.clone();
    this.scene.remove(building.mesh);
    if (window.AudioEngine && window.AudioEngine.playCollapse) window.AudioEngine.playCollapse();
    this.triggerCameraShake(0.8, 0.5);
    const idx = this.buildings.indexOf(building);
    if (idx > -1) this.buildings.splice(idx, 1);
    setTimeout(() => { if (building.config) this.buildBuilding(building.config); }, 30000);
  },
  update(delta) { this.updateCameraShake(delta); },
  render() {},
  onWindowResize(w, h) {},
  triggerCameraShake(intensity = 0.5, duration = 0.3) {
    this.cameraShakeIntensity = intensity;
    this.cameraShakeTime = duration;
    if (this.camera) this.originalCameraPos.copy(this.camera.position);
  },
  updateCameraShake(delta) {
    if (this.cameraShakeTime > 0 && this.camera) {
      this.cameraShakeTime -= delta;
      this.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * this.cameraShakeIntensity, (Math.random() - 0.5) * this.cameraShakeIntensity, (Math.random() - 0.5) * this.cameraShakeIntensity));
      if (this.cameraShakeTime <= 0) this.camera.position.copy(this.originalCameraPos);
    }
  }
};
