window.GAME_SIM = {
    chapter: 1,
    money: 0,
    chaosScore: 0,
    activeTool: null,
    isFlyingPlane: false,
    speed: 0,
    lap: 0,
    position: 0,
    tireWear: 100,
    fuel: 100,
    rpm: 3500,
    gear: 1,
    gripFactor: 1.0,
    biome: 'valley',
    
    setReady: function() {
        window.__QA_READY = true;
    }
};

window.Player = {
    mesh: null,
    position: { x: 0, y: 0, z: 0 },
    rotation: 0,
    speed: 0,
    
    init: function() {
        // Create player car mesh with Three.js
        const bodyGeo = new THREE.ConeGeometry(6, 12, 6);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.4 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = -2;
        
        const wheelGeo = new THREE.TorusGeometry(4, 0.6, 8, 32);
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.8 });
        
        this.mesh = new THREE.Group();
        this.mesh.add(body);
        
        for (let i = 0; i < 4; i++) {
            const wheel = new THREE.Mesh(wheelGeo, wheelMat);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(i % 2 === 0 ? -5 : 5, 0.3, i < 2 ? -3 : 3);
            this.mesh.add(wheel);
        }
        
        // Anchor at ground level (y = 0)
        this.mesh.position.y = 0.5;
    }
};

window.Fireworks = {
    particles: [],
    
    explode: function(position) {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        
        for (let i = 0; i < 30; i++) {
            const particle = {
                position: new THREE.Vector3(position.x, position.y, position.z),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10
                ),
                life: 1,
                ttl: 1 + Math.random() * 2
            };
            this.particles.push(particle);
        }
    },
    
    update: function(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.position.addScaledVector(p.velocity, dt);
            p.life -= dt / p.ttl;
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
};

window.Story = {
    chapters: [
        { id: 1, title: 'Beginning', text: 'Welcome to the race.', completed: false },
        { id: 2, title: 'Challenge', text: 'Face the upcoming challenges.', completed: false },
        { id: 3, title: 'Finale', text: 'Cross the finish line and win.', completed: false }
    ],
    
    currentChapter: 1,
    
    startChapter: function(chapterId) {
        const chapter = this.chapters.find(c => c.id === chapterId);
        if (chapter) {
            this.currentChapter = chapter;
            return chapter;
        }
        return null;
    }
};

// Main game loop
function gameLoop(time) {
    const dt = Physics.dt || 0.016;
    
    // Update game systems
    Physics.update(time);
    Track.update();
    Rivals.update(dt);
    Fireworks.update(dt);
    
    // Set QA ready after first frame
    if (!window.__QA_READY) {
        window.GAME_SIM.setReady();
    }
    
    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Start the game loop when document loads
document.addEventListener('DOMContentLoaded', function() {
    window.Player.init();
    requestAnimationFrame(gameLoop);
});
