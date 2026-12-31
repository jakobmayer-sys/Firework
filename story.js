window.Story = {
  missions: [],
  shopItems: [],
  init() {},
  openModal() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'block';
  },
  closeModal() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'none';
  },
  claim() {},
  buy() {},
  banner(text) {},
  startPlaneTravel() {},
  update(delta) {}
};
