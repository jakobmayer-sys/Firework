window.Story = {
  missions: {
    1: [
      { id: 'm1_main', title: 'Strand-Hauptmission: Strandhütte sprengen', reward: 150, completed: false },
      { id: 'm1_side1', title: 'Nebenmission 1: 3 Böller zünden', reward: 75, completed: false },
      { id: 'm1_side2', title: 'Nebenmission 2: Passanten erschrecken', reward: 100, completed: false }
    ],
    2: [
      { id: 'm2_main', title: 'Markt-Hauptmission: Markthalle zerstören', reward: 250, completed: false },
      { id: 'm2_side1', title: 'Nebenmission 1: Raketen-Salve', reward: 120, completed: false },
      { id: 'm2_side2', title: 'Nebenmission 2: Marktstand räumen', reward: 150, completed: false }
    ],
    3: [
      { id: 'm3_main', title: 'Siedlungs-Hauptmission: Industrie-Ruine plätten', reward: 400, completed: false },
      { id: 'm3_side1', title: 'Nebenmission 1: Cluster-Einsatz', reward: 200, completed: false },
      { id: 'm3_side2', title: 'Nebenmission 2: Seil-Aktion', reward: 180, completed: false }
    ],
    4: [
      { id: 'm4_main', title: 'Festungs-Hauptmission: Burgtor sprengen', reward: 600, completed: false },
      { id: 'm4_side1', title: 'Nebenmission 1: Mega-Pyrotechnik', reward: 300, completed: false },
      { id: 'm4_side2', title: 'Nebenmission 2: Chaos-König', reward: 350, completed: false }
    ]
  },
  shopItems: [
    { id: 'c2', name: '2er Cluster', cost: 150, purchased: false },
    { id: 'c3', name: '3er Cluster', cost: 250, purchased: false },
    { id: 'c5', name: '5er Cluster', cost: 400, purchased: false },
    { id: 'boost', name: 'Turbo Boost', cost: 200, purchased: false },
    { id: 'backpack', name: 'Rucksack-Raketen', cost: 300, purchased: false }
  ],
  init() {
    if (document.getElementById('story-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'story-modal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:350px;background:rgba(26,10,42,0.95);border:3px solid #ff5500;border-radius:12px;padding:15px;z-index:1000;color:#fff;display:none;';
    modal.innerHTML = `
      <h3 style="color:#ffaa00;margin-bottom:8px;text-align:center;">Missionen & Shop</h3>
      <div id="mission-list" style="margin-bottom:10px;"></div>
      <div id="shop-list" style="margin-bottom:10px;"></div>
      <div style="display:flex;justify-content:space-between;">
        <button id="btn-close-story" style="background:#cc2222;color:#fff;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">Schließen</button>
        <button id="btn-travel-plane" style="background:#ff5500;color:#fff;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">Flugzeug ✈️</button>
      </div>
    `;
    document.body.appendChild(modal);

    const banner = document.createElement('div');
    banner.id = 'completion-banner';
    banner.style.cssText = 'position:fixed;top:20%;left:50%;transform:translate(-50%,-50%);background:#ff5500;color:#fff;padding:10px 20px;border-radius:10px;font-weight:bold;z-index:1001;display:none;text-align:center;border:2px solid #fff;';
    document.body.appendChild(banner);

    const boardBtn = document.createElement('button');
    boardBtn.id = 'btn-mission-board';
    boardBtn.innerText = '📋 Missionen';
    boardBtn.style.cssText = 'position:absolute;top:15px;right:15px;z-index:10;background:#ff5500;color:#fff;border:2px solid #fff;padding:8px 12px;border-radius:8px;font-weight:bold;cursor:pointer;pointer-events:auto;';
    document.getElementById('hud').appendChild(boardBtn);

    boardBtn.addEventListener('click', () => this.openModal());
    document.getElementById('btn-close-story').addEventListener('click', () => this.closeModal());
    document.getElementById('btn-travel-plane').addEventListener('click', () => {
      this.closeModal();
      this.startPlaneTravel();
    });
    this.updateUIContent();
  },
  openModal() {
    this.updateUIContent();
    document.getElementById('story-modal').style.display = 'block';
  },
  closeModal() {
    document.getElementById('story-modal').style.display = 'none';
  },
  updateUIContent() {
    const chap = window.GAME_SIM.chapter;
    const mList = document.getElementById('mission-list');
    if (mList) {
      mList.innerHTML = '<strong>Mission:</strong>';
      (this.missions[chap] || []).forEach(m => {
        mList.innerHTML += `<div style="background:rgba(255,255,255,0.1);padding:4px;margin-top:4px;display:flex;justify-content:space-between;"><span>${m.title} (+$${m.reward})</span>` + (m.completed ? '<span>✓</span>' : `<button onclick="window.Story.claim('${m.id}')" style="background:#00aa00;color:#fff;border:none;padding:2px 6px;">OK</button>`) + `</div>`;
      });
    }
    const sList = document.getElementById('shop-list');
    if (sList) {
      sList.innerHTML = '<strong>Shop:</strong>';
      this.shopItems.forEach(s => {
        sList.innerHTML += `<div style="background:rgba(255,255,255,0.1);padding:4px;margin-top:4px;display:flex;justify-content:space-between;"><span>${s.name} ($${s.cost})</span>` + (s.purchased ? '<span>Gekauft</span>' : `<button onclick="window.Story.buy('${s.id}')" style="background:#ffaa00;color:#fff;border:none;padding:2px 6px;">Kaufen</button>`) + `</div>`;
      });
    }
  },
  claim(id) {
    const list = this.missions[window.GAME_SIM.chapter] || [];
    const m = list.find(x => x.id === id);
    if (!m || m.completed) return;
    m.completed = true;
    window.GAME_SIM.money += m.reward;
    document.getElementById('money-label').innerText = `Geld: $${window.GAME_SIM.money}`;
    this.banner(`+$${m.reward} erhalten!`);
    this.updateUIContent();
  },
  buy(id) {
    const s = this.shopItems.find(x => x.id === id);
    if (!s || s.purchased) return;
    if (window.GAME_SIM.money >= s.cost) {
      window.GAME_SIM.money -= s.cost;
      s.purchased = true;
      document.getElementById('money-label').innerText = `Geld: $${window.GAME_SIM.money}`;
      this.banner(`Gekauft: ${s.name}`);
      this.updateUIContent();
    } else {
      this.banner('Zu wenig Geld!');
    }
  },
  banner(text) {
    const b = document.getElementById('completion-banner');
    if (!b) return;
    b.innerText = text;
    b.style.display = 'block';
    setTimeout(() => { b.style.display = 'none'; }, 2000);
  },
  startPlaneTravel() {
    window.GAME_SIM.isFlyingPlane = true;
    if (window.AudioEngine) window.AudioEngine.playPlane();
    this.banner('Propellerflugzeug startet... Charakter läuft zum Flugzeug!');

    if (window.World && window.World.scene) {
      const planeGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, flatShading: true });
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 7), bodyMat);
      planeGroup.add(body);

      const wingMat = new THREE.MeshStandardMaterial({ color: 0xcc2222, flatShading: true });
      const wings = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 2.2), wingMat);
      wings.position.set(0, 0.3, 0);
      planeGroup.add(wings);

      const propMat = new THREE.MeshStandardMaterial({ color: 0x111111, flatShading: true });
      const prop = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, 0.2), propMat);
      prop.position.set(0, 0.3, -3.6);
      planeGroup.add(prop);

      planeGroup.position.set(0, 2, 10);
      window.World.scene.add(planeGroup);

      let pTimer = 0;
      const animInterval = setInterval(() => {
        pTimer += 0.05;
        planeGroup.position.z -= 3;
        planeGroup.position.y += 0.8;
        prop.rotation.z += 1.5;
        if (pTimer > 2.0) {
          clearInterval(animInterval);
          window.World.scene.remove(planeGroup);
        }
      }, 50);
    }

    setTimeout(() => {
      window.GAME_SIM.chapter = (window.GAME_SIM.chapter % 4) + 1;
      window.GAME_SIM.isFlyingPlane = false;
      const names = { 1: 'Strand-Pier', 2: 'Marktplatz', 3: 'Abriss-Siedlung', 4: 'Berg-Festung' };
      document.getElementById('chapter-label').innerText = `Kapitel: ${window.GAME_SIM.chapter} (${names[window.GAME_SIM.chapter]})`;
      if (window.World && window.World.loadChapter) {
        window.World.loadChapter(window.GAME_SIM.chapter);
      }
      this.banner(`Willkommen in Kapitel ${window.GAME_SIM.chapter}: ${names[window.GAME_SIM.chapter]}!`);
    }, 2000);
  },
  update(dt) {}
};
