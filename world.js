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

    window.addEventListener('resize', () => this.onWindowResize());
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
