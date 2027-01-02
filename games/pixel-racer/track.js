window.Track = {
    segmentLength: 200,
    roadWidth: 2000,
    cameraHeight: 1000,
    drawDistance: 160,
    numSegments: 600,
    biome: 'valley',
    timeOfDay: 'day',
    wetness: 0,
    onIce: false,
    windForce: 0,
    windTimer: 0,
    
    init: function(canvasWidth, canvasHeight) {
        this.segments = [];
        let lastY = 0;
        for (let n = 0; n < this.numSegments; n++) {
            let curve = 0;
            if (n > 100 && n < 200) curve = 2;
            else if (n > 300 && n < 450) curve = -3;
            
            let y = 0;
            if (n > 50 && n < 150) y = Math.sin((n-50)*0.1) * 1000;
            
            this.segments.push({
                index: n,
                p1: { world: { x: 0, y: lastY, z: n * this.segmentLength }, screen: { x: 0, y: 0, w: 0 } },
                p2: { world: { x: 0, y: y, z: (n + 1) * this.segmentLength }, screen: { x: 0, y: 0, w: 0 } },
                curve: curve,
                sprites: [],
                color: this.getSegmentColor(n)
            });
            lastY = y;
        }
    },

    getSegmentColor: function(n) {
        const biomeColors = {
            valley: { grass: ['#22c55e', '#16a34a'], road: ['#4b5563', '#374151'], curb: ['#ef4444', '#f8fafc'] },
            coast: { grass: ['#eab308', '#15803d'], road: ['#4b5563', '#374151'], curb: ['#3b82f6', '#f8fafc'] },
            ice: { grass: ['#f1f5f9', '#cbd5e1'], road: ['#94a3b8', '#64748b'], curb: ['#3b82f6', '#f8fafc'] },
            desert: { grass: ['#d97706', '#b45309'], road: ['#4b5563', '#374151'], curb: ['#ef4444', '#f8fafc'] }
        };
        const colors = biomeColors[this.biome] || biomeColors.valley;
        const side = Math.floor(n / 3) % 2;
        return {
            grass: colors.grass[side],
            road: colors.road[side],
            curb: colors.curb[side]
        };
    },

    project: function(p, cameraX, cameraY, cameraZ, cameraDepth, width, height) {
        p.screen.scale = cameraDepth / Math.max(1, (p.world.z - cameraZ));
        p.screen.x = Math.round((width / 2) + (p.screen.scale * (p.world.x - cameraX) * width / 2));
        p.screen.y = Math.round((height / 2) - (p.screen.scale * (p.world.y - cameraY) * height / 2));
        p.screen.w = Math.round(p.screen.scale * this.roadWidth * width / 2);
    },

    draw: function(ctx, playerZ, cameraX, cameraY, width, height) {
        const startSeg = Math.floor(playerZ / this.segmentLength);
        const cameraDepth = 1 / Math.tan((80 / 2) * Math.PI / 180);
        
        ctx.fillStyle = this.getSkyColor();
        ctx.fillRect(0, 0, width, height);

        // Fill lower half (from horizon to bottom) with grass green
        // Horizon is roughly where the road meets the sky
        const horizonY = Math.max(0, height * 2 / 5); // Approximately 2/5 from top
        const grassColor = '#22c55e';
        ctx.fillStyle = grassColor;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        let maxy = -1;
        let x = 0;
        let dx = 0;

        for (let n = 0; n < this.drawDistance; n++) {
            const segment = this.segments[(startSeg + n) % this.numSegments];
            const looped = (startSeg + n) >= this.numSegments;
            const cameraZ = playerZ - (looped ? this.numSegments * this.segmentLength : 0);

            this.project(segment.p1, cameraX - x, cameraY, cameraZ, cameraDepth, width, height);
            this.project(segment.p2, cameraX - x - dx, cameraY, cameraZ, cameraDepth, width, height);

            x += dx;
            dx += segment.curve;

            // Draw all segments through to the horizon (removed culling condition)
            this.drawSegment(ctx, width, segment.p1.screen, segment.p2.screen, segment.color);
            if (segment.p2.screen.y > maxy) maxy = segment.p2.screen.y;
        }
        // Fill any remaining gap below the last drawn segment to the horizon
        if (maxy > horizonY && maxy < height) {
            ctx.fillStyle = grassColor;
            ctx.fillRect(0, maxy, width, height - maxy);
        }
    },

    drawSegment: function(ctx, width, p1, p2, color) {
        const h1 = p1.y, h2 = p2.y, w1 = p1.w, w2 = p2.w, x1 = p1.x, x2 = p2.x;
        ctx.fillStyle = color.grass;
        ctx.fillRect(0, h2, width, h1 - h2);
        ctx.fillStyle = color.road;
        this.drawTrapezoid(ctx, x1 - w1, h1, x1 + w1, h1, x2 - w2, h2, x2 + w2, h2);
        const c1 = w1 * 0.1, c2 = w2 * 0.1;
        ctx.fillStyle = color.curb;
        this.drawTrapezoid(ctx, x1 - w1 - c1, h1, x1 - w1, h1, x2 - w2 - c2, h2, x2 - w2, h2);
        this.drawTrapezoid(ctx, x1 + w1, h1, x1 + w1 + c1, h1, x2 + w2, h2, x2 + w2 + c2, h2);
    },

    drawTrapezoid: function(ctx, x1, y1, x2, y2, x3, y3, x4, y4) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x4, y4);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
    },

    getSkyColor: function() {
        if (this.timeOfDay === 'night') return '#090d16';
        if (this.timeOfDay === 'dusk') return '#fb923c';
        return '#7dd3fc';
    },

    update: function() {
        this.windTimer++;
        if (this.windTimer % 480 === 0) {
            this.windForce = (Math.random() - 0.5) * 0.9;
        }
        if (window.GAME_SIM) {
            const lap = window.GAME_SIM.lap || 0;
            if (lap === 0) this.timeOfDay = 'day';
            else if (lap === 1) this.timeOfDay = 'dusk';
            else this.timeOfDay = 'night';
            window.GAME_SIM.wetness = this.wetness;
            window.GAME_SIM.onIce = this.onIce;
            window.GAME_SIM.biome = this.biome;
        }
    }
};
