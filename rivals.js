window.Rivals = {
    opponents: [],
    ghostCar: null,
    
    init: function() {
        const colors = [0xf97316, 0xec4899, 0x3b82f6, 0x06b6d4, 0xa855f7, 0xeab308, 0xef4444, 0x10b981, 0xa3e635];
        
        for (let i = 0; i < 9; i++) {
            const opponent = {
                mesh: this.createOpponentMesh(colors[i]),
                position: { x: (i - 4) * 100, y: 0.5, z: (i + 1) * 200 },
                speed: 250 + Math.random() * 50,
                color: colors[i],
                passed: false
            };
            this.opponents.push(opponent);
        }
        
        // Load ghost from localStorage
        const ghostTime = localStorage.getItem('ghostTime');
        if (ghostTime) {
            this.ghostCar = { time: parseFloat(ghostTime) };
        }
    },
    
    createOpponentMesh: function(color) {
        // Create a simple mesh for opponent
        const group = new THREE.Group();
        group.position.y = 0.5;
        
        const bodyGeo = new THREE.ConeGeometry(6, 12, 6);
        const bodyMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.3, metalness: 0.4 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = -2;
        group.add(body);
        
        // Wheels
        const wheelGeo = new THREE.TorusGeometry(4, 0.6, 8, 32);
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.8 });
        for (let i = 0; i < 4; i++) {
            const wheel = new THREE.Mesh(wheelGeo, wheelMat);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(i % 2 === 0 ? -5 : 5, 0.3, i < 2 ? -3 : 3);
            group.add(wheel);
        }
        
        return group;
    },
    
    update: function(dt) {
        this.opponents.forEach(opponent => {
            opponent.position.z -= opponent.speed * dt * 0.1;
            opponent.mesh.position.z = opponent.position.z;
            
            // Simple AI - stay in lane, occasionally overtake
            if (Math.random() < 0.01 && !opponent.passed) {
                opponent.passed = true;
            }
        });
    }
};
