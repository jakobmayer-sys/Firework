window.GAME_SIM = {
    chapter: 1,
    money: 15000,
    chaosScore: 0,
    activeTool: null,
    isFlyingPlane: false,
    speed: 0,
    lap: 0,
    position: 0,
    tireWear: 100,
    fuel: 100,
    gear: 1,
    gripFactor: 1.0,
    biome: 'valley'
};

window.Player = {
    init: function() {
        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.steer = 0;
        this.gas = 0;
        this.brake = 0;
    }
};

window.Rivals = {
    init: function() {
        this.cars = [];
    }
};

// Initialize systems
window.AudioEngine.init();
window.Player.init();
window.Rivals.init();

// Start game loop
let lastTime = 0;
function gameLoop(time) {
    lastTime = time;
    Physics.update(time);
    requestAnimationFrame(gameLoop);
}

// Start the first frame
requestAnimationFrame(gameLoop);