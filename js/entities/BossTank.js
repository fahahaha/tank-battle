// Boss坦克类
class BossTank extends EnemyTank {
    constructor(x, y) {
        const bossConfig = GAME_CONFIG.BOSS_CONFIG;

        super(x, y, 'ELITE');

        this.width = bossConfig.size;
        this.height = bossConfig.size;
        this.health = bossConfig.health;
        this.maxHealth = bossConfig.health;
        this.speed = bossConfig.speed;
        this.fireRate = bossConfig.fireRate;
        this.scoreValue = bossConfig.score;
        this.color = GAME_CONFIG.COLORS.BOSS;

        this.phase = 1;
        this.specialAttackCooldown = 3000;
        this.lastSpecialAttack = 0;

        this.isBoss = true;
        this.name = 'Boss';

        // 特殊攻击模式
        this.attackPatterns = ['spread', 'rapid', 'charge'];
        this.currentPattern = 0;
    }

    update(deltaTime, game) {
        if (this.frozen) {
            if (Date.now() > this.freezeTime) {
                this.frozen = false;
            }
            return;
        }

        super.update(deltaTime, game);

        // 检查阶段转换
        this.checkPhaseTransition();

        // 特殊攻击
        const currentTime = Date.now();
        if (currentTime - this.lastSpecialAttack > this.specialAttackCooldown) {
            this.performSpecialAttack(game, currentTime);
            this.lastSpecialAttack = currentTime;
        }
    }

    checkPhaseTransition() {
        const healthPercent = this.health / this.maxHealth;

        if (healthPercent <= 0.33 && this.phase < 3) {
            this.phase = 3;
            this.speed = GAME_CONFIG.BOSS_CONFIG.speed * 1.5;
            this.fireRate = GAME_CONFIG.BOSS_CONFIG.fireRate * 0.5;
        } else if (healthPercent <= 0.66 && this.phase < 2) {
            this.phase = 2;
            this.speed = GAME_CONFIG.BOSS_CONFIG.speed * 1.2;
            this.fireRate = GAME_CONFIG.BOSS_CONFIG.fireRate * 0.7;
        }
    }

    performSpecialAttack(game, currentTime) {
        const pattern = this.attackPatterns[this.currentPattern];
        this.currentPattern = (this.currentPattern + 1) % this.attackPatterns.length;

        switch (pattern) {
            case 'spread':
                this.spreadShot(game, currentTime);
                break;
            case 'rapid':
                this.rapidFire(game, currentTime);
                break;
            case 'charge':
                this.chargeAttack(game);
                break;
        }
    }

    spreadShot(game, currentTime) {
        // 扇形射击
        const directions = [0, 1, 2, 3]; // 四个方向

        for (const dir of directions) {
            const vector = DIRECTION_VECTORS[dir];
            const bulletX = this.x + this.width / 2 - 3 + vector.x * (this.width / 2);
            const bulletY = this.y + this.height / 2 - 3 + vector.y * (this.height / 2);

            const bullet = new Bullet(
                bulletX,
                bulletY,
                dir,
                this.bulletSpeed,
                this,
                '#ff0000'
            );
            bullet.damage = 2;
            game.addBullet(bullet);
        }
    }

