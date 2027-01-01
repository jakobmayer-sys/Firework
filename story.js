window.Story = {
  missions: [
    { id: 1, title: 'Kapitel 1: Hafen-Ouvertüre', desc: 'Zünde 3 Raketen auf leuchtenden Hafen-Bühnen-Kreisen', target: 3, current: 0, rewardMoney: 50, rewardChaos: 10, completed: false },
    { id: 2, title: 'Kapitel 2: Kritiker-Tanz', desc: 'Scheuche meckernden Kritiker-NPC per Böller ins Wasser', target: 1, current: 0, rewardMoney: 75, rewardChaos: 20, completed: false },
    { id: 3, title: 'Kapitel 3: Leuchtturm-Express', desc: 'Trage VIP-Feuerwerkskiste in 45s zum Leuchtturm & zünde sie', target: 1, current: 0, rewardMoney: 100, rewardChaos: 30, completed: false },
    { id: 4, title: 'Kapitel 4: Höhenrausch', desc: 'Schieße Passant mit 3er-Cluster über 40m hoch', target: 1, current: 0, rewardMoney: 120, rewardChaos: 40, completed: false },
    { id: 5, title: 'Kapitel 5: Lagerhaus-Abriss', desc: 'Sprenge Lagerhaus mit Mega-Fass', target: 1, current: 0, rewardMoney: 150, rewardChaos: 60, completed: false },
    { id: 6, title: 'Kapitel 6: Mitternachts-Finale', desc: 'Großes Finale aus Vulkan & Cluster-Raketen zünden', target: 1, current: 0, rewardMoney: 200, rewardChaos: 100, completed: false }
  ],
  shopItems: [
    { id: 'backpack', name: 'Raketen-Rucksack Upgrade', cost: 100, owned: false },
    { id: 'boots', name: 'Turbo-Laufschuhe', cost: 150, owned: false },
    { id: 'remote', name: 'Fernzünder', cost: 200, owned: false }
  ],
  init() {
    this.renderModalContent();
    const travelBtn = document.getElementById('btn-travel-plane');
    if (travelBtn) {
      travelBtn.addEventListener('click', () => {
        this.startPlaneTravel();
      });
    }
  },
  openModal() {
    this.renderModalContent();
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'block';
  },
  closeModal() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'none';
  },
  renderModalContent() {
    const mList = document.getElementById('mission-list');
    if (mList) {
      mList.innerHTML = '<h3>Missions-Kampagne</h3>' + this.missions.map(m => `
        <div class="mission-item" style="margin:10px 0; padding:10px; background:#fff; border-radius:8px; border:1px solid #dcdcdc;">
          <strong>${m.title}</strong><br><small>${m.desc}</small><br>
          Fortschritt: ${m.current} / ${m.target} | Belohnung: ${m.rewardMoney}$ (${m.rewardChaos} Chaos)<br>
          <button onclick="window.Story.claim(${m.id})" ${m.completed || m.current < m.target ? 'disabled' : ''} style="margin-top:5px; padding:5px 10px; background:${m.completed ? '#888' : '#28a745'}; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            ${m.completed ? 'Abgeholt' : 'Belohnung abholen'}
          </button>
        </div>
      `).join('');
    }
    const sList = document.getElementById('shop-list');
    if (sList) {
      sList.innerHTML = '<h3>Pyro-Shop & Upgrades</h3>' + this.shopItems.map(s => `
        <div class="shop-item" style="margin:10px 0; padding:10px; background:#fff; border-radius:8px; border:1px solid #dcdcdc;">
          <strong>${s.name}</strong> - Kosten: ${s.cost}$<br>
          <button onclick="window.Story.buy('${s.id}')" ${s.owned || (window.GAME_SIM && window.GAME_SIM.money < s.cost) ? 'disabled' : ''} style="margin-top:5px; padding:5px 10px; background:${s.owned ? '#888' : '#007bff'}; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            ${s.owned ? 'Gekauft' : 'Kaufen'}
          </button>
        </div>
      `).join('');
    }
  },
  claim(missionId) {
    const m = this.missions.find(item => item.id === missionId);
    if (m && !m.completed && m.current >= m.target) {
      m.completed = true;
      if (window.GAME_SIM) {
        window.GAME_SIM.money += m.rewardMoney;
        window.GAME_SIM.chaosScore += m.rewardChaos;
      }
      this.banner(`Mission "${m.title}" abgeschlossen! +${m.rewardMoney}$`);
      this.renderModalContent();
    }
  },
  buy(itemId) {
    const s = this.shopItems.find(item => item.id === itemId);
    if (s && !s.owned && window.GAME_SIM && window.GAME_SIM.money >= s.cost) {
      window.GAME_SIM.money -= s.cost;
      s.owned = true;
      if (itemId === 'boots' && window.Player) window.Player.speed = 9;
      this.banner(`Upgrade "${s.name}" gekauft!`);
      this.renderModalContent();
    }
  },
  banner(text) {
    const b = document.getElementById('completion-banner');
    if (!b) return;
    b.textContent = text; b.style.display = 'block';
    setTimeout(() => { b.style.display = 'none'; }, 3000);
  },
  startPlaneTravel() {
    if (window.GAME_SIM) {
      window.GAME_SIM.isFlyingPlane = true;
      window.GAME_SIM.chapter = (window.GAME_SIM.chapter % 6) + 1;
      this.banner(`Flugzeug-Reise zu Kapitel ${window.GAME_SIM.chapter} gestartet!`);
      if (window.AudioEngine && window.AudioEngine.playPlane) window.AudioEngine.playPlane();
      setTimeout(() => {
        window.GAME_SIM.isFlyingPlane = false;
        if (window.World && window.World.loadChapter) window.World.loadChapter(window.GAME_SIM.chapter);
        this.closeModal();
      }, 2000);
    }
  },
  update(delta) {}
};
