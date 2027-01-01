// World module - manages the game world
window.World = {
    init: function() {
        this.segments = [];
        this.generateRoad();
    },
    
    generateRoad: function() {
        const segmentLength = 200;
        const roadWidth = 2000;
        
        for (let i = 0; i < 600; i++) {
            const segment = {
                index: i,
                offset: Math.sin(i * 0.1) * 50,
                segments: []
            };
            
            for (let j = 0; j < 4; j++) {
                const lane = {
                    x: (j - 1.5) * (roadWidth / 4),
                    width: roadWidth / 4 - 20
                };
                segment.segments.push(lane);
            }
            this.segments.push(segment);
        }
    }
    
    update: function(dt) {
        // Update world state
    }
};