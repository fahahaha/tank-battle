// AI控制器
class AIController {
    constructor(game) {
        this.game = game;
        this.pathfindingCache = new Map();
    }

    // 计算到目标的最优方向
    getOptimalDirection(enemy, target) {
        const dx = target.x - enemy.x;
        const dy = target.y - enemy.y;

        const possibleDirections = [];

        // 评估每个方向
        if (dy < -10) possibleDirections.push({ dir: GAME_CONFIG.DIRECTIONS.UP, weight: Math.abs(dy) });
        if (dy > 10) possibleDirections.push({ dir: GAME_CONFIG.DIRECTIONS.DOWN, weight: Math.abs(dy) });
        if (dx > 10) possibleDirections.push({ dir: GAME_CONFIG.DIRECTIONS.RIGHT, weight: Math.abs(dx) });
        if (dx < -10) possibleDirections.push({ dir: GAME_CONFIG.DIRECTIONS.LEFT, weight: Math.abs(dx) });

        // 按权重排序
        possibleDirections.sort((a, b) => b.weight - a.weight);

        // 返回最优方向
        for (const option of possibleDirections) {
            if (this.canMoveInDirection(enemy, option.dir)) {
                return option.dir;
            }
        }

        // 如果最优方向都被阻挡，随机选择
        return randomInt(0, 3);
    }

    canMoveInDirection(enemy, direction) {
        const vector = DIRECTION_VECTORS[direction];
        const testX = enemy.x + vector.x * enemy.speed * 10;
        const testY = enemy.y + vector.y * enemy.speed * 10;

        // 边界检查
        if (testX < 0 || testX + enemy.width > GAME_CONFIG.MAP_WIDTH ||
            testY < 0 || testY + enemy.height > GAME_CONFIG.MAP_HEIGHT) {
            return false;
        }

        // 墙壁检查
        const testBounds = { x: testX, y: testY, width: enemy.width, height: enemy.height };
        for (const wall of this.game.map.walls) {
            if (!wall.isPassable && checkRectCollision(testBounds, wall.getBounds())) {
                return false;
            }
        }

        return true;
    }

    // 检查射击线
    hasClearShot(enemy, target) {
        const dx = target.x + target.width / 2 - (enemy.x + enemy.width / 2);
        const dy = target.y + target.height / 2 - (enemy.y + enemy.height / 2);

        const direction = enemy.direction;
        const vector = DIRECTION_VECTORS[direction];

        // 检查目标是否在前方
        const dotProduct = dx * vector.x + dy * vector.y;
        if (dotProduct <= 0) return false;

        // 简化的射击线检查
        const steps = Math.ceil(Math.sqrt(dx * dx + dy * dy) / 10);
        for (let i = 0; i < steps; i++) {
            const checkX = enemy.x + enemy.width / 2 + vector.x * i * 10;
            const checkY = enemy.y + enemy.height / 2 + vector.y * i * 10;

            for (const wall of this.game.map.walls) {
                if (!wall.isPassable &&
                    checkX >= wall.x && checkX <= wall.x + wall.width &&
                    checkY >= wall.y && checkY <= wall.y + wall.height) {
                    return false;
                }
            }
        }

        return true;
    }

    // 协调多个敌人的行动
    coordinateEnemies() {
        const activeEnemies = this.game.enemies.filter(e => e.active && !e.frozen);

        // 防止多个敌人聚集在同一位置
        for (let i = 0; i < activeEnemies.length; i++) {
            for (let j = i + 1; j < activeEnemies.length; j++) {
                const e1 = activeEnemies[i];
                const e2 = activeEnemies[j];
                const dist = getDistance(e1.getBounds(), e2.getBounds());

                if (dist < 60) {
                    // 太近了，让一个改变方向
                    if (Math.random() < 0.5) {
                        e1.targetDirection = (e1.targetDirection + 1) % 4;
                    }
                }
            }
        }
    }
}
