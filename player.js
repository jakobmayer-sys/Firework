window.Player = {
  mesh: null, scene: null, position: new THREE.Vector3(), rotation: 0, speed: 6,
  velocity: new THREE.Vector3(), isGrounded: true, isSwimming: false, isTumbling: false, tumbleTimer: 0,
  camYaw: 0, camPitch: 0.4, camDistance: 8, isCinematicView: false,
  leftArm: null, rightArm: null, keys: { w: false, a: false, s: false, d: false }, joystickVector: { x: 0, y: 0 },
  init(scene) {
    this.scene = scene; this.mesh = new THREE.Group();
    const mat = (c, r=0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r, flatShading: true });
    
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.5), mat(0xff6600));
    torso.position.y = 0.5; torso.castShadow = true; this.mesh.add(torso);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.7, 0.54), mat(0x111111, 0.4));
    vest.position.y = 0.5; this.mesh.add(vest);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.56), new THREE.MeshStandardMaterial({ color: 0x00ffcc, emissive: 0x004433, flatShading: true }));
    stripe.position.y = 0.6; this.mesh.add(stripe);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), mat(0xffdbac, 0.6));
    head.position.y = 1.3; head.castShadow = true; this.mesh.add(head);
    const goggle = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.2, 0.25), mat(0x333333, 0.2));
    goggle.position.set(0, 1.35, 0.25); this.mesh.add(goggle);

    const gpack = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.8, 8), mat(0x444444));
    const gpackTop = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), mat(0x444444));
    gpackTop.position.set(0, 0.8, 0); gpack.add(gpackTop);
    gpack.position.set(0, 0.6, -0.35); this.mesh.add(gpack);
    for(let i = -1; i <= 1; i++) {
      const rkt = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6), mat(0xd9381e));
      rkt.position.set(i * 0.2, 1.1, -0.35); this.mesh.add(rkt);
    }

    const mkArm = (x) => {
      const g = new THREE.Group(); g.position.set(x, 0.5, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 0.25), mat(0xff6600));
      arm.position.y = -0.1; g.add(arm);
      if (x > 0) {
        const item = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 6), mat(0xffd700, 0.3));
        item.position.set(0, -0.3, 0.1); item.rotation.x = Math.PI / 4; g.add(item);
      }
      this.mesh.add(g); return g;
    };
    this.leftArm = mkArm(-0.55); this.rightArm = mkArm(0.55);

    const mkLeg = (x) => {
      const g = new THREE.Group(); g.position.set(x, 0.35, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), mat(0x224466, 0.7));
      leg.position.y = 0; g.add(leg); this.mesh.add(g); return g;
    };
    mkLeg(-0.22); mkLeg(0.22);

    scene.add(this.mesh);
    // Reset position to avoid offset
    this.mesh.position.set(0, 0, 0);
    this.mesh.position.y = 0;
    this.initControls();
  },
  initControls() {
    window.addEventListener('keydown', e => { if (this.keys.hasOwnProperty(e.key)) this.keys[e.key] = true; if (e.key === ' ') this.jump(); });
    window.addEventListener('keyup', e => { if (this.keys.hasOwnProperty(e.key)) this.keys[e.key] = false; });
    
    const jZ = document.getElementById('joystick-zone'), jS = document.getElementById('joystick-stick');
    let jA = false, jC = {x:0, y:0};
    if (jZ && jS) {
      jZ.addEventListener('pointerdown', e => {
        jA = true; const r = jZ.getBoundingClientRect();
        jC = { x: r.left + r.width/2, y: r.top + r.height/2 };
        this.updateJoy(e.clientX, e.clientY, jC, jS); jZ.setPointerCapture(e.pointerId);
      });
      jZ.addEventListener('pointermove', e => { if (jA) this.updateJoy(e.clientX, e.clientY, jC, jS); });
      jZ.addEventListener('pointerup', e => { jA = false; this.joystickVector = {x:0,y:0}; jS.style.transform = 'translate(0px,0px)'; jZ.releasePointerCapture(e.pointerId); });
    }

    const cZ = document.getElementById('camera-zone');
    let cD = false, lx = 0, ly = 0;
    if (cZ) {
      cZ.addEventListener('pointerdown', e => { cD = true; lx = e.clientX; ly = e.clientY; cZ.setPointerCapture(e.pointerId); });
      cZ.addEventListener('pointermove', e => {
        if (!cD) return;
        this.camYaw -= (e.clientX - lx) * 0.005;
        this.camPitch = Math.max(-0.2, Math.min(1.35, this.camPitch + (e.clientY - ly) * 0.005));
        lx = e.clientX; ly = e.clientY;
      });
      cZ.addEventListener('pointerup', e => { cD = false; cZ.releasePointerCapture(e.pointerId); });
    }

    const btnJ = document.getElementById('btn-jump');
    if (btnJ) btnJ.addEventListener('click', () => this.jump());
    const btnC = document.getElementById('btn-showcam');
    if (btnC) btnC.addEventListener('click', () => this.isCinematicView = !this.isCinematicView);
  },
  updateJoy(cx, cy, cen, stick) {
    const dx = cx - cen.x, dy = cy - cen.y, dist = Math.sqrt(dx*dx + dy*dy), max = 45;
    let nx = dx, ny = dy;
    if (dist > max) { nx = (dx/dist)*max; ny = (dy/dist)*max; }
    stick.style.transform = `translate(${nx}px,${ny}px)`;
    this.joystickVector = { x: nx/max, y: ny/max };
  },
  jump() { if (this.isGrounded && !this.isSwimming) { this.velocity.y = 8; this.isGrounded = false; } },
  triggerTumble() { this.isTumbling = true; this.tumbleTimer = 1.2; this.velocity.y = 6; },
  update(delta) {
    if (!this.mesh) return;
    if (this.isTumbling) {
      this.tumbleTimer -= delta;
      this.mesh.rotation.x += delta * 10;
      if (this.tumbleTimer <= 0) { this.isTumbling = false; this.mesh.rotation.x = 0; }
    }
    let mx = this.joystickVector.x, mz = this.joystickVector.y;
    if (this.keys['w'] || this.keys['ArrowUp']) mz = -1;
    if (this.keys['s'] || this.keys['ArrowDown']) mz = 1;
    if (this.keys['a'] || this.keys['ArrowLeft']) mx = -1;
    if (this.keys['d'] || this.keys['ArrowRight']) mx = 1;

    const hasInput = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    if (hasInput && !this.isTumbling) {
      const fwd = new THREE.Vector3(Math.sin(this.camYaw), 0, Math.cos(this.camYaw));
      const rgt = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      const dir = new THREE.Vector3().addScaledVector(fwd, -mz).addScaledVector(rgt, mx).normalize();
      this.mesh.position.addScaledVector(dir, this.speed * delta);
      this.rotation = Math.atan2(dir.x, dir.z);
      this.mesh.rotation.y = this.rotation;
      const t = performance.now() * 0.015;
      if (this.leftArm) this.leftArm.rotation.x = Math.sin(t)*0.6;
      if (this.rightArm) this.rightArm.rotation.x = -Math.sin(t)*0.6;
    }

    if (this.mesh.position.y < 0.2) {
      this.isSwimming = true; this.isGrounded = true; this.mesh.position.y = 0.1; this.velocity.y = 0;
      if (Math.random() < 0.05 && this.scene) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.4, 12), new THREE.MeshBasicMaterial({color:0x00ffff, transparent:true, opacity:0.6, side:THREE.DoubleSide}));
        ring.rotation.x = -Math.PI/2; ring.position.set(this.mesh.position.x, 0.05, this.mesh.position.z);
        this.scene.add(ring);
        setTimeout(() => this.scene.remove(ring), 800);
      }
    } else {
      this.isSwimming = false;
      if (!this.isGrounded) {
        this.velocity.y -= 20 * delta;
        this.mesh.position.y += this.velocity.y * delta;
        if (this.mesh.position.y <= 0) { this.mesh.position.y = 0; this.isGrounded = true; this.velocity.y = 0; }
      }
    }
    this.position.copy(this.mesh.position);
    if (window.World && window.World.camera) {
      const cam = window.World.camera, dist = this.isCinematicView ? 14 : this.camDistance, pitch = this.isCinematicView ? 0.8 : this.camPitch;
      cam.position.set(
        this.mesh.position.x + Math.sin(this.camYaw) * Math.cos(pitch) * dist,
        this.mesh.position.y + 1.2 + Math.sin(pitch) * dist,
        this.mesh.position.z + Math.cos(this.camYaw) * Math.cos(pitch) * dist
      );
      cam.lookAt(this.mesh.position.x, this.mesh.position.y + 1.0, this.mesh.position.z);
    }
  }
};
