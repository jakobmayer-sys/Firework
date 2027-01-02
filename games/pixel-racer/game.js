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
    if (lastTime === 0) lastTime = time;
    const dt = (time - lastTime) / 1000;
    lastTime = time;
    
    // Only call physics if we have a valid delta time
    if (Number.isFinite(dt)) {
        Physics.update(dt);
    }
    
    // Render track
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas && canvas.getContext('2d');
    if (ctx) {
        try {
            // Initialize track if not already done
            if (!window.Track.initialized) {
                Track.init(canvas.width, canvas.height);
                window.Track.initialized = true;
            }
            Track.draw(ctx, window.Player.z || 0, window.Player.x || 0, window.Player.y || 0, canvas.width, canvas.height);
        } catch (e) {
            // Rendering error, continue
        }
    }
    
    // Indicate that the system is ready after first frame
    if (!window.__QA_READY) {
        window.__QA_READY = true;
    }
    
    requestAnimationFrame(gameLoop);
}

// Start the first frame
requestAnimationFrame(gameLoop);