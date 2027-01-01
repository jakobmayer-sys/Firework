window.AudioEngine = {
    context: null,
    isUnlocked: false,
    mute: false,
    
    init: function() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.isUnlocked = true;
        } catch (e) {
            console.error('Web Audio API not supported');
        }
    },
    
    unlock: function() {
        if (!this.isUnlocked && this.context) {
            this.context.resume().then(() => {
                this.isUnlocked = true;
            });
        }
    },
    
    playEngineSound: function(rpm, gear) {
        if (!this.isUnlocked || this.mute) return;
        
        if (!this.context) return;
        
        try {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            
            // Base frequency based on RPM
            const baseFreq = 50 + (rpm / 14500) * 200;
            oscillator.frequency.value = baseFreq;
            oscillator.type = 'sawtooth';
            
            gainNode.gain.value = 0.1;
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            oscillator.start();
            
            setTimeout(() => {
                oscillator.stop();
            }, 100);
        } catch (e) {
            // Oscillator may have been stopped
        }
    },
    
    playBeep: function(frequency, duration = 200) {
        if (!this.isUnlocked || this.mute) return;
        
        if (!this.context) return;
        
        try {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'square';
            gainNode.gain.value = 0.3;
            
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            oscillator.start();
            
            setTimeout(() => {
                oscillator.stop();
            }, duration);
        } catch (e) {
            // Oscillator may have been stopped
        }
    },
    
    setMute: function(mute) {
        this.mute = mute;
    }
};
