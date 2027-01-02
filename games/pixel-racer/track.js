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

    project: function(p, cameraX, cameraZ, cameraDepth, width, height) {
        const dz = p.world.z - cameraZ;
        p.screen.scale = cameraDepth / Math.max(0.001, dz);
        p.screen.x = Math.round((width / 2) + (p.screen.scale * (p.world.x - cameraX) * width / 2));
        p.screen.y = Math.round((height / 2) - (p.screen.scale * (p.world.y - this.cameraHeight) * height / 2));
        p.screen.w = Math.round(p.screen.scale * this.roadWidth * width / 2);
    },

    draw: function(ctx, playerZ, cameraX, width, height) {
        const startSeg = Math.floor(playerZ / this.segmentLength);
        const cameraDepth = 1 / Math.tan((80 / 2) * Math.PI / 180);
        const cameraZ = playerZ;
        
        ctx.fillStyle = this.getSkyColor();
        ctx.fillRect(0, 0, width, height);

        const grassColor = '#22c55e';
        ctx.fillStyle = grassColor;
        ctx.fillRect(0, height / 2, width, height / 2);

        let maxy = height;
        let x = 0;
        let dx = 0;

        for (let n = this.drawDistance - 1; n >= 0; n--) {
            const segment = this.segments[(startSeg + n) % this.numSegments];
            const looped = (startSeg + n) >= this.numSegments;
            const segCameraZ = cameraZ - (looped ? this.numSegments * this.segmentLength : 0);

            this.project(segment.p1, cameraX - x, segCameraZ, cameraDepth, width, height);
            this.project(segment.p2, cameraX - x - dx, segCameraZ, cameraDepth, width, height);

            x += dx;
            dx += segment.curve;

            if (segment.p2.screen.y < height && segment.p1.screen.y > 0) {
                this.drawSegment(ctx, width, segment.p1.screen, segment.p2.screen, segment.color);
                if (segment.p2.screen.y < maxy) maxy = segment.p2.screen.y;
            }
        }
        
        this.drawCenterLine(ctx, startSeg, cameraX, cameraZ, cameraDepth, width, height);
    },

    drawSegment: function(ctx, width, p1, p2, color) {
        // Draw grass (bottom part of segment)
        ctx.fillStyle = color.grass;
        ctx.beginPath();
        ctx.moveTo(0, p1.y);
        ctx.lineTo(width, p1.y);
        ctx.lineTo(width, p2.y);
        ctx.lineTo(0, p2.y);
        ctx.fill();

        // Draw road
        const roadLeft1 = p1.x - p1.w;
        const roadRight1 = p1.x + p1.w;
        const roadLeft2 = p2.x - p2.w;
        const roadRight2 = p2.x + p2.w;

        ctx.fillStyle = color.road;
        ctx.beginPath();
        ctx.moveTo(roadLeft1, p1.y);
        ctx.lineTo(roadRight1, p1.y);
        ctx.lineTo(roadRight2, p2.y);
        ctx.lineTo(roadLeft2, p2.y);
        ctx.fill();

        // Draw curbs (white/red stripes on edges)
        const curbWidth = Math.max(2, p2.w * 0.05);
        
        // Left curb
        ctx.fillStyle = color.curb;
        ctx.beginPath();
        ctx.moveTo(roadLeft1 - curbWidth, p1.y);
        ctx.lineTo(roadLeft1, p1.y);
        ctx.lineTo(roadLeft2, p2.y);
        ctx.lineTo(roadLeft2 - curbWidth, p2.y);
        ctx.fill();

        // Right curb
        ctx.beginPath();
        ctx.moveTo(roadRight1, p1.y);
        ctx.lineTo(roadRight1 + curbWidth, p1.y);
        ctx.lineTo(roadRight2 + curbWidth, p2.y);
        ctx.lineTo(roadRight2, p2.y);
        ctx.fill();
    },

    drawCenterLine: function(ctx, startSeg, cameraX, cameraZ, cameraDepth, width, height) {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.setLineDash([20, 20]);

        for (let n = this.drawDistance - 1; n >= 0; n--) {
            const segment = this.segments[(startSeg + n) % this.numSegments];
            const looped = (startSeg + n) >= this.numSegments;
            const segCameraZ = cameraZ - (looped ? this.numSegments * this.segmentLength : 0);

            const p1 = segment.p1;
            const p2 = segment.p2;

            if (p2.screen.y < height && p1.screen.y > 0) {
                ctx.beginPath();
                ctx.moveTo(p1.screen.x, p1.screen.y);
                ctx.lineTo(p2.screen.x, p2.screen.y);
                ctx.stroke();
            }
        }
        ctx.setLineDash([]);
    },

    getSkyColor: function() {
        const skyColors = {
            day: '#60a5fa',
            dusk: '#f97316',
            night: '#0f172a',
            dawn: '#fda4af'
        };
        return skyColors[this.timeOfDay] || skyColors.day;
    }
};
