// 关卡配置 - 30个精心设计的关卡，每个关卡都有独特的障碍物布局

const LEVELS = [];

// 地图元素类型
const TILES = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    WATER: 3,
    GRASS: 4,
    ICE: 5,
    BASE: 6
};

// 地图尺寸: 26列 x 18行 (780x540像素)
const MAP_COLS = 26;
const MAP_ROWS = 18;

// 生成空地图
function createEmptyMap() {
    return Array(MAP_ROWS).fill(null).map(() => Array(MAP_COLS).fill(TILES.EMPTY));
}

// 在地图上设置瓦片
function setTile(map, col, row, type) {
    if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS) {
        map[row][col] = type;
    }
}

// 绘制矩形区域
function fillRect(map, col, row, width, height, type) {
    for (let r = row; r < row + height && r < MAP_ROWS; r++) {
        for (let c = col; c < col + width && c < MAP_COLS; c++) {
            if (r >= 0 && c >= 0) {
                map[r][c] = type;
            }
        }
    }
}

// 绘制水平线
function drawHLine(map, col, row, length, type) {
    for (let c = col; c < col + length && c < MAP_COLS; c++) {
        if (row >= 0 && row < MAP_ROWS && c >= 0) {
            map[row][c] = type;
        }
    }
}

// 绘制垂直线
function drawVLine(map, col, row, length, type) {
    for (let r = row; r < row + length && r < MAP_ROWS; r++) {
        if (r >= 0 && col >= 0 && col < MAP_COLS) {
            map[r][col] = type;
        }
    }
}

// 围绕基地创建保护墙
function protectBase(map, baseCol, baseRow) {
    // 基地周围的砖墙
    fillRect(map, baseCol - 2, baseRow, 5, 1, TILES.BRICK);  // 上
    fillRect(map, baseCol - 2, baseRow + 1, 1, 2, TILES.BRICK);  // 左
    fillRect(map, baseCol + 2, baseRow + 1, 1, 2, TILES.BRICK);  // 右
    // 基地标记
    setTile(map, baseCol, baseRow, TILES.BASE);
}

// 通用关卡配置
function createLevelConfig(levelNum, map, enemyConfig, specialConfig = {}) {
    return {
        name: getLevelName(levelNum),
        description: getLevelDescription(levelNum),
        map: map,
        enemySpawnPoints: [
            { x: 0, y: 0 },
            { x: 360, y: 0 },
            { x: 720, y: 0 }
        ],
        player1Spawn: { x: 180, y: 480 },
        player2Spawn: { x: 540, y: 480 },
        basePosition: { x: 360, y: 480 },
        enemies: enemyConfig,
        powerUpChance: 0.1 + levelNum * 0.005,
        ...specialConfig
    };
}

function getLevelName(levelNum) {
    const names = [
        "新手训练", "双重威胁", "钢铁防线", "迷宫初探", "速度试炼",
        "交叉火力", "水域危机", "丛林迷踪", "冰封战场", "重装上阵",
        "地狱之门", "钢铁洪流", "死亡走廊", "终极挑战", "无路可逃",
        "四面楚歌", "烈焰风暴", "暗夜突袭", "终极防线", "末日审判",
        "炼狱模式", "绝望深渊", "血战到底", "最后希望", "涅槃重生",
        "天王山之战", "绝境逢生", "命运转折", "终极考验", "最终决战"
    ];
    return names[levelNum - 1] || `关卡 ${levelNum}`;
}

function getLevelDescription(levelNum) {
    if (levelNum <= 5) return "新手关卡";
    if (levelNum <= 10) return "进阶挑战";
    if (levelNum <= 15) return "高级难度";
    if (levelNum <= 20) return "专家级别";
    if (levelNum <= 25) return "大师之路";
    if (levelNum < 30) return "传奇挑战";
    return "Boss战!";
}

// ==================== 关卡1-5: 入门关卡 ====================

// 关卡1: 简单的砖墙布局
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 简单的障碍物
    fillRect(map, 5, 4, 2, 3, TILES.BRICK);
    fillRect(map, 19, 4, 2, 3, TILES.BRICK);
    fillRect(map, 11, 6, 4, 2, TILES.BRICK);
    LEVELS[0] = createLevelConfig(1, map, { total: 5, types: ['BASIC'], maxOnScreen: 3 });
})();