    rapidFire(game, currentTime) {
        // 快速连射
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                if (!this.active) return;
                const bullet = super.fire(game, Date.now());
                if (bullet) {
                    bullet.damage = 1;
                    game.addBullet(bullet);
                }
            }, i * 200);
        }
    }

    chargeAttack(game) {
        // 冲锋攻击 - 快速朝向玩家
        const nearestPlayer = this.findNearestPlayer(game);
        if (nearestPlayer) {
            const dx = nearestPlayer.x - this.x;
            const dy = nearestPlayer.y - this.y;

            if (Math.abs(dx) > Math.abs(dy)) {
                this.targetDirection = dx > 0 ? GAME_CONFIG.DIRECTIONS.RIGHT : GAME_CONFIG.DIRECTIONS.LEFT;
            } else {
                this.targetDirection = dy > 0 ? GAME_CONFIG.DIRECTIONS.DOWN : GAME_CONFIG.DIRECTIONS.UP;
            }

            // 临时加速
            const originalSpeed = this.speed;
            this.speed = originalSpeed * 2;
            setTimeout(() => {
                this.speed = originalSpeed;
            }, 1000);
        }
    }

    findNearestPlayer(game) {
        let nearest = null;
        let minDistance = Infinity;

        for (const player of game.players) {
            if (!player || !player.active || player.isRespawning) continue;

            const distance = getDistance(this.getBounds(), player.getBounds());
            if (distance < minDistance) {
                minDistance = distance;
                nearest = player;
            }
        }

        return nearest;
    }

    takeDamage(amount, game) {
        const destroyed = super.takeDamage(amount, game);

        if (!destroyed) {
            // 受伤闪烁
            this.flashTime = Date.now() + 100;
        }

        if (destroyed) {
            // Boss死亡特效
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    createExplosion(
                        game.particleSystem,
                        this.x + randomInt(0, this.width),
                        this.y + randomInt(0, this.height),
                        'large'
                    );
                }, i * 200);
            }

            game.onBossDefeated();
        }

        return destroyed;
    }

    render(ctx) {
        if (!this.active) return;

        // 受伤闪烁效果
        if (this.flashTime && Date.now() < this.flashTime) {
            ctx.globalAlpha = 0.5;
        }

        ctx.save();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        ctx.translate(centerX, centerY);
        ctx.rotate((this.direction * 90) * Math.PI / 180);

        // Boss更大的履带
        ctx.fillStyle = '#440000';
        const trackWidth = 10;
        const trackHeight = this.height;
        ctx.fillRect(-this.width / 2, -this.height / 2, trackWidth, trackHeight);
        ctx.fillRect(this.width / 2 - trackWidth, -this.height / 2, trackWidth, trackHeight);

        // Boss车身 - 更大更威武
        ctx.fillStyle = this.phase === 1 ? '#880000' : this.phase === 2 ? '#aa0000' : '#ff0000';
        ctx.fillRect(-this.width / 2 + trackWidth, -this.height / 2 + 4, this.width - trackWidth * 2, this.height - 8);

        // Boss装饰
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(-15, -10, 30, 20);

        // Boss炮塔
        ctx.fillStyle = this.phase >= 2 ? '#ff4444' : '#cc0000';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();

        // Boss炮管
        ctx.fillStyle = '#660000';
        ctx.fillRect(-4, -this.height / 2 - 10, 8, this.height / 2 + 10);

        ctx.restore();
        ctx.globalAlpha = 1;

        // Boss生命条
        this.renderBossHealthBar(ctx);

        // Boss名称
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('★ BOSS ★', this.x + this.width / 2, this.y - 15);

        // 阶段指示
        ctx.fillStyle = '#ffcc00';
        ctx.font = '12px Arial';
        ctx.fillText(`阶段 ${this.phase}/3`, this.x + this.width / 2, this.y - 30);
    }

    renderBossHealthBar(ctx) {
        const barWidth = 100;
        const barHeight = 8;
        const barX = this.x + (this.width - barWidth) / 2;
        const barY = this.y + this.height + 10;

        // 背景
        ctx.fillStyle = '#333';
        ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);

        // 生命值
        const healthPercent = this.health / this.maxHealth;
        const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
        gradient.addColorStop(0, '#ff0000');
        gradient.addColorStop(0.5, '#ff6600');
        gradient.addColorStop(1, '#ffcc00');
        ctx.fillStyle = gradient;
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        // 分隔线显示阶段
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(barX + barWidth * 0.33, barY);
        ctx.lineTo(barX + barWidth * 0.33, barY + barHeight);
        ctx.moveTo(barX + barWidth * 0.66, barY);
        ctx.lineTo(barX + barWidth * 0.66, barY + barHeight);
        ctx.stroke();
    }
}
