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
        this.segmentLength = canvasWidth / 2.4;
        this.roadWidth = canvasWidth * 4;
        this.drawDistance = Math.min(160, Math.floor(canvasWidth / this.segmentLength));
        
        // Generate segments
        this.segments = [];
        for (let i = 0; i < this.numSegments; i++) {
            this.segments.push({
                index: i,
                offset: Math.sin(i * 0.1) * 50,
                texture: this.getBiomeTexture()
            });
        }
    },
    
    getBiomeTexture: function() {
        const biomes = {
            valley: { top: '#22c55e', bottom: '#16a34a' },
            coast: { top: '#eab308', bottom: '#15803d' },
            ice: { top: '#f1f5f9', bottom: '#cbd5e1' },
            desert: { top: '#d97706', bottom: '#b45309' }
        };
        return (biomes[this.biome] || biomes.valley).top;
    },
    
    update: function() {
        this.windTimer++;
        if (this.windTimer % 8 === 0) {
            this.windForce = (Math.random() - 0.5) * 0.9;
        }
        
        // Weather transitions from round 1 to 3
        if (window.GAME_SIM && window.GAME_SIM.lap) {
            const round = Math.min(3, window.GAME_SIM.lap);
            // Day -> Dusk -> Night transition
            if (round === 1) this.timeOfDay = 'day';
            if (round === 2) this.timeOfDay = 'dusk';
            if (round >= 3) this.timeOfDay = 'night';
            
            // Rain can start randomly
            if (Math.random() < 0.01 * round) {
                this.wetness = Math.min(1, this.wetness + 0.1);
            } else if (this.wetness > 0 && Math.random() < 0.005) {
                this.wetness = Math.max(0, this.wetness - 0.05);
            }
            
            // Ice condition
            if (Math.random() < 0.001 * round) {
                this.onIce = true;
            }
        }
        
        // Sync with GAME_SIM for physics
        if (window.GAME_SIM) {
            window.GAME_SIM.wetness = this.wetness;
            window.GAME_SIM.onIce = this.onIce;
        }
    }
};