// 关卡2: 更多砖墙
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 对称的砖墙
    fillRect(map, 3, 3, 3, 2, TILES.BRICK);
    fillRect(map, 20, 3, 3, 2, TILES.BRICK);
    fillRect(map, 8, 5, 2, 4, TILES.BRICK);
    fillRect(map, 16, 5, 2, 4, TILES.BRICK);
    fillRect(map, 11, 8, 4, 2, TILES.BRICK);
    LEVELS[1] = createLevelConfig(2, map, { total: 7, types: ['BASIC'], maxOnScreen: 3 });
})();

// 关卡3: 引入钢铁墙
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 钢铁墙
    fillRect(map, 6, 4, 2, 2, TILES.STEEL);
    fillRect(map, 18, 4, 2, 2, TILES.STEEL);
    // 砖墙
    fillRect(map, 11, 3, 4, 3, TILES.BRICK);
    fillRect(map, 4, 8, 3, 2, TILES.BRICK);
    fillRect(map, 19, 8, 3, 2, TILES.BRICK);
    LEVELS[2] = createLevelConfig(3, map, { total: 8, types: ['BASIC', 'FAST'], maxOnScreen: 4 });
})();

// 关卡4: 迷宫布局
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 迷宫墙
    drawHLine(map, 2, 4, 10, TILES.BRICK);
    drawHLine(map, 14, 4, 10, TILES.BRICK);
    drawHLine(map, 6, 8, 14, TILES.BRICK);
    drawVLine(map, 4, 5, 4, TILES.BRICK);
    drawVLine(map, 21, 5, 4, TILES.BRICK);
    LEVELS[3] = createLevelConfig(4, map, { total: 10, types: ['BASIC', 'FAST'], maxOnScreen: 4 });
})();

// 关卡5: 混合障碍
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 混合墙壁
    fillRect(map, 4, 3, 2, 3, TILES.BRICK);
    fillRect(map, 20, 3, 2, 3, TILES.BRICK);
    fillRect(map, 12, 4, 2, 2, TILES.STEEL);
    drawHLine(map, 7, 7, 5, TILES.BRICK);
    drawHLine(map, 14, 7, 5, TILES.BRICK);
    fillRect(map, 8, 10, 2, 3, TILES.BRICK);
    fillRect(map, 16, 10, 2, 3, TILES.BRICK);
    LEVELS[4] = createLevelConfig(5, map, { total: 10, types: ['BASIC', 'FAST'], maxOnScreen: 4 });
})();

// ==================== 关卡6-10: 中级关卡 ====================

// 关卡6: 水域关卡
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 水域
    fillRect(map, 5, 5, 3, 2, TILES.WATER);
    fillRect(map, 18, 5, 3, 2, TILES.WATER);
    fillRect(map, 10, 7, 6, 2, TILES.WATER);
    // 砖墙
    fillRect(map, 3, 3, 2, 3, TILES.BRICK);
    fillRect(map, 21, 3, 2, 3, TILES.BRICK);
    LEVELS[5] = createLevelConfig(6, map, { total: 12, types: ['BASIC', 'FAST', 'HEAVY'], maxOnScreen: 5 });
})();

// 关卡7: 丛林关卡(草丛)
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 草丛(可以遮挡视线)
    fillRect(map, 4, 4, 4, 3, TILES.GRASS);
    fillRect(map, 18, 4, 4, 3, TILES.GRASS);
    fillRect(map, 10, 6, 6, 3, TILES.GRASS);
    // 砖墙
    fillRect(map, 7, 9, 2, 3, TILES.BRICK);
    fillRect(map, 17, 9, 2, 3, TILES.BRICK);
    LEVELS[6] = createLevelConfig(7, map, { total: 12, types: ['BASIC', 'FAST', 'HEAVY'], maxOnScreen: 5 });
})();

// 关卡8: 复杂迷宫
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 复杂迷宫
    drawHLine(map, 2, 3, 8, TILES.BRICK);
    drawHLine(map, 16, 3, 8, TILES.BRICK);
    drawHLine(map, 5, 6, 6, TILES.BRICK);
    drawHLine(map, 15, 6, 6, TILES.BRICK);
    drawHLine(map, 2, 9, 7, TILES.BRICK);
    drawHLine(map, 17, 9, 7, TILES.BRICK);
    drawVLine(map, 8, 3, 5, TILES.BRICK);
    drawVLine(map, 17, 3, 5, TILES.BRICK);
    LEVELS[7] = createLevelConfig(8, map, { total: 14, types: ['BASIC', 'FAST', 'HEAVY'], maxOnScreen: 5 });
})();

