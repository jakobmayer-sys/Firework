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
        this.steerState = 'center';
        this.wheelFrame = 0;
        this.gas = 0;
        this.brake = 0;
        this.isBraking = false;
        this.hasFlame = false;
        this.drsOpen = false;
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

// Track start state
window.__START_OVERLAY_SHOWN = false;
window.__GAME_STARTED = false;

// Key handling for start
window.addEventListener('keydown', function(e) {
    if (!window.__GAME_STARTED) {
        window.__GAME_STARTED = true;
    }
});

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
    
    // Draw player car (64x40) centered at bottom of road (75% width from track.js)
    try {
        const carSprite = window.PixelSprites.getCarSprite(
            window.GAME_SIM.biome || "lime",
            window.Player.steerState || "center",
            window.Player.wheelFrame || 0,
            window.Player.isBraking || false,
            window.Player.hasFlame || false,
            window.Player.drsOpen || false
        );
        if (carSprite && carSprite.data) {
            // Car positioned on road: centered horizontally, at bottom of track (road extends to 75% width)
            // Road is 75% of canvas width, centered. Road edges at 12.5% and 87.5%.
            // Car center = canvas center. Car bottom = canvas bottom - small margin for shadow.
            const carX = canvas.width / 2 - 32; // 64px wide, centered
            const carY = canvas.height - 48; // 40px tall + 8px for shadow
            ctx.putImageData(carSprite, carX, carY);
            
            // Draw shadow under car (ellipse)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(canvas.width / 2, canvas.height - 8, 28, 6, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    } catch (e) {
        // Drawing error, continue
    }
    
    // Draw rivals
    try {
        if (window.Rivals && window.Rivals.cars) {
            for (const rival of window.Rivals.cars) {
                const rivalSprite = window.PixelSprites.getCarSprite(
                    rival.paletteName || "orange",
                    rival.steerState || "center",
                    rival.wheelFrame || 0,
                    rival.isBraking || false,
                    rival.hasFlame || false,
                    rival.drsOpen || false
                );
                if (rivalSprite && rivalSprite.data) {
                    ctx.putImageData(rivalSprite, rival.x - 32, rival.y - 40);
                }
            }
        }
    } catch (e) {
        // Drawing error, continue
    }
    
    // Draw HUD
    try {
        ctx.font = '18px monospace';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(`P${window.GAME_SIM.lap || 0}/10`, 10, 24);
        ctx.textAlign = 'right';
        ctx.fillText(`${(window.GAME_SIM.speed || 0).toFixed(0)} km/h`, canvas.width - 10, 24);
    } catch (e) {
        // Drawing error, continue
    }
    
    // Indicate that the system is ready after first frame
    if (!window.__QA_READY) {
        window.__QA_READY = true;
    }
    
    // Task 4: Draw start overlay on first frame
    if (!window.__START_OVERLAY_SHOWN) {
        window.__START_OVERLAY_SHOWN = true;
        // Dark semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Title
        ctx.font = 'bold 24px monospace';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText('RETRO FORMULA PIXEL RACER', canvas.width / 2, canvas.height / 2 - 40);
        // Instructions
        ctx.font = '18px monospace';
        ctx.fillText('Pfeiltasten / WASD: Lenken', canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('Leertaste: Gas / Bremse', canvas.width / 2, canvas.height / 2 + 35);
        ctx.fillText('Drücke eine Taste zum Starten', canvas.width / 2, canvas.height / 2 + 60);
    }
    
    requestAnimationFrame(gameLoop);
}

// Start the first frame
requestAnimationFrame(gameLoop);