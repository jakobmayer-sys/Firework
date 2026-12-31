window.World = {
  scene: null,
  camera: null,
  renderer: null,
  buildings: [],
  debris: [],
  init(scene, camera, renderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.createBuildings();
  },
  clearWorld() {
    this.buildings.forEach(b => this.scene.remove(b));
    this.buildings = [];
    this.debris.forEach(d => this.scene.remove(d));
    this.debris = [];
  },
  createBuildings() {
    const geo = new THREE.PlaneGeometry(500, 500);
    const mat = new THREE.MeshStandardMaterial({ color: 0x2e5b36, roughness: 0.8, flatShading: true });
    const ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  },
  buildBuilding() {},
  loadChapter(chapterNum) {
    this.clearWorld();
    this.createBuildings();
  },
  checkExplosion(pos, radius) {},
  destroyBuilding(building) {},
  update(delta) {},
  render() {},
  onWindowResize(w, h) {},
  triggerCameraShake() {},
  updateCameraShake(delta) {}
};
