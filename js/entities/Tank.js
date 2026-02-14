// 坦克基类
class Tank extends Entity {
    constructor(x, y, config = {}) {
        super(x, y, GAME_CONFIG.TANK_SIZE, GAME_CONFIG.TANK_SIZE);

        this.direction = config.direction || GAME_CONFIG.DIRECTIONS.UP;
        this.speed = config.speed || GAME_CONFIG.TANK_SPEED;
        this.health = config.health || 1;
        this.maxHealth = this.health;
        this.fireRate = config.fireRate || GAME_CONFIG.FIRE_COOLDOWN;
        this.lastFireTime = 0;
        this.bulletSpeed = config.bulletSpeed || GAME_CONFIG.BULLET_SPEED;
        this.color = config.color || '#ffffff';
        this.bulletColor = config.bulletColor || '#ffffff';

        this.isMoving = false;
        this.moveProgress = 0;
        this.trackOffset = 0;
    }

    update(deltaTime, game) {
        this.trackOffset += this.isMoving ? 0.2 : 0;
        if (this.trackOffset > 1) this.trackOffset = 0;
    }

    move(direction, game) {
        const prevX = this.x;
        const prevY = this.y;

        this.direction = direction;
        const vector = DIRECTION_VECTORS[direction];

        const newX = this.x + vector.x * this.speed;
        const newY = this.y + vector.y * this.speed;

        // 边界检查
        if (newX < 0 || newX + this.width > GAME_CONFIG.MAP_WIDTH ||
            newY < 0 || newY + this.height > GAME_CONFIG.MAP_HEIGHT) {
            return false;
        }

        // 碰撞检查
        this.x = newX;
        this.y = newY;

        if (this.checkCollision(game)) {
            this.x = prevX;
            this.y = prevY;
            return false;
        }

        this.isMoving = true;
        return true;
    }

    checkCollision(game) {
        const bounds = this.getBounds();

        // 检查墙壁碰撞
        for (const wall of game.map.walls) {
            if (!wall.isPassable && checkRectCollision(bounds, wall.getBounds())) {
                return true;
            }
        }

        // 检查其他坦克碰撞
        const allTanks = [...game.players.filter(p => p && p.active), ...game.enemies];
        for (const tank of allTanks) {
            if (tank && tank !== this && tank.active && checkRectCollision(bounds, tank.getBounds())) {
                return true;
            }
        }

        // 检查基地碰撞
        if (game.map.base && checkRectCollision(bounds, game.map.base.getBounds())) {
            return true;
        }

        return false;
    }

    canFire(currentTime) {
        return currentTime - this.lastFireTime >= this.fireRate;
    }

    fire(game, currentTime) {
        if (!this.canFire(currentTime)) return null;

        this.lastFireTime = currentTime;

        const vector = DIRECTION_VECTORS[this.direction];
        const bulletX = this.x + this.width / 2 - 3 + vector.x * (this.width / 2);
        const bulletY = this.y + this.height / 2 - 3 + vector.y * (this.height / 2);

        const bullet = new Bullet(
            bulletX,
            bulletY,
            this.direction,
            this.bulletSpeed,
            this,
            this.bulletColor
        );

        return bullet;
    }

    takeDamage(amount, game) {
        this.health -= amount;
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // 绘制坦克主体
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        ctx.translate(centerX, centerY);
        ctx.rotate((this.direction * 90) * Math.PI / 180);

        // 履带
        this.renderTracks(ctx);

        // 车身
        this.renderBody(ctx);

        // 炮塔
        this.renderTurret(ctx);

        ctx.restore();

        // 生命值条 (敌人)
        if (this.maxHealth > 1) {
            this.renderHealthBar(ctx);
        }
    }

    renderTracks(ctx) {
        ctx.fillStyle = '#333';
        const trackWidth = 6;
        const trackHeight = this.height;

        // 左履带
        ctx.fillRect(-this.width / 2, -this.height / 2, trackWidth, trackHeight);
        // 右履带
        ctx.fillRect(this.width / 2 - trackWidth, -this.height / 2, trackWidth, trackHeight);

        // 履带纹理
        ctx.fillStyle = '#222';
        for (let i = 0; i < 5; i++) {
            const offset = ((i * 6) + this.trackOffset * 6) % 30;
            ctx.fillRect(-this.width / 2, -this.height / 2 + offset, trackWidth, 2);
            ctx.fillRect(this.width / 2 - trackWidth, -this.height / 2 + offset, trackWidth, 2);
        }
    }

    renderBody(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2 + 6, -this.height / 2 + 2, this.width - 12, this.height - 4);
    }

    renderTurret(ctx) {
        // 炮塔底座
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        // 炮管
        ctx.fillStyle = this.darkenColor(this.color, 30);
        ctx.fillRect(-2, -this.height / 2 - 5, 4, this.height / 2 + 5);
    }

    renderHealthBar(ctx) {
        const barWidth = 30;
        const barHeight = 4;
        const barX = this.x + (this.width - barWidth) / 2;
        const barY = this.y - 8;

        // 背景
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // 生命值
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max((num >> 16) - amt, 0);
        const G = Math.max((num >> 8 & 0x00FF) - amt, 0);
        const B = Math.max((num & 0x0000FF) - amt, 0);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }
}
