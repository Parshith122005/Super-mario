// Input Handling
class Input {
    constructor() {
        this.keys = {};
        this.justPressed = {};
        this.lastKeyTime = {};
        this.doubleTap = {};
        this.doubleTapThreshold = 300; // ms
        this.setupEventListeners();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            if (!this.keys[e.code]) {
                this.justPressed[e.code] = true;
                const now = performance.now();
                const lastTime = this.lastKeyTime[e.code] || 0;
                if (now - lastTime <= this.doubleTapThreshold) {
                    this.doubleTap[e.code] = true;
                } else {
                    this.doubleTap[e.code] = false;
                }
                this.lastKeyTime[e.code] = now;
            }
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    isKeyPressed(key) {
        return !!this.keys[key];
    }

    isKeyJustPressed(key) {
        return !!this.justPressed[key];
    }

    isDoubleTap(key) {
        return !!this.doubleTap[key];
    }

    clearFrame() {
        this.justPressed = {};
        this.doubleTap = {};
    }
}

// Base Entity Class
class Entity {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.vx = 0; // velocity x
        this.vy = 0; // velocity y
        this.onGround = false;
        this.gravity = 980; // pixels per second squared
    }

    update(deltaTime) {
        // Apply gravity
        if (!this.onGround) {
            this.vy += this.gravity * deltaTime;
        }

        // Update position based on velocity
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;

        // Ground collision (simple)
        const groundY = 550; // Ground level
        if (this.y + this.height >= groundY) {
            this.y = groundY - this.height;
            this.vy = 0;
            this.onGround = true;
        } else {
            this.onGround = false;
        }
    }

    render(ctx) {
        // Basic render as rectangle
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, this.width, this.height);
    }

    // Collision detection
    collidesWith(other) {
        return this.x < other.x + other.width &&
               this.x + this.width > other.x &&
               this.y < other.y + other.height &&
               this.y + this.height > other.y;
    }
}

// Player Class
class Player extends Entity {
    constructor(x, y) {
        super(x, y, 16, 16); // Smaller Mario size
        this.speed = 120; // pixels per second
        this.jumpForce = -520; // stronger normal jump
        this.jumpHoldGravity = 420; // lower gravity while holding jump
        this.defaultGravity = 980;
    }

    update(deltaTime, input) {
        // Handle horizontal input
        if (input.isKeyPressed('ArrowLeft') || input.isKeyPressed('KeyA')) {
            this.vx = -this.speed;
        } else if (input.isKeyPressed('ArrowRight') || input.isKeyPressed('KeyD')) {
            this.vx = this.speed;
        } else {
            this.vx = 0;
        }

        // Jump logic using just pressed state
        const jumpPressed = input.isKeyJustPressed('Space') || input.isKeyJustPressed('ArrowUp');
        const jumpHeld = input.isKeyPressed('Space') || input.isKeyPressed('ArrowUp');
        const doubleJumpPower = input.isDoubleTap('Space') || input.isDoubleTap('ArrowUp');
        if (jumpPressed && this.onGround) {
            this.vy = doubleJumpPower ? -760 : this.jumpForce;
            this.onGround = false;
        }

        // Reduce gravity while the jump key is held and Mario is ascending
        if (jumpHeld && this.vy < 0) {
            this.gravity = this.jumpHoldGravity;
        } else {
            this.gravity = this.defaultGravity;
        }

        // Call parent update
        super.update(deltaTime);
    }

    render(ctx) {
        // Draw Mario-like figure
        // Hat (blue)
        ctx.fillStyle = '#0000FF';
        ctx.fillRect(4, 0, 8, 4);
        // Face (peach)
        ctx.fillStyle = '#FFDAB9';
        ctx.fillRect(2, 4, 12, 8);
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(4, 6, 2, 2);
        ctx.fillRect(10, 6, 2, 2);
        // Shirt (red)
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(0, 12, 16, 4);
    }
}

// Platform Class (Brick)
class Platform extends Entity {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.vx = 0;
        this.vy = 0;
        this.onGround = false; // Platforms don't fall
    }

    update(deltaTime) {
        // Platforms don't move or have gravity
    }

    render(ctx) {
        // Draw brick pattern
        ctx.fillStyle = '#CD853F'; // Brick color
        ctx.fillRect(0, 0, this.width, this.height);
        // Brick lines
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;
        for (let i = 0; i < this.width; i += 16) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, this.height);
            ctx.stroke();
        }
        for (let i = 0; i < this.height; i += 8) {
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(this.width, i);
            ctx.stroke();
        }
    }
}

// Enemy Class (Goomba)
class Enemy extends Entity {
    constructor(x, y) {
        super(x, y, 16, 16);
        this.speed = 30; // Slower than player
        this.direction = 1; // 1 right, -1 left
        this.onGround = true; // Assume on ground
    }

    update(deltaTime) {
        // Simple AI: move left/right, turn randomly
        this.vx = this.speed * this.direction;
        // Turn randomly
        if (Math.random() < 0.005) { // Small chance each frame
            this.direction *= -1;
        }
        super.update(deltaTime);
    }

