// Fireworks module - manages fireworks effects
window.Fireworks = {
    particles: [],
    
    explode: function(position) {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        
        for (let i = 0; i < 50; i++) {
            const particle = {
                position: new THREE.Vector3(
                    position.x, 
                    position.y, 
                    position.z
                ),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 20,
                    (Math.random() - 0.5) * 20,
                    (Math.random() - 0.5) * 20
                ),
                color: colors[Math.floor(Math.random() * colors.length)],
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