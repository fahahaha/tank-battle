// 子弹类
class Bullet extends Entity {
    constructor(x, y, direction, speed, owner, color = '#ffffff') {
        super(x, y, 6, 6);

        this.direction = direction;
        this.speed = speed;
        this.owner = owner;
        this.color = color;
        this.damage = 1;

        this.vector = DIRECTION_VECTORS[direction];
    }

    update(deltaTime, game) {
        this.x += this.vector.x * this.speed;
        this.y += this.vector.y * this.speed;

        // 边界检查
        if (this.x < 0 || this.x > GAME_CONFIG.MAP_WIDTH ||
            this.y < 0 || this.y > GAME_CONFIG.MAP_HEIGHT) {
            this.destroy();
            return;
        }

        // 碰撞检测
        this.checkCollisions(game);
    }

    checkCollisions(game) {
        const bounds = this.getBounds();

        // 检查墙壁碰撞
        for (const wall of game.map.walls) {
            if (checkRectCollision(bounds, wall.getBounds())) {
                this.onWallHit(wall, game);
                return;
            }
        }

        // 检查基地碰撞
        if (game.map.base && game.map.base.active) {
            if (checkRectCollision(bounds, game.map.base.getBounds())) {
                this.onBaseHit(game);
                return;
            }
        }

        // 玩家子弹检查敌人
        if (this.owner instanceof PlayerTank) {
            for (const enemy of game.enemies) {
                if (enemy.active && checkRectCollision(bounds, enemy.getBounds())) {
                    enemy.lastDamagedBy = this.owner;
                    if (enemy.takeDamage(this.damage, game)) {
                        game.onEnemyDestroyed(enemy);
                    }
                    this.destroy();
                    createExplosion(game.particleSystem, this.x, this.y, 'small');
                    return;
                }
            }
        }

        // 敌人子弹检查玩家
        if (this.owner instanceof EnemyTank) {
            for (const player of game.players) {
                if (player && player.active && !player.isRespawning &&
                    checkRectCollision(bounds, player.getBounds())) {
                    player.takeDamage(this.damage, game);
                    this.destroy();
                    createExplosion(game.particleSystem, this.x, this.y, 'small');
                    return;
                }
            }
        }

        // 子弹互相碰撞
        for (const bullet of game.bullets) {
            if (bullet !== this && bullet.active &&
                checkRectCollision(bounds, bullet.getBounds())) {
                // 玩家子弹可以抵消敌人子弹
                if ((this.owner instanceof PlayerTank && bullet.owner instanceof EnemyTank) ||
                    (this.owner instanceof EnemyTank && bullet.owner instanceof PlayerTank)) {
                    bullet.destroy();
                    this.destroy();
                    return;
                }
            }
        }
    }

    onWallHit(wall, game) {
        if (wall.type === 'brick') {
            wall.takeDamage(this.damage);
            if (wall.health <= 0) {
                game.map.removeWall(wall);
            }
        } else if (wall.type === 'steel') {
            // 钢铁墙只有强化子弹才能破坏
            if (this.damage >= 2) {
                wall.takeDamage(1);
                if (wall.health <= 0) {
                    game.map.removeWall(wall);
                }
            }
        }

        this.destroy();
        createExplosion(game.particleSystem, this.x, this.y, 'small');
    }

    onBaseHit(game) {
        game.map.base.destroy();
        this.destroy();
        createExplosion(game.particleSystem, game.map.base.x + 15, game.map.base.y + 15, 'large');
        game.onBaseDestroyed();
    }

    render(ctx) {
        if (!this.active) return;

        // 子弹本体
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y + 3, 3, 0, Math.PI * 2);
        ctx.fill();

        // 子弹尾迹
        ctx.fillStyle = this.color + '88';
        ctx.beginPath();
        ctx.arc(this.x + 3 - this.vector.x * 4, this.y + 3 - this.vector.y * 4, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}