    render(ctx) {
        // Draw Goomba (brown mushroom)
        // Cap
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(2, 0, 12, 8);
        // Spots
        ctx.fillStyle = '#654321';
        ctx.fillRect(4, 2, 2, 2);
        ctx.fillRect(10, 2, 2, 2);
        // Body
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(0, 8, 16, 8);
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(4, 10, 2, 2);
        ctx.fillRect(10, 10, 2, 2);
    }
}

// Coin Class
class Coin extends Entity {
    constructor(x, y) {
        super(x, y, 12, 12);
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.angle = 0;
    }

    update(deltaTime) {
        // Coins don't move, but animate
        this.angle += deltaTime * 5; // Rotate
    }

    render(ctx) {
        ctx.save();
        ctx.translate(6, 6); // Center
        ctx.rotate(this.angle);
        // Draw coin as circle with shine
        ctx.fillStyle = '#FFD700'; // Gold
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, 2 * Math.PI);
        ctx.fill();
        // Shine
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(-2, -2, 3, 0, Math.PI * 0.5);
        ctx.fill();
        ctx.restore();
    }
}

// Pipe Class
class Pipe extends Entity {
    constructor(x, y, height) {
        super(x, y, 32, height);
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
    }

    update(deltaTime) {
        // Pipes don't move
    }

    render(ctx) {
        // Draw pipe
        ctx.fillStyle = '#228B22'; // Green
        ctx.fillRect(0, 0, this.width, this.height);
        // Top cap
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(-4, 0, this.width + 8, 8);
        // Lines
        ctx.strokeStyle = '#006400';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(8, this.height);
        ctx.moveTo(24, 0);
        ctx.lineTo(24, this.height);
        ctx.stroke();
    }
}

