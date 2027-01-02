window.Physics = {
    dt: 0,
    init: function() {
        this.lastTime = 0;
        if (!window.GAME_SIM) {
            window.GAME_SIM = {
                speed: 0,
                position: 0,
                lap: 0,
                gear: 1,
                rpm: 3500,
                tireTemp: 65,
                wetness: 0,
                onIce: false,
                slipstream: 0,
                tireWear: 100,
                fuel: 100,
                gearLimits: [75, 135, 195, 250, 300, 340]
            };
        }
    },
    update: function(rawDt) {
        this.dt = Math.min(Math.max(rawDt || 0.016, 0.001), 0.05);
        const g = window.GAME_SIM;

        // --- tire temperature heat-up ---
        const isWet = g.wetness >= 0.3;
        const isOnIce = g.onIce;
        let heatRate = 0;
        if (isWet && !isOnIce) heatRate = 4; // WETS heats +4°C/s
        else if (!isWet && !isOnIce) heatRate = 1;
        else heatRate = 2;
        g.tireTemp = Math.min(150, g.tireTemp + heatRate * this.dt);

        // --- grip factor ---
        let gripFactor = 1.0;
        if (isOnIce) gripFactor = g.tireTemp < 80 ? 0.28 : 0.35;
        else if (isWet) gripFactor = g.tireTemp < 80 ? 0.42 : 0.86;
        if (g.tireTemp > 115) gripFactor *= 0.7;

        // --- fuel & tire wear consumption ---
        const baseWearRate = 0.45;
        const lateralSlip = Math.abs(g.sideSlip || 0);
        const wearMult = lateralSlip > 0.25 ? 2.5 : 1.0;
        g.tireWear = Math.max(0, g.tireWear - baseWearRate * wearMult * this.dt);
        g.fuel = Math.max(0, g.fuel - 0.55 * this.dt);

        // --- topspeed adjustments ---
        let topspeed = 340;
        if (isWet && !isOnIce) topspeed = 325;
        if (isOnIce) topspeed = 300;
        if (g.slipstream > 0.8 && Math.abs(g.curve || 0) < 0.35) topspeed += 22;

        // --- acceleration ---
        const accel = 135 * 1.0 * gripFactor; // gearTorqueFactor default 1
        const drag = 28;
        const deltaV = accel * this.dt - (drag * g.speed * this.dt) / 1000;
        g.speed = Math.max(0, g.speed + deltaV);
        g.speed = Math.min(g.speed, topspeed);

        // --- gear shifting (automatic) ---
        const gl = g.gearLimits || [75, 135, 195, 250, 300, 340];
        if (g.gear < 6 && g.speed >= gl[g.gear]) g.gear = Math.min(6, g.gear + 1);
        if (g.gear > 1 && g.speed < gl[g.gear - 2] * 0.9) g.gear = Math.max(1, g.gear - 1);

        // --- centrifugal / drift ---
        const curve = Math.abs(g.curve || 0);
        const centrifugal = Math.pow(Math.min(g.speed, 340) / 340, 2) * curve * 1.85;
        if (centrifugal > gripFactor) {
            g.sideSlip = Math.min(1, (centrifugal - gripFactor) * 0.1 + (g.sideSlip || 0) * 0.9);
            g.speed *= 0.85;
        } else {
            g.sideSlip = (g.sideSlip || 0) * 0.9;
        }

        // --- position update ---
        const segProgress = (g.speed * this.dt) / 600;
        g.position = (g.position || 0) + segProgress;
        g.lap = Math.floor(g.position / 600);
        g.position = (g.position % 600 + 600) % 600;

        // --- off-road check ---
        if (Math.abs(g.playerX || 0) > 1.05) g.speed = Math.min(g.speed, 125);

        // --- QA ready ---
        if (window.GAME_SIM) {
            for (const key in window.GAME_SIM) {
                if (typeof window.GAME_SIM[key] === 'number' && !Number.isFinite(window.GAME_SIM[key])) {
                    window.GAME_SIM[key] = 0;
                }
            }
            if (!window.__QA_READY) window.__QA_READY = true;
        }
    }
};
