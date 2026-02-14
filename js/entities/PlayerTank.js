// 玩家坦克类
class PlayerTank extends Tank {
    constructor(x, y, playerId, config = {}) {
        const playerConfig = {
            direction: GAME_CONFIG.DIRECTIONS.UP,
            speed: GAME_CONFIG.TANK_SPEED,
            health: 1,
            fireRate: GAME_CONFIG.FIRE_COOLDOWN,
            bulletSpeed: GAME_CONFIG.BULLET_SPEED,
            color: playerId === 1 ? GAME_CONFIG.COLORS.PLAYER1 : GAME_CONFIG.COLORS.PLAYER2,
            bulletColor: playerId === 1 ? '#4488ff' : '#44ff88',
            ...config
        };

        super(x, y, playerConfig);

        this.playerId = playerId;
        this.lives = GAME_CONFIG.PLAYER_LIVES;
        this.score = 0;
        this.tanksDestroyed = 0;

        this.spawnX = x;
        this.spawnY = y;

        this.isInvincible = false;
        this.invincibleTime = 0;
        this.invincibleDuration = GAME_CONFIG.INVINCIBLE_TIME;

        this.powerLevel = 0; // 0-3 级别
        this.hasShield = false;
        this.shieldTime = 0;
        this.rapidFire = false;
        this.rapidFireTime = 0;

        this.respawnTime = 0;
        this.isRespawning = false;

        this.frozen = false;
    }

    update(deltaTime, game) {
        super.update(deltaTime, game);

        const currentTime = Date.now();

        // 更新无敌状态
        if (this.isInvincible && currentTime > this.invincibleTime) {
            this.isInvincible = false;
        }

        // 更新护盾
        if (this.hasShield && currentTime > this.shieldTime) {
            this.hasShield = false;
        }

        // 更新快速射击
        if (this.rapidFire && currentTime > this.rapidFireTime) {
            this.rapidFire = false;
            this.fireRate = GAME_CONFIG.FIRE_COOLDOWN;
        }

        // 复活处理
        if (this.isRespawning && currentTime > this.respawnTime) {
            this.respawn(game);
        }
    }

    handleInput(keys, game) {
        if (!this.active || this.isRespawning) return;

        const currentTime = Date.now();

        // 移动控制
        let moved = false;
        const moveKeys = this.playerId === 1
            ? { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' }
            : { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };

        if (keys[moveKeys.up]) {
            this.move(GAME_CONFIG.DIRECTIONS.UP, game);
            moved = true;
        } else if (keys[moveKeys.down]) {
            this.move(GAME_CONFIG.DIRECTIONS.DOWN, game);
            moved = true;
        } else if (keys[moveKeys.left]) {
            this.move(GAME_CONFIG.DIRECTIONS.LEFT, game);
            moved = true;
        } else if (keys[moveKeys.right]) {
            this.move(GAME_CONFIG.DIRECTIONS.RIGHT, game);
            moved = true;
        }

        this.isMoving = moved;

        // 射击
        const fireKey = this.playerId === 1 ? 'KeyJ' : 'Digit1';
        if (keys[fireKey]) {
            const bullet = this.fire(game, currentTime);
            if (bullet) {
                game.addBullet(bullet);
            }
        }

        // 特殊技能
        const skillKey = this.playerId === 1 ? 'KeyK' : 'Digit2';
        if (keys[skillKey] && this.powerLevel >= 2) {
            this.useSpecialSkill(game);
        }
    }

    fire(game, currentTime) {
        if (this.rapidFire) {
            this.fireRate = GAME_CONFIG.FIRE_COOLDOWN / 3;
        }

        const bullet = super.fire(game, currentTime);

        if (bullet && this.powerLevel >= 3) {
            // 高级玩家可以发射增强子弹
            bullet.damage = 2;
            bullet.speed = this.bulletSpeed * 1.5;
        }

        return bullet;
    }

    useSpecialSkill(game) {
        // 护盾技能
        if (!this.hasShield) {
            this.hasShield = true;
            this.shieldTime = Date.now() + 5000;
        }
    }

    takeDamage(amount, game) {
        if (this.isInvincible || this.hasShield) return false;

        const destroyed = super.takeDamage(amount, game);

        if (destroyed) {
            this.onDeath(game);
        }

        return destroyed;
    }

    onDeath(game) {
        this.lives--;

        if (this.lives > 0) {
            this.isRespawning = true;
            this.respawnTime = Date.now() + GAME_CONFIG.PLAYER_RESPAWN_TIME;
        } else {
            // 游戏结束检查
            game.checkGameOver();
        }

        // 创建爆炸效果
        createExplosion(game.particleSystem, this.x + this.width / 2, this.y + this.height / 2, 'large');
    }

    respawn(game) {
        this.x = this.spawnX;
        this.y = this.spawnY;
        this.direction = GAME_CONFIG.DIRECTIONS.UP;
        this.health = this.maxHealth;
        this.active = true;
        this.isRespawning = false;
        this.isInvincible = true;
        this.invincibleTime = Date.now() + this.invincibleDuration;
        this.powerLevel = 0;
    }

    applyPowerUp(powerUp, game) {
        switch (powerUp.type) {
            case 'star':
                this.upgrade();
                break;
            case 'shield':
                this.hasShield = true;
                this.shieldTime = Date.now() + GAME_CONFIG.POWERUP_TYPES.SHIELD.duration;
                break;
            case 'bomb':
                game.destroyAllEnemies();
                break;
            case 'life':
                this.lives = Math.min(this.lives + 1, 9);
                break;
            case 'freeze':
                game.freezeEnemies(Date.now() + GAME_CONFIG.POWERUP_TYPES.FREEZE.duration);
                break;
            case 'rapidFire':
                this.rapidFire = true;
                this.rapidFireTime = Date.now() + GAME_CONFIG.POWERUP_TYPES.RAPID_FIRE.duration;
                break;
        }
    }

    upgrade() {
        if (this.powerLevel < 3) {
            this.powerLevel++;
            this.speed += 0.3;
            this.fireRate = Math.max(this.fireRate - 100, 200);
        }
    }

    addScore(points) {
        this.score += points;
    }

    render(ctx) {
        if (!this.active) return;

        // 无敌闪烁效果
        if (this.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        super.render(ctx);

        ctx.globalAlpha = 1;

        // 护盾效果
        if (this.hasShield) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 等级指示器
        if (this.powerLevel > 0) {
            ctx.fillStyle = '#ffd700';
            for (let i = 0; i < this.powerLevel; i++) {
                ctx.beginPath();
                ctx.arc(this.x + 5 + i * 8, this.y + this.height + 5, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}
