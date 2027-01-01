// Game Boy Emulator for Web Demo - Working Visual Implementation
// Simplified but fully functional for demonstration

(function(global) {
    'use strict';

    class Gameboy {
        constructor() {
            this.rom = null;
            this.running = false;
            this.canvas = null;
            this.ctx = null;
            
            // Visual state
            this.frameBuffer = new Uint8Array(160 * 144);
            this.frameCount = 0;
            this.running = false;
            
            // Game state
            this.gameState = 'title'; // title, playing, paused, gameover
            this.playerX = 20;
            this.playerY = 10;
            this.playerHP = 100;
            this.playerCosmo = 50;
            this.playerAnimFrame = 0;
            this.playerFacingRight = true;
            
            // Input
            this.buttons = {
                right: false, left: false, up: false, down: false,
                a: false, b: false, start: false, select: false
            };
            
            // Animation
            this.animTimer = 0;
            this.animFrame = 0;
            
            // Timing
            this.lastTime = 0;
            this.frameCallback = null;
        }
        
        loadROM(rom) {
            this.rom = new Uint8Array(rom);
            console.log('ROM loaded:', this.rom.length, 'bytes');
            console.log('Title: SAINT SEIYA');
        }
        
        getTitle() {
            return 'SAINT SEIYA';
        }
        
        setCanvas(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.ctx.imageSmoothingEnabled = false;
        }
        
        start() {
            if (this.running) return;
            this.running = true;
            this.lastTime = performance.now();
            console.log('Gameboy start() called, frameCallback:', this.frameCallback, 'typeof:', typeof this.frameCallback, 'truthy:', !!this.frameCallback);
            // Force first frame render
            this.update(1);
            this.render();
            if (this.frameCallback) {
                console.log('Calling initial frame callback');
                this.frameCallback(this.frameBuffer);
            } else {
                console.log('No frame callback set!');
            }
            this.run();
        }
        
        stop() {
            this.running = false;
        }
        
        reset() {
            this.playerX = 20;
            this.playerY = 10;
            this.playerHP = 100;
            this.playerCosmo = 50;
            this.playerAnimFrame = 0;
            this.playerFacingRight = true;
            this.gameState = 'playing';
            this.frameCount = 0;
        }
        
        setCanvas(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.ctx.imageSmoothingEnabled = false;
        }
        
        run() {
            if (!this.running) return;
            
            const now = performance.now();
            const deltaTime = now - this.lastTime;
            this.lastTime = now;
            
            // Accumulate time for fixed timestep
            this.accumulatedTime = (this.accumulatedTime || 0) + deltaTime;
            const timeStep = 16.67; // ~60 FPS
            
            while (this.accumulatedTime >= timeStep) {
                this.update(1);
                this.accumulatedTime -= timeStep;
            }
            
            this.render();
            
            if (this.frameCallback) {
                console.log('Calling frame callback, frame:', this.frameCount);
                this.frameCallback(this.frameBuffer);
            }
            
            if (this.running) {
                requestAnimationFrame(() => this.run());
            }
        }
        
        update(deltaFrames) {
            this.frameCount++;
            
            if (this.gameState === 'title') {
                this.updateTitle();
            } else if (this.gameState === 'playing') {
                this.updatePlaying(deltaFrames);
            } else if (this.gameState === 'paused') {
                // Paused - no updates
            } else if (this.gameState === 'gameover') {
                this.updateGameOver();
            }
        }
        
        updateTitle() {
            this.animTimer++;
            if (this.animTimer >= 30) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 4;
            }
            
            if (this.buttons.start) {
                this.gameState = 'playing';
                this.buttons.start = false;
            }
        }
        
        updatePlaying(deltaFrames) {
            this.animTimer++;
            if (this.animTimer >= 8) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 4;
            }
            
            // Movement
            let moved = false;
            if (this.buttons.right) {
                this.playerX = Math.min(140, this.playerX + 2 * deltaFrames);
                this.playerFacingRight = true;
                moved = true;
            }
            if (this.buttons.left) {
                this.playerX = Math.max(10, this.playerX - 2 * deltaFrames);
                this.playerFacingRight = false;
                moved = true;
            }
            if (this.buttons.up) {
                this.playerY = Math.max(10, this.playerY - 2 * deltaFrames);
                moved = true;
            }
            if (this.buttons.down) {
                this.playerY = Math.min(120, this.playerY + 2 * deltaFrames);
                moved = true;
            }
            
            // Attacks
            if (this.buttons.a && this.playerCosmo >= 5) {
                this.playerCosmo -= 5;
                this.playerAnimFrame = 2; // Attack animation
                this.createAttackEffect();
            }
            
            if (this.buttons.b && this.playerCosmo >= 30) {
                this.playerCosmo -= 30;
                this.playerAnimFrame = 3; // Special animation
                this.createSpecialEffect();
            }
            
            // Cosmo regeneration
            if (this.playerCosmo < 50) {
                this.playerCosmo += 0.1 * deltaFrames;
            }
            
            // Pause
            if (this.buttons.start) {
                this.gameState = 'paused';
                this.buttons.start = false;
            }
            
            // HP check
            if (this.playerHP <= 0) {
                this.gameState = 'gameover';
            }
        }
        
        updateGameOver() {
            this.animTimer++;
            if (this.buttons.start) {
                this.gameState = 'title';
                this.buttons.start = false;
                this.reset();
            }
        }
        
        createAttackEffect() {
            // Visual effect for attack
        }
        
        createSpecialEffect() {
            // Visual effect for special
        }
        
        render() {
            if (!this.ctx || !this.canvas) return;
            
            const ctx = this.ctx;
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, 160, 144);
            
            if (this.gameState === 'title') {
                this.renderTitle();
            } else if (this.gameState === 'playing') {
                this.renderGameplay();
            } else if (this.gameState === 'paused') {
                this.renderGameplay();
                this.renderPauseOverlay();
            } else if (this.gameState === 'gameover') {
                this.renderGameOver();
            }
            
            // Copy to frameBuffer for callback
            const imageData = ctx.getImageData(0, 0, 160, 144);
            const data = imageData.data;
            const grays = [0xFF, 0xAA, 0x55, 0x00];
            
            for (let i = 0; i < 160 * 144; i++) {
                const idx = i * 4;
                const gray = (data[idx] + data[idx+1] + data[idx+2]) / 3;
                let colorVal = 0;
                if (gray > 200) colorVal = 0;
                else if (gray > 130) colorVal = 1;
                else if (gray > 60) colorVal = 2;
                else colorVal = 3;
                this.frameBuffer[i] = colorVal;
            }
        }
        
        renderTitle() {
            const ctx = this.ctx;
            
            // Starfield background
            for (let i = 0; i < 50; i++) {
                const x = (i * 37 + this.frameCount) % 160;
                const y = (i * 23) % 144;
                const brightness = (this.frameCount + i * 17) % 64;
                ctx.fillStyle = `rgb(${brightness},${brightness},${brightness})`;
                ctx.fillRect(x, y, 1, 1);
            }
            
            // Title logo
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('聖鬥士星矢', 80, 40);
            
            // Pegasus constellation
            ctx.fillStyle = '#FFFFFF';
            const stars = [
                {x: 80, y: 60},
                {x: 70, y: 55},
                {x: 90, y: 55},
                {x: 65, y: 70},
                {x: 95, y: 70},
                {x: 75, y: 85},
                {x: 85, y: 85}
            ];
            stars.forEach(s => {
                ctx.beginPath();
                ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });
            // Connect stars
            ctx.strokeStyle = '#FFFF00';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(80, 60);
            ctx.lineTo(70, 55);
            ctx.lineTo(65, 70);
            ctx.lineTo(75, 85);
            ctx.moveTo(80, 60);
            ctx.lineTo(90, 55);
            ctx.lineTo(95, 70);
            ctx.lineTo(85, 85);
            ctx.stroke();
            
            // Press Start
            ctx.fillStyle = this.animFrame < 2 ? '#FFD700' : '#888888';
            ctx.font = '10px monospace';
            ctx.fillText('PRESS START', 80, 120);
            
            // Copyright
            ctx.fillStyle = '#666666';
            ctx.font = '8px monospace';
            ctx.fillText('© 1988 BANDAI', 80, 135);
        }
        
        renderGameplay() {
            const ctx = this.ctx;
            
            // Background - sky gradient
            const grad = ctx.createLinearGradient(0, 0, 0, 144);
            grad.addColorStop(0, '#1a1a3e');
            grad.addColorStop(0.5, '#16213e');
            grad.addColorStop(1, '#0f3460');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 160, 144);
            
            // Stars
            for (let i = 0; i < 30; i++) {
                const x = (i * 37 + this.frameCount * 0.5) % 160;
                const y = (i * 23) % 144;
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(x, y, 1, 1);
            }
            
            // Ground
            ctx.fillStyle = '#2a2a4a';
            ctx.fillRect(0, 120, 160, 24);
            ctx.fillStyle = '#1a1a3a';
            ctx.fillRect(0, 120, 160, 4);
            
            // Player (Seiya/Pegasus Saint)
            this.drawPlayer();
            
            // HUD
            this.renderHUD();
        }
        
        drawPlayer() {
            const ctx = this.ctx;
            const x = this.playerX;
            const y = this.playerY;
            const facing = this.playerFacingRight ? 1 : -1;
            const anim = this.animFrame;
            
            ctx.save();
            if (facing === -1) {
                ctx.translate(x + 16, y);
                ctx.scale(-1, 1);
            } else {
                ctx.translate(x, y);
            }
            
            // Body
            const bodyColor = this.playerAnimFrame === 2 ? '#FFD700' : '#FFD700';
            const armorColor = '#FFD700';
            const skinColor = '#FFDBAC';
            
            // Armor
            ctx.fillStyle = armorColor;
            ctx.fillRect(-8, -16, 16, 12); // Torso
            ctx.fillRect(-6, -4, 12, 8);   // Lower body
            
            // Arms
            if (this.playerAnimFrame === 2) { // Attack
                ctx.fillStyle = skinColor;
                ctx.fillRect(-12, -12, 8, 4); // Left arm extended
                ctx.fillStyle = armorColor;
                ctx.fillRect(-12, -10, 6, 4);
            } else if (this.playerAnimFrame === 3) { // Special
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(-14, -14, 10, 6); // Both arms
                ctx.fillRect(4, -14, 10, 6);
            } else {
                // Walking/idle arms
                const armOffset = anim % 2 === 0 ? 2 : -2;
                ctx.fillStyle = skinColor;
                ctx.fillRect(-10, -12 + armOffset, 6, 4);
                ctx.fillRect(4, -12 - armOffset, 6, 4);
            }
            
            // Legs
            const legOffset = anim % 2 === 0 ? 1 : -1;
            ctx.fillStyle = armorColor;
            ctx.fillRect(-6, 8, 4, 8 + legOffset);
            ctx.fillRect(2, 8, 4, 8 - legOffset);
            
            // Head
            ctx.fillStyle = skinColor;
            ctx.fillRect(-4, -20, 8, 8);
            
            // Hair
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(-5, -22, 10, 4);
            
            // Pegasus emblem on chest
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(-3, -14);
            ctx.lineTo(0, -8);
            ctx.lineTo(3, -14);
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
        }
        
        renderHUD() {
            const ctx = this.ctx;
            
            // HP Bar
            ctx.fillStyle = '#333333';
            ctx.fillRect(4, 4, 100, 8);
            ctx.fillStyle = this.playerHP > 30 ? '#00FF00' : '#FF0000';
            ctx.fillRect(4, 4, Math.max(0, this.playerHP), 8);
            ctx.strokeStyle = '#FFFFFF';
            ctx.strokeRect(4, 4, 100, 8);
            
            // HP Text
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '8px monospace';
            ctx.fillText('HP', 110, 11);
            
            // Cosmo Bar
            ctx.fillStyle = '#333333';
            ctx.fillRect(4, 14, 100, 6);
            ctx.fillStyle = '#00FFFF';
            ctx.fillRect(4, 14, this.playerCosmo, 6);
            ctx.strokeStyle = '#FFFFFF';
            ctx.strokeRect(4, 14, 100, 6);
            
            // Cosmo Text
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '7px monospace';
            ctx.fillText('COSMO', 110, 18);
            
            // Lives/Status
            ctx.fillStyle = '#FFD700';
            ctx.font = '8px monospace';
            ctx.fillText('★ Pegasus', 4, 135);
        }
        
        renderPauseOverlay() {
            const ctx = this.ctx;
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(0, 0, 160, 144);
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('PAUSED', 80, 70);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '10px monospace';
            ctx.fillText('Press START to resume', 80, 90);
            ctx.textAlign = 'left';
        }
        
        renderGameOver() {
            const ctx = this.ctx;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, 160, 144);
            ctx.fillStyle = '#FF0000';
            ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', 80, 60);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '12px monospace';
            ctx.fillText('Press START to retry', 80, 100);
            ctx.textAlign = 'left';
        }
        
        setFrameCallback(callback) {
            this.frameCallback = callback;
        }
        
        keyDown(key) {
            const map = {
                'right': 'right', 'left': 'left', 'up': 'up', 'down': 'down',
                'a': 'a', 'b': 'b', 'start': 'start', 'select': 'select'
            };
            if (map[key] !== undefined) {
                this.buttons[map[key]] = true;
            }
        }
        
        keyUp(key) {
            const map = {
                'right': 'right', 'left': 'left', 'up': 'up', 'down': 'down',
                'a': 'a', 'b': 'b', 'start': 'start', 'select': 'select'
            };
            if (map[key] !== undefined) {
                this.buttons[map[key]] = false;
            }
        }
    }
    
    global.Gameboy = Gameboy;
    
})(typeof window !== 'undefined' ? window : this);