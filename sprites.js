window.PixelSprites = {
    charData: {
        65: [0b01110, 0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001],
        66: [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
        67: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
        48: [0b00000, 0b01010, 0b11111, 0b10001, 0b10001, 0b10001, 0b01110],
        49: [0b00000, 0b00111, 0b00111, 0b01110, 0b01110, 0b00111, 0b00011],
        50: [0b00000, 0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
    },
    drawText: function(ctx, text, x, y, scale, color) {
        scale = scale || 1;
        color = color || '#fff';
        for (let i = 0; i < text.length; i++) {
            const code = text.charCodeAt(i);
            const data = this.charData[code];
            if (!data) continue;
            for (let r = 0; r < 7; r++) {
                const row = data[r];
                for (let c = 0; c < 5; c++) {
                    if ((row >>> (4 - c)) & 1) {
                        ctx.fillStyle = color;
                        ctx.fillRect(x + i * 6 * scale + c * scale, y + r * scale, scale, scale);
                    }
                }
            }
        }
    },
    getCarSprite: function() { return document.createElement('canvas'); },
    init: function() {}
};
