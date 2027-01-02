window.PixelSprites = {
    
    // Helper functions for color manipulation
    darkenColor: function(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const r = Math.max(0, (num >> 16) - amt);
        const g = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const b = Math.max(0, (num & 0x0000FF) - amt);
        return '#' + (r << 16 | g << 8 | b).toString(16).padStart(6, '0');
    },
    lightenColor: function(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const r = Math.min(255, (num >> 16) + amt);
        const g = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const b = Math.min(255, (num & 0x0000FF) + amt);
        return '#' + (r << 16 | g << 8 | b).toString(16).padStart(6, '0');
    },
charData: {
        32: [0b00000,0b00000,0b00000,0b00000,0b00000,0b00000,0b00000],
        33: [0b00000,0b00000,0b00100,0b00100,0b00100,0b00111,0b00000],
        34: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b00000],
        36: [0b00000,0b01110,0b10001,0b10111,0b10111,0b10001,0b01110],
        37: [0b00000,0b01110,0b10001,0b10111,0b10111,0b10001,0b01110],
        38: [0b00000,0b01110,0b10001,0b10001,0b10001,0b10001,0b01110],
        39: [0b00000,0b00000,0b01010,0b00000,0b00000,0b01110,0b00000],
        44: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b00000],
        45: [0b00000,0b00000,0b00000,0b11111,0b00000,0b00000,0b00000],
        46: [0b00000,0b00000,0b00000,0b00100,0b00000,0b00000,0b00000],
        48: [0b00000,0b01010,0b11111,0b10001,0b10001,0b10001,0b01110],
        49: [0b00000,0b00111,0b00111,0b01110,0b01110,0b00111,0b00011],
        50: [0b00000,0b01110,0b10001,0b00100,0b01000,0b10000,0b01110],
        51: [0b00000,0b01110,0b10001,0b00100,0b00100,0b10001,0b01110],
        52: [0b00000,0b10001,0b10001,0b11111,0b00100,0b00100,0b00100],
        53: [0b00000,0b11111,0b10000,0b11110,0b00001,0b10001,0b01110],
        54: [0b00000,0b10000,0b11100,0b10010,0b10010,0b10010,0b01110],
        55: [0b00000,0b01110,0b10000,0b00100,0b00100,0b00100,0b00100],
        56: [0b00000,0b10001,0b10001,0b01111,0b10001,0b10001,0b01110],
        57: [0b00000,0b10001,0b10001,0b01111,0b00100,0b00100,0b01110],
        59: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b00100],
        61: [0b00000,0b01110,0b01110,0b01110,0b01110,0b01110,0b00000],
        63: [0b00000,0b01110,0b10001,0b10001,0b10011,0b10001,0b01110],
        65: [0b01110,0b10001,0b10001,0b10001,0b11111,0b10001,0b10001],
        66: [0b11110,0b10001,0b10001,0b11110,0b10001,0b10001,0b11110],
        67: [0b01110,0b10001,0b10001,0b10001,0b10001,0b10001,0b01110],
        68: [0b11110,0b10001,0b10001,0b10110,0b10010,0b10010,0b11110],
        69: [0b11111,0b10000,0b10000,0b11100,0b10001,0b10001,0b11111],
        70: [0b11111,0b10000,0b10000,0b11100,0b10000,0b10000,0b10000],
        71: [0b01110,0b10001,0b10011,0b10101,0b10101,0b10011,0b01110],
        72: [0b10001,0b10001,0b10001,0b11111,0b10001,0b10001,0b10001],
        73: [0b11111,0b00100,0b00100,0b00100,0b00100,0b00100,0b11111],
        74: [0b01110,0b10000,0b10000,0b10000,0b10000,0b01110,0b00000],
        75: [0b10001,0b10010,0b10100,0b11000,0b10100,0b10010,0b10001],
        76: [0b10000,0b10000,0b10000,0b10000,0b10000,0b10000,0b11111],
        77: [0b11101,0b10001,0b10001,0b10101,0b11111,0b10001,0b10001],
        78: [0b10001,0b10101,0b11011,0b11111,0b10001,0b10001,0b10001],
        79: [0b01110,0b10001,0b10001,0b10001,0b10001,0b10001,0b01110],
        80: [0b11110,0b10001,0b10001,0b11100,0b10000,0b10000,0b10000],
        81: [0b01110,0b10001,0b10011,0b10110,0b10101,0b10011,0b01110],
        82: [0b11110,0b10001,0b10001,0b11100,0b10100,0b10010,0b10001],
        83: [0b01110,0b10001,0b10001,0b01110,0b00001,0b10001,0b01110],
        84: [0b11111,0b01000,0b01000,0b01000,0b01000,0b01000,0b01000],
        85: [0b10001,0b10001,0b10001,0b10001,0b10001,0b10001,0b01110],
        86: [0b10101,0b10101,0b10101,0b10101,0b10101,0b10011,0b01110],
        87: [0b11111,0b10001,0b10001,0b10001,0b10001,0b10001,0b11111],
        88: [0b10001,0b10001,0b01110,0b00100,0b00100,0b10001,0b10001],
        89: [0b10001,0b10001,0b10001,0b10001,0b10111,0b11111,0b00000],
        90: [0b01110,0b10000,0b10000,0b10000,0b10000,0b10000,0b01110],
        92: [0b00000,0b00100,0b01110,0b10001,0b10001,0b01110,0b00100],
        95: [0b00000,0b00000,0b00000,0b11111,0b00000,0b00000,0b00000],
        97: [0b00000,0b01110,0b10001,0b10001,0b10001,0b10111,0b00111],
        98: [0b00000,0b11100,0b10010,0b10010,0b10010,0b10010,0b01110],
        99: [0b00000,0b01110,0b10001,0b10001,0b10001,0b10001,0b01110],
        100: [0b00000,0b11100,0b10001,0b10001,0b10001,0b10110,0b01110],
        101: [0b00000,0b10011,0b10001,0b10111,0b10111,0b10001,0b01110],
        102: [0b00000,0b11111,0b10000,0b10000,0b10000,0b10000,0b10000],
        103: [0b00000,0b01110,0b10001,0b10111,0b10111,0b10011,0b01110],
        104: [0b00000,0b10001,0b10001,0b10001,0b10111,0b10001,0b01110],
        105: [0b00000,0b00100,0b00100,0b00100,0b00100,0b00100,0b01110],
        106: [0b00000,0b01110,0b00100,0b00100,0b00100,0b01110,0b00000],
        107: [0b00000,0b10001,0b10010,0b11000,0b10100,0b10010,0b10001],
        108: [0b00000,0b10000,0b10000,0b10000,0b10000,0b10000,0b01110],
        109: [0b00000,0b11101,0b10101,0b11111,0b11111,0b10101,0b10001],
        110: [0b00000,0b10001,0b10101,0b11111,0b10101,0b10001,0b10001],
        111: [0b00000,0b01110,0b10001,0b10001,0b10001,0b10001,0b01110],
        112: [0b00000,0b11110,0b10001,0b10001,0b10001,0b10110,0b01110],
        113: [0b00000,0b01110,0b10001,0b10110,0b10101,0b10011,0b01110],
        114: [0b00000,0b10001,0b10001,0b10110,0b10001,0b10001,0b01110],
        115: [0b00000,0b01110,0b10001,0b01110,0b00001,0b10001,0b01110],
        116: [0b00000,0b00100,0b00100,0b11111,0b00100,0b00100,0b00100],
        117: [0b00000,0b10001,0b10001,0b10001,0b10001,0b10001,0b01110],
        118: [0b00000,0b10101,0b10101,0b10101,0b10101,0b10011,0b01110],
        119: [0b00000,0b11111,0b10001,0b10001,0b10001,0b10001,0b11111],
        120: [0b00000,0b10001,0b10001,0b01110,0b00100,0b00100,0b10001],
        121: [0b00000,0b10001,0b10001,0b10001,0b10111,0b11111,0b00000],
        122: [0b00000,0b01110,0b10000,0b10000,0b10000,0b10000,0b01110],
        124: [0b00000,0b10000,0b10000,0b10000,0b10000,0b10000,0b10000],
        125: [0b01010,0b11111,0b10001,0b11111,0b10001,0b11111,0b10010],
        126: [0b11111,0b10000,0b10000,0b11111,0b00001,0b10000,0b11111],
        176: [0b00000,0b11100,0b10010,0b10010,0b10010,0b11100,0b00000],
        184: [0b00000,0b11100,0b10001,0b10001,0b10001,0b11100,0b00000],
        192: [0b00000,0b11100,0b10001,0b10001,0b10001,0b11100,0b00000],
        200: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b00000],
        208: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b10000],
        216: [0b00000,0b01110,0b10001,0b10001,0b10001,0b01110,0b01000],
        224: [0b00000,0b10000,0b10000,0b10111,0b10111,0b10001,0b01110],
        196: [0b01110,0b10001,0b10001,0b11111,0b10001,0b10111],
        214: [0b01110,0b10001,0b10111,0b10001,0b10001,0b10001,0b01110],
        220: [0b01110,0b10001,0b10001,0b10001,0b11111,0b10001,0b10001],
        228: [0b01110,0b10001,0b10111,0b10111,0b10111,0b10001,0b01110],
        246: [0b01110,0b10001,0b10111,0b10111,0b10111,0b10001,0b01110],
        252: [0b01110,0b10001,0b10111,0b10111,0b10111,0b10001,0b01110],
    },
    drawText: function(ctx, text, x, y, scale, color, align, shadowColor) {
        scale = scale || 1;
        color = color || '#fff';
        const charWidth = 6 * scale;
        let totalWidth = 0;
        for (let i = 0; i < text.length; i++) {
            const code = text.charCodeAt(i);
            if (this.charData[code]) totalWidth += charWidth;
            else totalWidth += charWidth; // placeholder width for missing chars
        }
        let effectiveX = x;
        if (align === 'center') effectiveX = x - totalWidth / 2;
        else if (align === 'right') effectiveX = x - totalWidth;
        for (let i = 0; i < text.length; i++) {
            const code = text.charCodeAt(i);
            const data = this.charData[code];
            if (!data) continue;
            for (let r = 0; r < 7; r++) {
                const row = data[r];
                for (let c = 0; c < 5; c++) {
                    if ((row >>> (4 - c)) & 1) {
                        ctx.fillStyle = color;
                        ctx.fillRect(effectiveX + i * charWidth + c * scale, y + r * scale, scale, scale);
                    }
                }
            }
        }
    },
};

