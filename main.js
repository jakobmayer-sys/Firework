window.GAME_SIM = {
  chapter: 1,
  money: 100,
  chaosScore: 0,
  activeTool: 'firecracker',
  isFlyingPlane: false
};

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('game-container');
  window.World.init(container);
  window.Player.init(window.World.scene);
  window.AudioEngine.init();
  window.Story.init();
  window.NPCs.init(window.World.scene);
  window.Fireworks.init(window.World.scene);

  // Joystick & Camera handling
  const joystickZone = document.getElementById('joystick-zone');
  const joystickStick = document.getElementById('joystick-stick');
  const cameraZone = document.getElementById('camera-zone');

  let joystickActive = false;
  let joystickCenter = { x: 0, y: 0 };
  let moveInput = new THREE.Vector2(0, 0);
  let camAngle = 0;

  joystickZone.addEventListener('pointerdown', e => {
    joystickActive = true;
    const rect = joystickZone.getBoundingClientRect();
    joystickCenter.x = rect.left + rect.width / 2;
    joystickCenter.y = rect.top + rect.height / 2;
    updateJoystick(e.clientX, e.clientY);
  });

  window.addEventListener('pointermove', e => {
    if (joystickActive) {
      updateJoystick(e.clientX, e.clientY);
    }
  });

  window.addEventListener('pointerup', e => {
    if (joystickActive) {
      joystickActive = false;
      moveInput.set(0, 0);
      joystickStick.style.transform = `translate(0px, 0px)`;
    }
  });

  function updateJoystick(x, y) {
    const dx = x - joystickCenter.x;
    const dy = y - joystickCenter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 45;
    const clampedDist = Math.min(dist, maxDist);
    const angle = Math.atan2(dx, dy);

    const nx = Math.sin(angle) * clampedDist;
    const ny = Math.cos(angle) * clampedDist;
    joystickStick.style.transform = `translate(${nx}px, ${ny}px)`;

    moveInput.set(nx / maxDist, -ny / maxDist);
  }

  // Camera rotation touch/mouse drag
  let camDragging = false;
  let lastMouseX = 0;

  cameraZone.addEventListener('pointerdown', e => {
    camDragging = true;
    lastMouseX = e.clientX;
  });

  window.addEventListener('pointermove', e => {
    if (camDragging) {
      const deltaX = e.clientX - lastMouseX;
      camAngle -= deltaX * 0.005;
      lastMouseX = e.clientX;
    }
  });

  window.addEventListener('pointerup', () => {
    camDragging = false;
  });

  // Action buttons
  document.getElementById('btn-grab').addEventListener('click', () => {
    console.log('Action: Greifen / Anbinden');
    const attached = window.NPCs.tryAttachRocket(window.Player.position, window.GAME_SIM.activeTool);
    if (!attached) {
      window.Fireworks.cycleTool();
    }
  });
  document.getElementById('btn-throw').addEventListener('click', () => {
    console.log('Action: In Hand anzünden & Werfen');
    if (window.Player && window.Player.position) {
      window.Fireworks.throwItem(window.Player.position, camAngle);
    }
  });
  document.getElementById('btn-place').addEventListener('click', () => {
    console.log('Action: Platzieren');
    if (window.Player && window.Player.position) {
      window.Fireworks.placeItem(window.Player.position, camAngle);
    }
  });

  // Main Render Loop
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();

    window.Player.update(moveInput, camAngle);
    window.World.update(dt);

    // Update Camera position following player
    if (window.Player.mesh) {
      const pPos = window.Player.position;
      const camDist = 12;
      const camHeight = 6;
      const targetCamX = pPos.x - Math.sin(camAngle) * camDist;
      const targetCamZ = pPos.z - Math.cos(camAngle) * camDist;

      window.World.camera.position.set(targetCamX, pPos.y + camHeight, targetCamZ);
      window.World.camera.lookAt(pPos.x, pPos.y + 1.5, pPos.z);
    }

    window.Story.update(dt);
    window.NPCs.update(dt);
    window.Fireworks.update(dt);

    window.World.render();
  }

  animate();
});
