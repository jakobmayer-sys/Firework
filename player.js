// Player module - manages the player car
window.Player = {
    init: function() {
        this.position = { x: 0, y: 0, z: 0 };
        this.rotation = 0;
        this.speed = 0;
        this.gear = 1;
        this.engineSoundPlaying = false;
        
        // Create car mesh
        this.mesh = this.createCarMesh();
    },
    
    createCarMesh: function() {
        const group = new THREE.Group();
        group.position.y = 0.5; // Anchor at ground level
        
        // Car body
        const bodyGeometry = new THREE.ConeGeometry(8, 16, 8);
        const bodyMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x3b82f6, 
            roughness: 0.3,
            metalness: 0.4 
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.x = Math.PI / 2;
        body.position.z = -2;
        group.add(body);
        
        // Wheels
        const wheelGeometry = new THREE.TorusGeometry(5, 0.8, 8, 32);
        const wheelMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x1e293b, 
            roughness: 0.9,
            metalness: 0.8 
        });
        
        for (let i = 0; i < 4; i++) {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(
                i % 2 === 0 ? -6 : 6,
                0.4,
                i < 2 ? -4 : 4
            );
            group.add(wheel);
        }
        
        return group;
    },
    
    update: function(dt) {
        // Update player position based on input
        if (window.GAME_SIM && window.GAME_SIM.isFlyingPlane !== true) {
            this.position.z -= this.speed * dt * 0.1;
            this.mesh.position.z = this.position.z;
        }
    }
};