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

    setMute: function(mute) {
        this.mute = mute;
    },

    playEngineSound: function(rpm, gear) {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;

        try {
            if (this._engineOsc) {
                this._engineOsc.stop();
                this._engineOsc.disconnect();
            }
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            const baseFreq = 50 + (rpm / 14500) * 200;
            oscillator.frequency.value = baseFreq;
            oscillator.type = 'sawtooth';
            gainNode.gain.value = 0.15;
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            oscillator.start();
            this._engineOsc = oscillator;
            const duration = Math.max(10, 200 - gear * 30);
            setTimeout(() => {
                oscillator.stop();
                this.playEngineSound(rpm, gear);
            }, duration);
        } catch (e) {
            // ignore
        }
    },

    playTireSqueal: function(lateralSlip) {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        if (Math.abs(lateralSlip) < 0.2) return;
        try {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            if (!this._noiseBuffer) this._createNoiseBuffer();
            oscillator.frequency.value = 200 + Math.abs(lateralSlip) * 500;
            oscillator.type = 'triangle';
            gainNode.gain.value = 0.2;
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            oscillator.start();
            noise.buffer = this._noiseBuffer;
            noise.loop = true;
            gainNode.connect(this.context.destination);
            oscillator.start();
            noise.start();
            setTimeout(() => {
                oscillator.stop();
                noise.stop();
            }, 800);
        } catch (e) {
            // ignore
        }
    },

    _createNoiseBuffer: function() {
        const ctx = this.context;
        const sampleRate = ctx.sampleRate;
        const duration = 0.1;
        const frames = sampleRate * duration;
        const buffer = ctx.createBuffer(1, frames, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
        this._noiseBuffer = buffer;
    },

    playCurbImpact: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        try {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            oscillator.frequency.value = 400;
            oscillator.type = 'square';
            gainNode.gain.value = 0.15;
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            oscillator.start();
            setTimeout(() => oscillator.stop(), 150);
        } catch (e) {
            // ignore
        }
    },

    playCollision: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        try {
            const ctx = this.context;
            const oscillators = [];
            for (let i = 0; i < 3; i++) {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.frequency.value = 220 + i * 110;
                o.type = 'sine';
                g.gain.value = 0.2 - i * 0.05;
                o.connect(g);
                g.connect(ctx.destination);
                o.start();
                oscillators.push({o, g});
            }
            setTimeout(() => {
                oscillators.forEach(({o, g}) => { o.stop(); g.disconnect(); });
            }, 400);
        } catch (e) {
            // ignore
        }
    },

    playStartLight: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        const ctx = this.context;
        const playTone = function(freq, dur) {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.frequency.value = freq;
            o.type = 'square';
            g.gain.value = 0.3;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            setTimeout(() => { o.stop(); g.disconnect(); }, dur);
        };
        playTone(440, 150);
        setTimeout(() => playTone(440, 150), 250);
        setTimeout(() => playTone(440, 150), 500);
        setTimeout(() => playTone(880, 200), 600);
    },

    playPitRadio: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        const ctx = this.context;
        const playBeep = function(freq, dur) {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.frequency.value = freq;
            o.type = 'square';
            g.gain.value = 0.25;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            setTimeout(() => { o.stop(); g.disconnect(); }, dur);
        };
        playBeep(523, 100);
        setTimeout(() => playBeep(659, 100), 150);
    },

    playDrSWhistle: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        const ctx = this.context;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = 800;
        o.type = 'sine';
        g.gain.value = 0.15;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        setTimeout(() => { o.stop(); g.disconnect(); }, 1000);
    },

    playRatchet: function() {
        if (!this.isUnlocked || this.mute) return;
        if (!this.context) return;
        const ctx = this.context;
        const playClick = function(freq, dur) {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.frequency.value = freq;
            o.type = 'square';
            g.gain.value = 0.2;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            setTimeout(() => { o.stop(); g.disconnect(); }, dur);
        };
        playClick(523, 80);
        setTimeout(() => playClick(659, 80), 100);
        setTimeout(() => playClick(784, 80), 200);
    }
};
