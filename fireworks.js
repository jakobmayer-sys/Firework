window.Fireworks = {
  projectiles: [],
  explosions: [],
  tools: ['China-Böller', 'Standard-Rakete', '3er-Cluster', 'Gold-Vulkan', 'Mega-Abriss-Fass', 'Raketen-Gurt'],
  toolNames: ['China-Böller', 'Standard-Rakete', '3er-Cluster', 'Gold-Vulkan', 'Mega-Abriss-Fass', 'Raketen-Gurt'],
  init(scene) {},
  cycleTool() {
    if (window.GAME_SIM) {
      window.GAME_SIM.activeTool = (window.GAME_SIM.activeTool + 1) % this.tools.length;
      this.updateHUDTool();
    }
  },
  updateHUDTool() {
    const label = document.getElementById('tool-label');
    if (label && window.GAME_SIM) {
      label.textContent = 'Werkzeug: ' + this.toolNames[window.GAME_SIM.activeTool];
    }
  },
  throwItem() {},
  placeItem() {},
  explode(pos, type) {},
  update(delta) {}
};
