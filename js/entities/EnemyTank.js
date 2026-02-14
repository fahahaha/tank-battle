// 敌人坦克类
class EnemyTank extends Tank {
    constructor(x, y, type = 'BASIC') {
        const config = GAME_CONFIG.ENEMY_TYPES[type];

        super(x, y, {
            direction: GAME_CONFIG.DIRECTIONS.DOWN,
            speed: config.speed,
            health: config.health,
            fireRate: config.fireRate,
            bulletSpeed: GAME_CONFIG.BULLET_SPEED,
            color: config.color,
            bulletColor: '#ff4444'
        });

        this.type = type;
        this.scoreValue = config.score;
        this.aiState = 'patrol';
        this.targetDirection = this.direction;
        this.stateTimer = 0;
        this.frozen = false;
        this.freezeTime = 0;

        this.aiUpdateInterval = 500;
        this.lastAIUpdate = 0;
    }

    update(deltaTime, game) {
        if (this.frozen) {
            if (Date.now() > this.freezeTime) {
                this.frozen = false;
            }
            return;
        }

        super.update(deltaTime, game);

        const currentTime = Date.now();

        // AI更新
        if (currentTime - this.lastAIUpdate > this.aiUpdateInterval) {
            this.updateAI(game);
            this.lastAIUpdate = currentTime;
        }

        // 执行移动
        this.move(this.targetDirection, game);

        // 射击
        if (this.shouldShoot(game)) {
            const bullet = this.fire(game, currentTime);
            if (bullet) {
                game.addBullet(bullet);
            }
        }
    }

    updateAI(game) {
        const aiConfig = LEVEL_DIFFICULTY.getEnemyConfig(game.currentLevel);
        const aggressiveness = aiConfig.aiAggressiveness;

        // 获取目标 (基地或玩家)
        const target = this.selectTarget(game);

        if (target) {
            // 计算到目标的方向
            const dx = target.x - this.x;
            const dy = target.y - this.y;

            // 决定移动方向
            if (Math.random() < aggressiveness) {
                // 攻击性移动 - 朝向目标
                if (Math.abs(dx) > Math.abs(dy)) {
                    this.targetDirection = dx > 0 ? GAME_CONFIG.DIRECTIONS.RIGHT : GAME_CONFIG.DIRECTIONS.LEFT;
                } else {
                    this.targetDirection = dy > 0 ? GAME_CONFIG.DIRECTIONS.DOWN : GAME_CONFIG.DIRECTIONS.UP;
                }
            } else {
                // 随机移动
                this.targetDirection = randomInt(0, 3);
            }
        } else {
            // 巡逻
            if (Math.random() < 0.3) {
                this.targetDirection = randomInt(0, 3);
            }
        }

        // 避免卡住
        if (!this.isMoving && Math.random() < 0.5) {
            this.targetDirection = randomInt(0, 3);
        }
    }

    selectTarget(game) {
        const targets = [];

        // 添加基地作为目标
        if (game.map.base && game.map.base.active) {
            targets.push({
                x: game.map.base.x,
                y: game.map.base.y,
                priority: 2
            });
        }

        // 添加玩家作为目标
        for (const player of game.players) {
            if (player && player.active && !player.isRespawning) {
                targets.push({
                    x: player.x,
                    y: player.y,
                    priority: 3
                });
            }
        }

        // 加权随机选择
        if (targets.length === 0) return null;

        const totalPriority = targets.reduce((sum, t) => sum + t.priority, 0);
        let random = Math.random() * totalPriority;

        for (const target of targets) {
            random -= target.priority;
            if (random <= 0) return target;
        }

        return targets[0];
    }

    shouldShoot(game) {
        // 检查是否有目标在前方
        const vector = DIRECTION_VECTORS[this.direction];
        const checkDistance = 200;

        // 检查玩家
        for (const player of game.players) {
            if (!player || !player.active || player.isRespawning) continue;

            const dx = player.x + player.width / 2 - (this.x + this.width / 2);
            const dy = player.y + player.height / 2 - (this.y + this.height / 2);

            // 检查是否在前方
            if (this.isInLineOfSight(dx, dy, vector, checkDistance)) {
                return Math.random() < 0.8;
            }
        }

        // 检查基地
        if (game.map.base && game.map.base.active) {
            const dx = game.map.base.x + game.map.base.width / 2 - (this.x + this.width / 2);
            const dy = game.map.base.y + game.map.base.height / 2 - (this.y + this.height / 2);

            if (this.isInLineOfSight(dx, dy, vector, checkDistance)) {
                return Math.random() < 0.9;
            }
        }

        // 随机射击
        return Math.random() < 0.02;
    }

    isInLineOfSight(dx, dy, directionVector, distance) {
        const dotProduct = dx * directionVector.x + dy * directionVector.y;
        const crossProduct = Math.abs(dx * directionVector.y - dy * directionVector.x);

        return dotProduct > 0 && dotProduct < distance && crossProduct < this.width;
    }

    freeze(duration) {
        this.frozen = true;
        this.freezeTime = duration;
    }

    takeDamage(amount, game) {
        const destroyed = super.takeDamage(amount, game);

        if (destroyed) {
            // 给击杀者加分
            if (this.lastDamagedBy && this.lastDamagedBy instanceof PlayerTank) {
                this.lastDamagedBy.addScore(this.scoreValue);
                this.lastDamagedBy.tanksDestroyed++;
            }

            // 掉落道具
            if (Math.random() < LEVEL_DIFFICULTY.getPowerUpChance(game.currentLevel)) {
                game.spawnPowerUp(this.x, this.y);
            }

            // 创建爆炸效果
            createExplosion(game.particleSystem, this.x + this.width / 2, this.y + this.height / 2, 'medium');
        }

        return destroyed;
    }

    render(ctx) {
        if (!this.active) return;

        // 冻结效果
        if (this.frozen) {
            ctx.globalAlpha = 0.6;
            ctx.fillStyle = '#88ccff';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.globalAlpha = 1;
        }

        super.render(ctx);

        // 类型标记
        ctx.fillStyle = '#fff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        const typeLabel = this.type[0].toUpperCase();
        ctx.fillText(typeLabel, this.x + this.width / 2, this.y + this.height + 10);
    }
}
