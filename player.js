window.Player = {
  mesh: null,
  position: new THREE.Vector3(0, 0, 0),
  rotation: 0,
  speed: 5,
  init(scene) {
    const geo = new THREE.BoxGeometry(1, 2, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xff4500, flatShading: true });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(0, 1, 0);
    scene.add(this.mesh);
  },
  update(delta) {
    if (this.mesh) {
      this.position.copy(this.mesh.position);
    }
  }
};