// 关卡9: 堡垒关卡
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 中央堡垒
    fillRect(map, 10, 4, 6, 1, TILES.BRICK);
    fillRect(map, 10, 4, 1, 5, TILES.BRICK);
    fillRect(map, 15, 4, 1, 5, TILES.BRICK);
    fillRect(map, 10, 8, 6, 1, TILES.BRICK);
    // 侧翼堡垒
    fillRect(map, 3, 5, 3, 4, TILES.BRICK);
    fillRect(map, 20, 5, 3, 4, TILES.BRICK);
    LEVELS[8] = createLevelConfig(9, map, { total: 14, types: ['BASIC', 'FAST', 'HEAVY'], maxOnScreen: 5 });
})();

// 关卡10: 钢铁堡垒
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    // 钢铁堡垒
    fillRect(map, 9, 3, 8, 1, TILES.STEEL);
    fillRect(map, 9, 3, 1, 6, TILES.STEEL);
    fillRect(map, 16, 3, 1, 6, TILES.STEEL);
    fillRect(map, 9, 8, 8, 1, TILES.STEEL);
    // 内部砖墙
    fillRect(map, 11, 5, 4, 2, TILES.BRICK);
    LEVELS[9] = createLevelConfig(10, map, { total: 15, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 6 });
})();

// ==================== 关卡11-15: 高级关卡 ====================

// 关卡11: 十字交叉
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    drawHLine(map, 2, 6, 22, TILES.BRICK);
    drawVLine(map, 12, 2, 10, TILES.BRICK);
    fillRect(map, 11, 5, 3, 3, TILES.STEEL);
    LEVELS[10] = createLevelConfig(11, map, { total: 14, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 5 });
})();

// 关卡12: 菱形
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    drawVLine(map, 12, 2, 3, TILES.BRICK);
    drawHLine(map, 8, 5, 9, TILES.BRICK);
    drawHLine(map, 6, 7, 13, TILES.BRICK);
    drawHLine(map, 8, 9, 9, TILES.BRICK);
    drawVLine(map, 12, 10, 3, TILES.BRICK);
    fillRect(map, 11, 6, 3, 3, TILES.STEEL);
    LEVELS[11] = createLevelConfig(12, map, { total: 15, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 5 });
})();

// 关卡13: 水域迷宫
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 4, 4, 3, 4, TILES.WATER);
    fillRect(map, 19, 4, 3, 4, TILES.WATER);
    fillRect(map, 10, 6, 6, 3, TILES.WATER);
    drawHLine(map, 2, 8, 6, TILES.BRICK);
    drawHLine(map, 18, 8, 6, TILES.BRICK);
    fillRect(map, 7, 10, 3, 2, TILES.BRICK);
    fillRect(map, 16, 10, 3, 2, TILES.BRICK);
    LEVELS[12] = createLevelConfig(13, map, { total: 16, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 6 });
})();

// 关卡14: 丛林战场
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 3, 3, 5, 4, TILES.GRASS);
    fillRect(map, 18, 3, 5, 4, TILES.GRASS);
    fillRect(map, 9, 5, 8, 4, TILES.GRASS);
    fillRect(map, 2, 9, 4, 3, TILES.GRASS);
    fillRect(map, 20, 9, 4, 3, TILES.GRASS);
    drawHLine(map, 8, 11, 10, TILES.BRICK);
    LEVELS[13] = createLevelConfig(14, map, { total: 16, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 6 });
})();

// 关卡15: 混合关卡
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 4, 3, 3, 2, TILES.STEEL);
    fillRect(map, 19, 3, 3, 2, TILES.STEEL);
    fillRect(map, 10, 4, 6, 3, TILES.WATER);
    fillRect(map, 3, 8, 4, 3, TILES.GRASS);
    fillRect(map, 19, 8, 4, 3, TILES.GRASS);
    drawHLine(map, 8, 10, 10, TILES.BRICK);
    LEVELS[14] = createLevelConfig(15, map, { total: 17, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 6 });
})();

// ==================== 关卡16-20: 专家关卡 ====================

// 关卡16: 四角堡垒
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 2, 2, 4, 4, TILES.BRICK);
    fillRect(map, 2, 2, 2, 2, TILES.STEEL);
    fillRect(map, 20, 2, 4, 4, TILES.BRICK);
    fillRect(map, 22, 2, 2, 2, TILES.STEEL);
    fillRect(map, 8, 6, 10, 4, TILES.WATER);
    drawHLine(map, 4, 11, 7, TILES.BRICK);
    drawHLine(map, 15, 11, 7, TILES.BRICK);
    LEVELS[15] = createLevelConfig(16, map, { total: 18, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 6 });
})();

