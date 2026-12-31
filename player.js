window.Player = {
  mesh: null,
  position: new THREE.Vector3(0, 0, 0),
  rotation: 0,
  speed: 0.15,
  init(scene) {
    const group = new THREE.Group();

    // Low-poly body parts
    const matBody = new THREE.MeshStandardMaterial({ color: 0x3366cc, flatShading: true });
    const matHead = new THREE.MeshStandardMaterial({ color: 0xffccaa, flatShading: true });
    const matLimbs = new THREE.MeshStandardMaterial({ color: 0x333333, flatShading: true });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.8), matBody);
    torso.position.y = 1.6;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), matHead);
    head.position.y = 2.6;
    group.add(head);

    // Limbs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.4), matLimbs);
    legL.position.set(-0.3, 0.6, 0);
    group.add(legL);

    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.4), matLimbs);
    legR.position.set(0.3, 0.6, 0);
    group.add(legR);

    this.mesh = group;
    scene.add(this.mesh);
  },
  update(moveInput, camAngle) {
    if (!this.mesh) return;
    if (moveInput.length() > 0.01) {
      const angle = Math.atan2(moveInput.x, moveInput.y) + camAngle;
      const dx = Math.sin(angle) * this.speed * moveInput.length();
      const dz = Math.cos(angle) * this.speed * moveInput.length();
      this.position.x += dx;
      this.position.z += dz;
      this.mesh.rotation.y = angle;
    }
    this.mesh.position.copy(this.position);
  }
};
