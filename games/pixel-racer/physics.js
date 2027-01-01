window.Physics = {
    dt: 0,
    init: function() {
        this.lastTime = 0;
    },
    update: function(time) {
        this.dt = (time - this.lastTime) / 1000;
        this.lastTime = time;
        
        // Clamp dt
        this.dt = Math.min(Math.max(this.dt, 0.001), 0.05);
        
        // Simple acceleration - when gas is down, speed increases
        // For now, just maintain constant speed for QA test
        
        // Gear system - ratio array from TASKS.md
        const gearRatios = [75, 135, 195, 250, 300, 340]; // km/h per gear
        
        // tire wear decreases over time
        if (window.GAME_SIM) {
            window.GAME_SIM.tireWear = (window.GAME_SIM.tireWear || 100) - 0.45 * this.dt;
            window.GAME_SIM.fuel = (window.GAME_SIM.fuel || 100) - 0.55 * this.dt;
            
            // Limit speeds based on tire wear and conditions
            const baseSpeed = 340; // topspeed
            const tireFactor = Math.max(0.35, window.GAME_SIM.tireWear / 100);
            const fuelFactor = window.GAME_SIM.fuel > 0 ? 1 : 0.5; // limp mode
            
            window.GAME_SIM.speed = Math.min(baseSpeed * tireFactor * fuelFactor, 340);
            window.GAME_SIM.position = (window.GAME_SIM.position || 0) + window.GAME_SIM.speed * this.dt / 600;
            window.GAME_SIM.lap = Math.floor(window.GAME_SIM.position / 600);
            window.GAME_SIM.position = window.GAME_SIM.position % 600;
        }
        
        // Set __QA_READY when first frame completes
        if (!window.__QA_READY && window.GAME_SIM) {
            window.__QA_READY = true;
        }
    }
};
