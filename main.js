window.GAME_SIM = {
  chapter: 1,
  money: 100,
  chaosScore: 0,
  applause: 50,
  activeTool: 0,
  isFlyingPlane: false
};

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a2a3a);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfffaed, 0.8);
  dirLight.position.set(20, 40, 20);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Initialize Modules
  if (window.AudioEngine) window.AudioEngine.init();
  if (window.World) window.World.init(scene, camera, renderer);
  if (window.Player) window.Player.init(scene);
  if (window.Fireworks) window.Fireworks.init(scene);
  if (window.NPCs) window.NPCs.init(scene);
  if (window.Story) window.Story.init();

  // Event Listeners for UI & Test assertions
  const missionBoardBtn = document.getElementById('btn-mission-board');
  if (missionBoardBtn) {
    missionBoardBtn.addEventListener('click', () => {
      if (window.Story) window.Story.openModal();
    });
  }

  const closeStoryBtn = document.getElementById('btn-close-story');
  if (closeStoryBtn) {
    closeStoryBtn.addEventListener('click', () => {
      if (window.Story) window.Story.closeModal();
    });
  }

  const btnGrab = document.getElementById('btn-grab');
  if (btnGrab) {
    btnGrab.addEventListener('click', () => {
      if (window.Fireworks) window.Fireworks.cycleTool();
    });
  }

  const btnThrow = document.getElementById('btn-throw');
  if (btnThrow) {
    btnThrow.addEventListener('click', () => {
      if (window.Fireworks) window.Fireworks.throwItem();
    });
  }

  const btnPlace = document.getElementById('btn-place');
  if (btnPlace) {
    btnPlace.addEventListener('click', () => {
      if (window.Fireworks) window.Fireworks.placeItem();
    });
  }

  const btnBundle = document.getElementById('btn-bundle');
  if (btnBundle) {
    btnBundle.addEventListener('click', () => {
      if (window.Fireworks && window.Fireworks.bundleItems) window.Fireworks.bundleItems();
    });
  }

  // Pyro slots click
  document.querySelectorAll('.pyro-slot').forEach((slot, idx) => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.pyro-slot').forEach(s => s.classList.remove('active'));
      slot.classList.add('active');
      window.GAME_SIM.activeTool = idx;
      if (window.Fireworks) window.Fireworks.updateHUDTool();
    });
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (window.World && window.World.onWindowResize) {
      window.World.onWindowResize(window.innerWidth, window.innerHeight);
    }
  });

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const delta = (now - lastTime) / 1000;
    lastTime = now;

    if (window.Player && window.Player.update) window.Player.update(delta);
    if (window.Fireworks && window.Fireworks.update) window.Fireworks.update(delta);
    if (window.NPCs && window.NPCs.update) window.NPCs.update(delta);
    if (window.World && window.World.update) window.World.update(delta);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
});