// Game Engine Basics
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = 800;
        this.height = 600;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.isRunning = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.input = new Input();
        this.state = 'playing'; // 'playing', 'gameOver', 'win'
        this.entities = [];
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        this.pipes = [];
        this.score = 0;
        this.level = 1;
        this.cameraX = 0;
        this.worldWidth = 10000; // Large world
        this.lastGeneratedX = 800;
        this.player = new Player(100, 500); // Start position
        this.entities.push(this.player);
        this.generateInitialLevel();
    }

    generateInitialLevel() {
        // Add some platforms as a climbable staircase
        this.platforms.push(new Platform(200, 420, 64, 16));
        this.platforms.push(new Platform(340, 370, 64, 16));
        this.platforms.push(new Platform(480, 320, 64, 16));
        this.platforms.push(new Platform(620, 270, 64, 16));
        this.platforms.forEach(platform => this.entities.push(platform));
        // Add enemies
        this.enemies.push(new Enemy(300, 518));
        this.enemies.push(new Enemy(500, 348));
        this.enemies.forEach(enemy => this.entities.push(enemy));
        // Add coins on reachable platforms
        this.coins.push(new Coin(210, 390));
        this.coins.push(new Coin(350, 340));
        this.coins.push(new Coin(490, 290));
        this.coins.forEach(coin => this.entities.push(coin));
        // Add pipes
        this.pipes.push(new Pipe(700, 450, 64));
        this.pipes.forEach(pipe => this.entities.push(pipe));
    }

    generateMore(x) {
        // Generate platforms, enemies, coins based on level
        let numPlatforms = Math.floor(this.level / 2) + 1;
        let numEnemies = this.level;
        let numCoins = this.level + 1;

        for (let i = 0; i < numPlatforms; i++) {
            let px = x + Math.random() * 300 + 150;
            let py = 330 + Math.random() * 80;
            this.platforms.push(new Platform(px, py, 64, 16));
            this.entities.push(this.platforms[this.platforms.length - 1]);
        }

        for (let i = 0; i < numEnemies; i++) {
            let ex = x + Math.random() * 400 + 200;
            this.enemies.push(new Enemy(ex, 518));
            this.entities.push(this.enemies[this.enemies.length - 1]);
        }

        for (let i = 0; i < numCoins; i++) {
            let cx = x + Math.random() * 400 + 200;
            let cy = 400 + Math.random() * 100;
            this.coins.push(new Coin(cx, cy));
            this.entities.push(this.coins[this.coins.length - 1]);
        }

        // Pipes occasionally
        if (Math.random() < 0.3) {
            let pipeX = x + Math.random() * 400 + 200;
            this.pipes.push(new Pipe(pipeX, 450, 64));
            this.entities.push(this.pipes[this.pipes.length - 1]);
        }

        this.lastGeneratedX = x + 600;
    }

    start() {
        this.isRunning = true;
        this.loop();
    }

    stop() {
        this.isRunning = false;
    }

    loop(currentTime = 0) {
        if (!this.isRunning) return;

        this.deltaTime = (currentTime - this.lastTime) / 1000; // in seconds
        this.lastTime = currentTime;

        this.update(this.deltaTime);
        this.render();
        this.input.clearFrame();

        requestAnimationFrame(this.loop.bind(this));
    }

    update(deltaTime) {
        if (this.state === 'playing') {
            // Update player with input
            this.player.update(deltaTime, this.input);
            // Check platform collisions for player
            this.checkPlatformCollisions();
            // Check enemy collisions
            this.checkEnemyCollisions();
            // Check coin collisions
            this.checkCoinCollisions();
            // Update camera
            this.cameraX = Math.max(0, this.player.x - 300);
            // Check level progress
            let newLevel = Math.floor(this.player.x / 1000) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                // Increase difficulty: faster enemies
                this.enemies.forEach(enemy => enemy.speed += 5);
            }
            // Generate more if needed
            if (this.cameraX + this.width > this.lastGeneratedX) {
                this.generateMore(this.lastGeneratedX);
            }
            // Update other entities
            this.entities.forEach(entity => {
                if (entity !== this.player) entity.update(deltaTime);
            });
        } else {
            // Check for restart
            if (this.input.isKeyPressed('KeyR')) {
                this.restart();
            }
        }
    }

    checkPlatformCollisions() {
        this.platforms.forEach(platform => {
            if (this.player.collidesWith(platform)) {
                // Simple collision response: if falling down onto platform
                if (this.player.vy > 0 && this.player.y < platform.y) {
                    this.player.y = platform.y - this.player.height;
                    this.player.vy = 0;
                    this.player.onGround = true;
                }
            }
        });
    }

    checkEnemyCollisions() {
        this.enemies.forEach((enemy, index) => {
            if (this.player.collidesWith(enemy)) {
                if (this.player.vy > 0 && this.player.y < enemy.y) {
                    // Jump on enemy: defeat
                    this.score += 100;
                    this.entities.splice(this.entities.indexOf(enemy), 1);
                    this.enemies.splice(index, 1);
                    // Bounce player
                    this.player.vy = -200;
                } else {
                    // Touch enemy: game over
                    this.state = 'gameOver';
                }
            }
        });
    }

    checkCoinCollisions() {
        this.coins.forEach((coin, index) => {
            if (this.player.collidesWith(coin)) {
                // Collect coin
                this.score += 10;
                // Remove coin from entities and coins array
                this.entities.splice(this.entities.indexOf(coin), 1);
                this.coins.splice(index, 1);
            }
        });
    }

    restart() {
        this.state = 'playing';
        this.score = 0;
        this.level = 1;
        this.cameraX = 0;
        this.lastGeneratedX = 800;
        this.player.x = 100;
        this.player.y = 500;
        this.player.vx = 0;
        this.player.vy = 0;
        // Clear entities
        this.entities = [this.player];
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        this.pipes = [];
        this.generateInitialLevel();
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        if (this.state === 'playing') {
            // Render sky
            this.ctx.fillStyle = '#87CEEB';
            this.ctx.fillRect(0, 0, this.width, this.height);
            // Render ground
            this.ctx.fillStyle = '#8B4513'; // Brown ground
            this.ctx.fillRect(0, 550, this.width, 50);
            // Render clouds or background? Skip for now
            // Render all entities with camera offset
            this.entities.forEach(entity => {
                if (entity.x >= this.cameraX - 50 && entity.x <= this.cameraX + this.width + 50) {
                    this.ctx.save();
                    this.ctx.translate(entity.x - this.cameraX, entity.y);
                    entity.render(this.ctx);
                    this.ctx.restore();
                }
            });
            // Render UI
            this.ctx.fillStyle = '#000';
            this.ctx.font = '20px Arial';
            this.ctx.fillText(`Score: ${this.score}`, 10, 30);
            this.ctx.fillText(`Level: ${this.level}`, 10, 60);
        } else if (this.state === 'gameOver') {
            this.ctx.fillStyle = '#000';
            this.ctx.font = '40px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Game Over', this.width / 2, this.height / 2 - 50);
            this.ctx.font = '20px Arial';
            this.ctx.fillText(`Final Score: ${this.score}`, this.width / 2, this.height / 2);
            this.ctx.fillText(`Level Reached: ${this.level}`, this.width / 2, this.height / 2 + 30);
            this.ctx.fillText('Press R to Restart', this.width / 2, this.height / 2 + 80);
            this.ctx.textAlign = 'left';
        } else if (this.state === 'win') {
            this.ctx.fillStyle = '#000';
            this.ctx.font = '40px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('You Win!', this.width / 2, this.height / 2 - 50);
            this.ctx.font = '20px Arial';
            this.ctx.fillText(`Score: ${this.score}`, this.width / 2, this.height / 2);
            this.ctx.fillText(`Level: ${this.level}`, this.width / 2, this.height / 2 + 30);
            this.ctx.fillText('Press R to Restart', this.width / 2, this.height / 2 + 80);
            this.ctx.textAlign = 'left';
        }
    }

    addEntity(entity) {
        this.entities.push(entity);
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const game = new Game(canvas);
    game.start();
});