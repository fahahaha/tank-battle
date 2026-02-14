// 墙壁类
class Wall extends Entity {
    constructor(x, y, type) {
        super(x, y, GAME_CONFIG.TILE_SIZE, GAME_CONFIG.TILE_SIZE);

        this.type = type;
        this.isPassable = type === 'water' || type === 'grass';
        this.health = this.getInitialHealth();
    }

    getInitialHealth() {
        switch (this.type) {
            case 'brick': return 1;
            case 'steel': return 4;
            default: return 1;
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.destroy();
        }
    }

    render(ctx) {
        if (!this.active) return;

        switch (this.type) {
            case 'brick':
                this.renderBrick(ctx);
                break;
            case 'steel':
                this.renderSteel(ctx);
                break;
            case 'water':
                this.renderWater(ctx);
                break;
            case 'grass':
                this.renderGrass(ctx);
                break;
            case 'ice':
                this.renderIce(ctx);
                break;
        }
    }

    renderBrick(ctx) {
        ctx.fillStyle = GAME_CONFIG.COLORS.WALL_BRICK;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 砖块纹理
        ctx.strokeStyle = '#5a3010';
        ctx.lineWidth = 1;

        const brickWidth = this.width / 2;
        const brickHeight = this.height / 3;

        for (let row = 0; row < 3; row++) {
            const offsetX = row % 2 === 0 ? 0 : brickWidth / 2;
            for (let col = -1; col < 3; col++) {
                ctx.strokeRect(
                    this.x + col * brickWidth + offsetX,
                    this.y + row * brickHeight,
                    brickWidth,
                    brickHeight
                );
            }
        }

        // 损坏效果
        if (this.health < 1) {
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.x + 10, this.y + 15, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    renderSteel(ctx) {
        ctx.fillStyle = GAME_CONFIG.COLORS.WALL_STEEL;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 金属光泽
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y + this.height);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 边框
        ctx.strokeStyle = '#a0a0a0';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2);

        // 螺丝
        ctx.fillStyle = '#666';
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y + 6, 2, 0, Math.PI * 2);
        ctx.arc(this.x + this.width - 6, this.y + 6, 2, 0, Math.PI * 2);
        ctx.arc(this.x + 6, this.y + this.height - 6, 2, 0, Math.PI * 2);
        ctx.arc(this.x + this.width - 6, this.y + this.height - 6, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    renderWater(ctx) {
        ctx.fillStyle = GAME_CONFIG.COLORS.WALL_WATER;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 波浪动画
        const time = Date.now() / 500;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 3; i++) {
            const waveY = this.y + 5 + i * 10 + Math.sin(time + i + this.x / 30) * 2;
            ctx.fillRect(this.x, waveY, this.width, 2);
        }
    }

    renderGrass(ctx) {
        ctx.fillStyle = '#228b22';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 草叶纹理
        ctx.strokeStyle = '#32cd32';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            const gx = this.x + randomInt(2, this.width - 4);
            const gy = this.y + this.height;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + randomInt(-3, 3), gy - randomInt(5, 15));
            ctx.stroke();
        }
    }

    renderIce(ctx) {
        ctx.fillStyle = '#add8e6';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 冰晶效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + 5);
        ctx.lineTo(this.x + this.width - 5, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 5);
        ctx.lineTo(this.x + 5, this.y + this.height / 2);
        ctx.closePath();
        ctx.fill();
    }
}