// Car sprite cache
PixelSprites.carSpriteCache = PixelSprites.carSpriteCache || new Map();

PixelSprites.getCarSprite = function(paletteName, steerState, wheelFrame, isBraking, hasFlame, drsOpen) {
    const cacheKey = `${paletteName}_${steerState}_${wheelFrame}_${isBraking}_${hasFlame}_${drsOpen}`;
    if (PixelSprites.carSpriteCache.has(cacheKey)) {
        return PixelSprites.carSpriteCache.get(cacheKey);
    }
    
    // Car body base pattern - 64x40 detailed Formula 1 car
    // Single base shape with palette swapping for all 10 teams
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.canvas.width = 64;
    ctx.canvas.height = 40;
    ctx.imageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 40);
    
    // Main body tub
    const baseColor = paletteMap[paletteName] || '#a3e635';
    ctx.fillStyle = baseColor;
    ctx.fillRect(4, 10, 56, 28);
    
    // Rear wing spoiler (y=2..9)
    ctx.fillStyle = baseColor;
    ctx.fillRect(10, 2, 12, 7);
    ctx.fillRect(24, 2, 12, 7);
    ctx.fillRect(38, 2, 10, 7);
    ctx.fillRect(10, 5, 12, 5);
    ctx.fillRect(24, 5, 12, 5);
    ctx.fillRect(38, 5, 10, 5);
    if (drsOpen) {
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(10, -1, 12, 3);
        ctx.fillRect(24, -1, 12, 3);
        ctx.fillRect(38, -1, 10, 3);
    }
    
    // Airbox & helmet (y=8..15)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 8, 20, 7);
    ctx.fillRect(22, 11, 16, 4);
    ctx.fillStyle = baseColor;
    ctx.fillRect(30, 8, 10, 8);
    ctx.fillRect(30, 8, 4, 2);
    ctx.fillRect(38, 8, 4, 2);
    ctx.fillRect(30, 15, 10, 3);
    const ss = steerState !== 'center' ? (steerState === 'left' ? -1 : 1) : 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(32 + ss, 10, 6, 3);
    
    // Sidepods with sponsor stripes (y=15..29)
    ctx.fillStyle = baseColor;
    ctx.fillRect(4, 15, 12, 14);
    ctx.fillRect(4, 25, 12, 4);
    ctx.fillRect(52, 15, 12, 14);
    ctx.fillRect(52, 25, 12, 4);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(8, 18, 8, 3);
    ctx.fillRect(48, 18, 8, 3);
    ctx.fillRect(8, 22, 8, 3);
    ctx.fillRect(48, 22, 8, 3);
    
    // Rear tires (y=18..37)
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(4, 18, 12, 19);
    ctx.fillRect(4, 35, 12, 2);
    ctx.fillRect(47, 18, 12, 19);
    ctx.fillRect(47, 35, 12, 2);
    const pw = wheelFrame === 0 ? 0 : 1;
    ctx.fillStyle = '#fff';
    ctx.fillRect(6 + pw, 20, 2, 2);
    ctx.fillRect(6 + pw, 24, 2, 2);
    ctx.fillRect(6 + pw, 28, 2, 2);
    ctx.fillRect(49 + pw, 20, 2, 2);
    ctx.fillRect(49 + pw, 24, 2, 2);
    ctx.fillRect(49 + pw, 28, 2, 2);
    
    // Front wheels (steerState !== center)
    if (steerState !== 'center') {
        const sd = steerState === 'left' ? -1 : 1;
        ctx.fillStyle = '#fff';
        ctx.fillRect(28 + sd * 2, 18, 6, 6);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(30 + sd * 2, 20, 2, 2);
        ctx.fillStyle = '#555555';
        ctx.fillRect(28 + sd * 2, 20, 2, 2);
        ctx.fillRect(34 + sd * 2, 20, 2, 2);
    }
    
    // Brake light (isBraking)
    if (isBraking) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(30, 26, 4, 7);
    }
    
    // Exhaust (y=26..33) and flames (hasFlame)
    ctx.fillStyle = '#555555';
    ctx.fillRect(24, 26, 3, 7);
    ctx.fillRect(37, 26, 3, 7);
    if (hasFlame) {
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(25, 28, 2, 3);
        ctx.fillRect(25, 31, 2, 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(38, 28, 2, 3);
        ctx.fillRect(38, 31, 2, 2);
    }
    
    // Store in cache and return
    const imgData = ctx.getImageData(0, 0, 64, 40);
    PixelSprites.carSpriteCache.set(cacheKey, imgData);
    return imgData;
};
