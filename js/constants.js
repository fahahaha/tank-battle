// 游戏常量配置
const GAME_CONFIG = {
    // 画布尺寸 - 调整为26列x18行的地图 (26*30=780, 18*30=540)
    CANVAS_WIDTH: 780,
    CANVAS_HEIGHT: 590,
    MAP_WIDTH: 780,
    MAP_HEIGHT: 540,

    // 瓦片尺寸
    TILE_SIZE: 30,

    // 坦克配置
    TANK_SIZE: 28,
    TANK_SPEED: 2,
    BULLET_SPEED: 6,
    FIRE_COOLDOWN: 500, // 毫秒

    // 玩家配置
    PLAYER_LIVES: 3,
    PLAYER_RESPAWN_TIME: 2000,
    INVINCIBLE_TIME: 3000,

    // 敌人配置
    ENEMY_TYPES: {
        BASIC: {
            name: 'basic',
            speed: 1.5,
            health: 1,
            fireRate: 2000,
            score: 100,
            color: '#ff6666'
        },
        FAST: {
            name: 'fast',
            speed: 3,
            health: 1,
            fireRate: 1500,
            score: 200,
            color: '#ffff66'
        },
        HEAVY: {
            name: 'heavy',
            speed: 1,
            health: 3,
            fireRate: 2500,
            score: 300,
            color: '#66ff66'
        },
        ELITE: {
            name: 'elite',
            speed: 2,
            health: 2,
            fireRate: 1200,
            score: 400,
            color: '#ff66ff'
        }
    },

    // Boss配置
    BOSS_CONFIG: {
        health: 20,
        speed: 1.5,
        fireRate: 800,
        score: 5000,
        size: 54,
        phases: 3
    },

    // 道具类型
    POWERUP_TYPES: {
        STAR: {
            name: 'star',
            effect: 'upgrade',
            duration: 0,
            color: '#ffff00',
            description: '升级坦克'
        },
        SHIELD: {
            name: 'shield',
            effect: 'invincible',
            duration: 10000,
            color: '#00ffff',
            description: '无敌护盾'
        },
        BOMB: {
            name: 'bomb',
            effect: 'destroyAll',
            duration: 0,
            color: '#ff0000',
            description: '消灭所有敌人'
        },
        LIFE: {
            name: 'life',
            effect: 'extraLife',
            duration: 0,
            color: '#ff00ff',
            description: '额外生命'
        },
        FREEZE: {
            name: 'freeze',
            effect: 'freeze',
            duration: 5000,
            color: '#00ff00',
            description: '冻结敌人'
        },
        RAPID_FIRE: {
            name: 'rapidFire',
            effect: 'rapidFire',
            duration: 8000,
            color: '#ff8800',
            description: '快速射击'
        }
    },

    // 方向
    DIRECTIONS: {
        UP: 0,
        RIGHT: 1,
        DOWN: 2,
        LEFT: 3
    },

    // 碰撞类型
    COLLISION_TYPES: {
        NONE: 0,
        WALL: 1,
        TANK: 2,
        BULLET: 3,
        BASE: 4,
        POWERUP: 5
    },

    // 游戏状态
    GAME_STATES: {
        MENU: 'menu',
        PLAYING: 'playing',
        PAUSED: 'paused',
        LEVEL_COMPLETE: 'levelComplete',
        GAME_OVER: 'gameOver',
        VICTORY: 'victory'
    },

    // 颜色配置
    COLORS: {
        PLAYER1: '#4488ff',
        PLAYER2: '#44ff88',
        ENEMY_BASIC: '#ff6666',
        ENEMY_FAST: '#ffff66',
        ENEMY_HEAVY: '#66ff66',
        ENEMY_ELITE: '#ff66ff',
        BOSS: '#ff0000',
        WALL_BRICK: '#8b4513',
        WALL_STEEL: '#808080',
        WALL_WATER: '#0066cc',
        BASE: '#ffd700',
        BULLET: '#ffffff'
    }
};

// 方向向量
const DIRECTION_VECTORS = {
    0: { x: 0, y: -1 },  // UP
    1: { x: 1, y: 0 },   // RIGHT
    2: { x: 0, y: 1 },   // DOWN
    3: { x: -1, y: 0 }   // LEFT
};

// 关卡难度配置
const LEVEL_DIFFICULTY = {
    getEnemyConfig: function(level) {
        const baseCount = 3 + Math.floor(level / 3);
        const maxEnemies = Math.min(4 + Math.floor(level / 5), 8);
        const totalEnemies = baseCount + Math.floor(level / 2);

        let enemyTypes = ['BASIC'];

        if (level >= 3) enemyTypes.push('FAST');
        if (level >= 6) enemyTypes.push('HEAVY');
        if (level >= 10) enemyTypes.push('ELITE');

        const typeDistribution = {
            BASIC: Math.max(50 - level, 20),
            FAST: level >= 3 ? 20 + Math.floor(level / 3) : 0,
            HEAVY: level >= 6 ? 15 + Math.floor(level / 4) : 0,
            ELITE: level >= 10 ? 10 + Math.floor(level / 5) : 0
        };

        return {
            totalEnemies,
            maxEnemies,
            enemyTypes,
            typeDistribution,
            spawnInterval: Math.max(3000 - level * 50, 1500),
            aiAggressiveness: Math.min(0.3 + level * 0.02, 0.8)
        };
    },

    getPowerUpChance: function(level) {
        return Math.min(0.1 + level * 0.01, 0.3);
    }
};
