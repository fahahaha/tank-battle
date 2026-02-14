// 地图类
class GameMap {
    constructor() {
        this.walls = [];
        this.base = null;
        this.width = GAME_CONFIG.MAP_WIDTH;
        this.height = GAME_CONFIG.MAP_HEIGHT;
    }

    loadLevel(levelData) {
        this.walls = [];
        this.base = null;

        const mapData = levelData.map;
        const tileSize = GAME_CONFIG.TILE_SIZE;

        // 解析地图数据
        for (let row = 0; row < mapData.length; row++) {
            for (let col = 0; col < mapData[row].length; col++) {
                const tile = mapData[row][col];
                const x = col * tileSize;
                const y = row * tileSize;

                switch (tile) {
                    case TILES.BRICK:
                        this.walls.push(new Wall(x, y, 'brick'));
                        break;
                    case TILES.STEEL:
                        this.walls.push(new Wall(x, y, 'steel'));
                        break;
                    case TILES.WATER:
                        this.walls.push(new Wall(x, y, 'water'));
                        break;
                    case TILES.GRASS:
                        this.walls.push(new Wall(x, y, 'grass'));
                        break;
                    case TILES.ICE:
                        this.walls.push(new Wall(x, y, 'ice'));
                        break;
                    case TILES.BASE:
                        this.base = new Base(x, y);
                        break;
                }
            }
        }

        // 如果没有基地，在指定位置创建
        if (!this.base && levelData.basePosition) {
            this.base = new Base(levelData.basePosition.x, levelData.basePosition.y);
        }
    }

    removeWall(wall) {
        const index = this.walls.indexOf(wall);
        if (index > -1) {
            this.walls.splice(index, 1);
        }
    }

    render(ctx) {
        // 先渲染非草地墙壁
        for (const wall of this.walls) {
            if (wall.type !== 'grass') {
                wall.render(ctx);
            }
        }

        // 渲染基地
        if (this.base) {
            this.base.render(ctx);
        }

        // 后渲染草地（覆盖在上面）
        for (const wall of this.walls) {
            if (wall.type === 'grass') {
                wall.render(ctx);
            }
        }
    }

    renderBaseAndGrass(ctx) {
        // 专门用于渲染需要在坦克上方的元素
        for (const wall of this.walls) {
            if (wall.type === 'grass') {
                wall.render(ctx);
            }
        }
    }
}