// 关卡17: 蛇形通道
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    drawHLine(map, 2, 3, 22, TILES.BRICK);
    drawHLine(map, 4, 5, 20, TILES.BRICK);
    drawHLine(map, 2, 7, 20, TILES.BRICK);
    drawHLine(map, 4, 9, 20, TILES.BRICK);
    drawHLine(map, 2, 11, 18, TILES.BRICK);
    LEVELS[16] = createLevelConfig(17, map, { total: 18, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// 关卡18: 重型防御
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 5, 3, 2, 8, TILES.STEEL);
    fillRect(map, 19, 3, 2, 8, TILES.STEEL);
    fillRect(map, 10, 5, 6, 4, TILES.STEEL);
    fillRect(map, 3, 10, 5, 2, TILES.BRICK);
    fillRect(map, 18, 10, 5, 2, TILES.BRICK);
    LEVELS[17] = createLevelConfig(18, map, { total: 19, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// 关卡19: 水陆两栖
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 2, 3, 5, 3, TILES.WATER);
    fillRect(map, 19, 3, 5, 3, TILES.WATER);
    fillRect(map, 8, 6, 3, 5, TILES.WATER);
    fillRect(map, 15, 6, 3, 5, TILES.WATER);
    fillRect(map, 11, 4, 4, 3, TILES.STEEL);
    drawHLine(map, 5, 10, 5, TILES.BRICK);
    drawHLine(map, 16, 10, 5, TILES.BRICK);
    LEVELS[18] = createLevelConfig(19, map, { total: 19, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// 关卡20: 终极防御
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 10, 2, 6, 2, TILES.STEEL);
    fillRect(map, 4, 4, 3, 6, TILES.STEEL);
    fillRect(map, 19, 4, 3, 6, TILES.STEEL);
    fillRect(map, 8, 7, 4, 2, TILES.WATER);
    fillRect(map, 14, 7, 4, 2, TILES.WATER);
    fillRect(map, 10, 10, 6, 2, TILES.BRICK);
    drawHLine(map, 3, 12, 8, TILES.BRICK);
    drawHLine(map, 15, 12, 8, TILES.BRICK);
    LEVELS[19] = createLevelConfig(20, map, { total: 20, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// ==================== 关卡21-25: 大师关卡 ====================

// 关卡21: 炼狱迷宫
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    for (let i = 0; i < 5; i++) {
        drawHLine(map, 2 + (i % 2) * 4, 3 + i * 2, 18 - (i % 2) * 4, TILES.BRICK);
    }
    fillRect(map, 11, 5, 4, 3, TILES.STEEL);
    fillRect(map, 5, 10, 3, 2, TILES.WATER);
    fillRect(map, 18, 10, 3, 2, TILES.WATER);
    LEVELS[20] = createLevelConfig(21, map, { total: 22, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// 关卡22: 绝望深渊
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 4, 4, 4, 8, TILES.WATER);
    fillRect(map, 18, 4, 4, 8, TILES.WATER);
    fillRect(map, 10, 3, 6, 4, TILES.WATER);
    fillRect(map, 10, 9, 6, 4, TILES.WATER);
    fillRect(map, 7, 6, 3, 3, TILES.STEEL);
    fillRect(map, 16, 6, 3, 3, TILES.STEEL);
    LEVELS[21] = createLevelConfig(22, map, { total: 22, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 7 });
})();

// 关卡23: 血战到底
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 3, 3, 3, 3, TILES.STEEL);
    fillRect(map, 20, 3, 3, 3, TILES.STEEL);
    fillRect(map, 11, 3, 4, 3, TILES.STEEL);
    fillRect(map, 5, 8, 3, 4, TILES.GRASS);
    fillRect(map, 18, 8, 3, 4, TILES.GRASS);
    drawHLine(map, 9, 6, 8, TILES.BRICK);
    drawHLine(map, 9, 10, 8, TILES.BRICK);
    LEVELS[22] = createLevelConfig(23, map, { total: 23, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// 关卡24: 最后希望
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 2, 2, 22, 1, TILES.STEEL);
    fillRect(map, 2, 2, 1, 10, TILES.STEEL);
    fillRect(map, 23, 2, 1, 10, TILES.STEEL);
    fillRect(map, 6, 4, 3, 5, TILES.BRICK);
    fillRect(map, 17, 4, 3, 5, TILES.BRICK);
    fillRect(map, 10, 6, 6, 3, TILES.WATER);
    fillRect(map, 8, 10, 3, 2, TILES.GRASS);
    fillRect(map, 15, 10, 3, 2, TILES.GRASS);
    LEVELS[23] = createLevelConfig(24, map, { total: 23, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// 关卡25: 涅槃重生
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 4, 3, 2, 8, TILES.STEEL);
    fillRect(map, 20, 3, 2, 8, TILES.STEEL);
    fillRect(map, 8, 4, 2, 6, TILES.BRICK);
    fillRect(map, 16, 4, 2, 6, TILES.BRICK);
    fillRect(map, 11, 5, 4, 4, TILES.STEEL);
    fillRect(map, 5, 10, 4, 2, TILES.WATER);
    fillRect(map, 17, 10, 4, 2, TILES.WATER);
    fillRect(map, 10, 11, 6, 2, TILES.GRASS);
    LEVELS[24] = createLevelConfig(25, map, { total: 24, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// ==================== 关卡26-29: 传奇关卡 ====================

// 关卡26: 天王山之战
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    for (let i = 0; i < 3; i++) {
        fillRect(map, 3 + i * 8, 3 + i, 2, 8 - i * 2, TILES.BRICK);
    }
    for (let i = 0; i < 3; i++) {
        fillRect(map, 21 - i * 8, 3 + i, 2, 8 - i * 2, TILES.BRICK);
    }
    fillRect(map, 11, 4, 4, 4, TILES.STEEL);
    fillRect(map, 10, 10, 6, 2, TILES.WATER);
    LEVELS[25] = createLevelConfig(26, map, { total: 25, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// 关卡27: 绝境逢生
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 2, 2, 8, 2, TILES.STEEL);
    fillRect(map, 16, 2, 8, 2, TILES.STEEL);
    fillRect(map, 9, 4, 8, 3, TILES.WATER);
    fillRect(map, 3, 7, 4, 4, TILES.BRICK);
    fillRect(map, 19, 7, 4, 4, TILES.BRICK);
    fillRect(map, 10, 9, 6, 2, TILES.STEEL);
    fillRect(map, 5, 12, 4, 2, TILES.GRASS);
    fillRect(map, 17, 12, 4, 2, TILES.GRASS);
    LEVELS[26] = createLevelConfig(27, map, { total: 25, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// 关卡28: 命运转折
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    drawHLine(map, 4, 3, 18, TILES.STEEL);
    drawHLine(map, 6, 5, 14, TILES.BRICK);
    drawHLine(map, 8, 7, 10, TILES.STEEL);
    drawHLine(map, 10, 9, 6, TILES.BRICK);
    drawVLine(map, 4, 3, 8, TILES.STEEL);
    drawVLine(map, 21, 3, 8, TILES.STEEL);
    fillRect(map, 11, 4, 4, 3, TILES.WATER);
    LEVELS[27] = createLevelConfig(28, map, { total: 26, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// 关卡29: 终极考验
(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);
    fillRect(map, 2, 2, 22, 1, TILES.STEEL);
    fillRect(map, 2, 12, 22, 1, TILES.STEEL);
    fillRect(map, 2, 2, 1, 11, TILES.STEEL);
    fillRect(map, 23, 2, 1, 11, TILES.STEEL);
    fillRect(map, 6, 4, 3, 6, TILES.BRICK);
    fillRect(map, 17, 4, 3, 6, TILES.BRICK);
    fillRect(map, 10, 5, 6, 4, TILES.WATER);
    fillRect(map, 8, 10, 3, 2, TILES.GRASS);
    fillRect(map, 15, 10, 3, 2, TILES.GRASS);
    LEVELS[28] = createLevelConfig(29, map, { total: 28, types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'], maxOnScreen: 8 });
})();

// ==================== 关卡30: Boss关卡 ====================

(function() {
    const map = createEmptyMap();
    protectBase(map, 12, 15);

    // Boss关卡特殊布局 - 开阔但有战略点
    // 四角钢铁掩体
    fillRect(map, 2, 2, 3, 3, TILES.STEEL);
    fillRect(map, 21, 2, 3, 3, TILES.STEEL);
    fillRect(map, 2, 11, 3, 3, TILES.STEEL);
    fillRect(map, 21, 11, 3, 3, TILES.STEEL);

    // 中央区域障碍
    fillRect(map, 11, 4, 4, 4, TILES.STEEL);

    // 侧翼掩护
    fillRect(map, 6, 6, 2, 4, TILES.BRICK);
    fillRect(map, 18, 6, 2, 4, TILES.BRICK);

    // 水域障碍
    fillRect(map, 8, 9, 3, 2, TILES.WATER);
    fillRect(map, 15, 9, 3, 2, TILES.WATER);

    LEVELS[29] = createLevelConfig(30, map, {
        total: 20,
        types: ['BASIC', 'FAST', 'HEAVY', 'ELITE'],
        maxOnScreen: 8,
        hasBoss: true
    }, { isBossLevel: true });
})();
