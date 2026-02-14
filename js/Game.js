// 游戏主类
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = GAME_CONFIG.CANVAS_WIDTH;
        this.canvas.height = GAME_CONFIG.MAP_HEIGHT;

        this.state = GAME_CONFIG.GAME_STATES.MENU;
        this.currentLevel = 1;
        this.maxLevel = 30;
        this.isTwoPlayer = false;
        this.unlockedLevels = parseInt(localStorage.getItem('unlockedLevels')) || 1;

        this.players = [];
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];

        this.map = new GameMap();
        this.input = new InputHandler();
        this.sound = new SoundManager();
        this.particleSystem = new ParticleSystem();

        this.enemySpawnTimer = 0;
        this.enemiesSpawned = 0;
        this.enemiesDestroyed = 0;
        this.levelEnemies = null;

        this.gameTime = 0;
        this.totalGameTime = 0;
        this.lastFrameTime = 0;

        this.boss = null;
        this.freezeEndTime = 0;
        this.levelCompletePending = false;

        this.highScore = parseInt(localStorage.getItem('highScore')) || 0;

        this.setupUI();
    }

    setupUI() {
        // 更新最高分显示
        document.getElementById('high-score-display').textContent = this.highScore;

        // 生成关卡选择按钮
        const levelGrid = document.getElementById('level-grid');
        levelGrid.innerHTML = '';

        for (let i = 1; i <= 30; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn' + (i === 30 ? ' boss' : '');
            btn.textContent = i;
            btn.disabled = i > this.unlockedLevels;

            btn.addEventListener('click', () => {
                if (i <= this.unlockedLevels) {
                    this.startGame(i, this.isTwoPlayer);
                }
            });

            levelGrid.appendChild(btn);
        }

        // 绑定按钮事件
        document.getElementById('start-1p').addEventListener('click', () => {
            this.isTwoPlayer = false;
            this.startGame(1, false);
        });

        document.getElementById('start-2p').addEventListener('click', () => {
            this.isTwoPlayer = true;
            this.startGame(1, true);
        });

        document.getElementById('select-level').addEventListener('click', () => {
            this.showScreen('level-select-screen');
        });

        document.getElementById('show-controls').addEventListener('click', () => {
            this.showScreen('controls-screen');
        });

        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.showScreen('main-menu');
        });

        document.getElementById('back-from-levels').addEventListener('click', () => {
            this.showScreen('main-menu');
        });

        document.getElementById('pause-btn').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('resume-btn').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.hideOverlay('pause-menu');
            this.startGame(this.currentLevel, this.isTwoPlayer);
        });

        document.getElementById('quit-btn').addEventListener('click', () => {
            this.hideOverlay('pause-menu');
            this.showScreen('main-menu');
            this.state = GAME_CONFIG.GAME_STATES.MENU;
        });

        document.getElementById('retry-btn').addEventListener('click', () => {
            this.hideOverlay('game-over');
            this.startGame(this.currentLevel, this.isTwoPlayer);
        });

        document.getElementById('menu-btn').addEventListener('click', () => {
            this.hideOverlay('game-over');
            this.showScreen('main-menu');
            this.state = GAME_CONFIG.GAME_STATES.MENU;
        });

        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.hideOverlay('victory-screen');
            this.startGame(1, this.isTwoPlayer);
        });

        document.getElementById('victory-menu-btn').addEventListener('click', () => {
            this.hideOverlay('victory-screen');
            this.showScreen('main-menu');
            this.state = GAME_CONFIG.GAME_STATES.MENU;
        });

        // 关卡完成界面按钮
        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.hideOverlay('level-complete');
            this.goToNextLevel();
        });

        document.getElementById('stay-btn').addEventListener('click', () => {
            this.hideOverlay('level-complete');
            this.showScreen('main-menu');
            this.state = GAME_CONFIG.GAME_STATES.MENU;
        });

        // 键盘暂停
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' || e.code === 'KeyL' || e.code === 'Digit3') {
                if (this.state === GAME_CONFIG.GAME_STATES.PLAYING ||
                    this.state === GAME_CONFIG.GAME_STATES.PAUSED) {
                    this.togglePause();
                }
            }
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    showOverlay(overlayId) {
        document.getElementById(overlayId).classList.add('active');
    }

    hideOverlay(overlayId) {
        document.getElementById(overlayId).classList.remove('active');
    }

    startGame(level, twoPlayer) {
        this.sound.init();
        this.currentLevel = level;
        this.isTwoPlayer = twoPlayer;
        this.state = GAME_CONFIG.GAME_STATES.PLAYING;
        this.gameTime = 0;
        this.levelCompletePending = false;

        this.loadLevel(level);

        this.showScreen('game-screen');
        this.showLevelTransition();

        this.lastFrameTime = performance.now();
        this.gameLoop();
    }

    loadLevel(levelNum) {
        const levelData = LEVELS[levelNum - 1];

        // 使用关卡配置中的敌人设置，而不是自动生成的配置
        this.levelEnemies = {
            total: levelData.enemies.total,
            maxEnemies: levelData.enemies.maxOnScreen,
            types: levelData.enemies.types,
            typeDistribution: this.buildTypeDistribution(levelData.enemies.types, levelNum),
            spawnInterval: Math.max(3000 - levelNum * 50, 1500),
            aiAggressiveness: Math.min(0.3 + levelNum * 0.02, 0.8)
        };

        // 清空实体
        this.players = [];
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.boss = null;
        this.enemiesSpawned = 0;
        this.enemiesDestroyed = 0;
        this.enemySpawnTimer = 0;
        this.freezeEndTime = 0;

        // 加载地图
        this.map.loadLevel(levelData);

        // 创建玩家
        const p1 = new PlayerTank(levelData.player1Spawn.x, levelData.player1Spawn.y, 1);
        p1.isInvincible = true;
        p1.invincibleTime = Date.now() + GAME_CONFIG.INVINCIBLE_TIME;
        this.players.push(p1);

        if (this.isTwoPlayer) {
            const p2 = new PlayerTank(levelData.player2Spawn.x, levelData.player2Spawn.y, 2);
            p2.isInvincible = true;
            p2.invincibleTime = Date.now() + GAME_CONFIG.INVINCIBLE_TIME;
            this.players.push(p2);
            document.getElementById('player2-info').style.display = 'flex';
        } else {
            document.getElementById('player2-info').style.display = 'none';
        }

        // 更新HUD
        this.updateHUD();
    }

    buildTypeDistribution(types, levelNum) {
        const distribution = {};
        const typeCount = types.length;

        // 根据关卡等级和可用类型分配权重
        types.forEach((type, index) => {
            switch (type) {
                case 'BASIC':
                    distribution['BASIC'] = Math.max(50 - levelNum * 2, 15);
                    break;
                case 'FAST':
                    distribution['FAST'] = levelNum >= 3 ? 20 + Math.floor(levelNum / 3) : 0;
                    break;
                case 'HEAVY':
                    distribution['HEAVY'] = levelNum >= 6 ? 15 + Math.floor(levelNum / 4) : 0;
                    break;
                case 'ELITE':
                    distribution['ELITE'] = levelNum >= 10 ? 10 + Math.floor(levelNum / 5) : 0;
                    break;
            }
        });

        return distribution;
    }

    showLevelTransition() {
        const levelData = LEVELS[this.currentLevel - 1];
        document.getElementById('transition-title').textContent = `关卡 ${this.currentLevel}: ${levelData.name}`;
        document.getElementById('transition-subtitle').textContent = levelData.description;

        // 显示关卡目标
        if (levelData.isBossLevel) {
            document.getElementById('transition-objective').textContent = `击败 Boss 及 ${levelData.enemies.total} 个敌人`;
        } else {
            document.getElementById('transition-objective').textContent = `消灭全部 ${levelData.enemies.total} 个敌人，保护基地`;
        }

        this.showOverlay('level-transition');

        setTimeout(() => {
            this.hideOverlay('level-transition');
        }, 2500);
    }

    gameLoop() {
        if (this.state !== GAME_CONFIG.GAME_STATES.PLAYING &&
            this.state !== GAME_CONFIG.GAME_STATES.PAUSED) {
            return;
        }

        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        if (this.state === GAME_CONFIG.GAME_STATES.PLAYING) {
            this.update(deltaTime);
        }

        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }

    update(deltaTime) {
        this.gameTime += deltaTime / 1000;
        this.totalGameTime += deltaTime / 1000;

        // 更新输入
        this.input.update();

        // 更新玩家
        for (const player of this.players) {
            if (player) {
                // active 的玩家正常处理输入和更新
                if (player.active) {
                    player.handleInput(this.input.keys, this);
                }
                // active 或正在复活的玩家都需要 update（用于复活倒计时）
                if (player.active || player.isRespawning) {
                    player.update(deltaTime, this);
                }
            }
        }

        // 生成敌人
        this.spawnEnemies(deltaTime);

        // 更新敌人
        for (const enemy of this.enemies) {
            if (enemy.active) {
                enemy.update(deltaTime, this);
            }
        }
        this.enemies = this.enemies.filter(e => e.active);

        // 更新Boss
        if (this.boss && this.boss.active) {
            this.boss.update(deltaTime, this);
        }

        // 更新子弹
        for (const bullet of this.bullets) {
            if (bullet.active) {
                bullet.update(deltaTime, this);
            }
        }
        this.bullets = this.bullets.filter(b => b.active);

        // 更新道具
        for (const powerUp of this.powerUps) {
            if (powerUp.active) {
                powerUp.update(deltaTime, this);
            }
        }
        this.powerUps = this.powerUps.filter(p => p.active);

        // 更新粒子效果
        this.particleSystem.update();

        // 更新HUD
        this.updateHUD();

        // 检查关卡完成
        this.checkLevelComplete();
    }

    spawnEnemies(deltaTime) {
        // 已经生成足够的敌人
        if (this.levelEnemies.total <= this.enemiesSpawned) return;
        // 场上敌人已达上限
        if (this.enemies.length >= this.levelEnemies.maxEnemies) return;

        this.enemySpawnTimer += deltaTime;

        if (this.enemySpawnTimer >= this.levelEnemies.spawnInterval) {
            this.enemySpawnTimer = 0;

            const levelData = LEVELS[this.currentLevel - 1];
            const spawnPoint = randomChoice(levelData.enemySpawnPoints);

            // 根据分布选择敌人类型
            const enemyType = weightedRandom(this.levelEnemies.typeDistribution);

            const enemy = new EnemyTank(spawnPoint.x, spawnPoint.y, enemyType);
            this.enemies.push(enemy);
            this.enemiesSpawned++;

            // Boss关卡 - 在生成一定数量敌人后生成Boss
            if (levelData.isBossLevel && !this.boss && this.enemiesSpawned === 5) {
                this.spawnBoss();
            }
        }
    }

    spawnBoss() {
        const levelData = LEVELS[this.currentLevel - 1];
        const spawnPoint = levelData.enemySpawnPoints[1]; // 中间出生点

        this.boss = new BossTank(spawnPoint.x, spawnPoint.y);
        this.enemies.push(this.boss);
    }

    addBullet(bullet) {
        this.bullets.push(bullet);
        this.sound.play('shoot');
    }

    spawnPowerUp(x, y) {
        const types = Object.keys(GAME_CONFIG.POWERUP_TYPES);
        const type = randomChoice(types);
        const powerUp = new PowerUp(x, y, type);
        this.powerUps.push(powerUp);
    }

    freezeEnemies(endTime) {
        this.freezeEndTime = endTime;
        for (const enemy of this.enemies) {
            enemy.freeze(endTime);
        }
    }

    destroyAllEnemies() {
        for (const enemy of this.enemies) {
            if (enemy.active && !enemy.isBoss) {
                enemy.destroy();
                this.enemiesDestroyed++;
                createExplosion(this.particleSystem, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 'medium');
            }
        }
        this.enemies = this.enemies.filter(e => e.isBoss || e.active);
    }

    onEnemyDestroyed(enemy) {
        this.enemies = this.enemies.filter(e => e !== enemy);
        this.enemiesDestroyed++;
        this.sound.play('explosion');
    }

    onBossDefeated() {
        this.boss = null;
        this.sound.play('levelComplete');

        // 清除所有剩余敌人
        this.destroyAllEnemies();

        // 通关
        setTimeout(() => {
            this.showVictory();
        }, 1000);
    }

    onBaseDestroyed() {
        this.sound.play('gameOver');
        this.showGameOver();
    }

    checkGameOver() {
        const allDead = this.players.every(p => !p.active && p.lives <= 0);
        if (allDead) {
            this.sound.play('gameOver');
            this.showGameOver();
        }
    }

    checkLevelComplete() {
        // 已经在等待确认
        if (this.levelCompletePending) return;

        const levelData = LEVELS[this.currentLevel - 1];

        // Boss关卡需要击败Boss
        if (levelData.isBossLevel) {
            return; // Boss击败由onBossDefeated处理
        }

        // 普通关卡：所有敌人生成完毕且场上没有敌人
        const allSpawned = this.enemiesSpawned >= this.levelEnemies.total;
        const noneRemaining = this.enemies.length === 0;

        if (allSpawned && noneRemaining) {
            this.onLevelComplete();
        }
    }

    onLevelComplete() {
        this.levelCompletePending = true;
        this.sound.play('levelComplete');

        // 解锁下一关
        if (this.currentLevel < this.maxLevel) {
            this.unlockedLevels = Math.max(this.unlockedLevels, this.currentLevel + 1);
            localStorage.setItem('unlockedLevels', this.unlockedLevels);
        }

        if (this.currentLevel >= this.maxLevel) {
            // 最后一关非Boss关（不应该发生，但保险起见）
            this.showVictory();
        } else {
            // 显示关卡完成确认界面
            this.showLevelComplete();
        }
    }

    showLevelComplete() {
        this.state = GAME_CONFIG.GAME_STATES.PAUSED;

        const totalScore = this.players.reduce((sum, p) => sum + p.score, 0);
        const nextLevelData = LEVELS[this.currentLevel];

        document.getElementById('complete-score').textContent = totalScore;
        document.getElementById('complete-destroyed').textContent = this.enemiesDestroyed;
        document.getElementById('complete-total').textContent = this.levelEnemies.total;
        document.getElementById('complete-time').textContent = formatTime(Math.floor(this.gameTime));
        document.getElementById('next-level-name').textContent = `关卡 ${this.currentLevel + 1}: ${nextLevelData.name}`;

        this.showOverlay('level-complete');
    }

    goToNextLevel() {
        this.currentLevel++;
        this.levelCompletePending = false;
        this.gameTime = 0;
        this.loadLevel(this.currentLevel);
        this.state = GAME_CONFIG.GAME_STATES.PLAYING;
        this.showLevelTransition();
        this.lastFrameTime = performance.now();
    }

    showGameOver() {
        this.state = GAME_CONFIG.GAME_STATES.GAME_OVER;

        const totalScore = this.players.reduce((sum, p) => sum + p.score, 0);
        document.getElementById('final-score').textContent = totalScore;
        document.getElementById('reached-level').textContent = this.currentLevel;
        document.getElementById('gameover-destroyed').textContent = this.enemiesDestroyed;
        document.getElementById('gameover-total').textContent = this.levelEnemies.total;
        document.getElementById('gameover-time').textContent = formatTime(Math.floor(this.gameTime));

        // 更新最高分
        if (totalScore > this.highScore) {
            this.highScore = totalScore;
            localStorage.setItem('highScore', this.highScore);
            document.getElementById('high-score-display').textContent = this.highScore;
        }

        this.showOverlay('game-over');
    }

    showVictory() {
        this.state = GAME_CONFIG.GAME_STATES.VICTORY;

        const totalScore = this.players.reduce((sum, p) => sum + p.score, 0);
        const totalTanks = this.players.reduce((sum, p) => sum + p.tanksDestroyed, 0);

        document.getElementById('victory-score').textContent = totalScore;
        document.getElementById('tanks-destroyed').textContent = totalTanks;
        document.getElementById('total-time').textContent = formatTime(Math.floor(this.totalGameTime));

        // 更新最高分
        if (totalScore > this.highScore) {
            this.highScore = totalScore;
            localStorage.setItem('highScore', this.highScore);
            document.getElementById('high-score-display').textContent = this.highScore;
        }

        // 解锁所有关卡
        this.unlockedLevels = 30;
        localStorage.setItem('unlockedLevels', 30);

        this.showOverlay('victory-screen');
    }

    togglePause() {
        if (this.state === GAME_CONFIG.GAME_STATES.PLAYING) {
            this.state = GAME_CONFIG.GAME_STATES.PAUSED;
            this.showOverlay('pause-menu');
        } else if (this.state === GAME_CONFIG.GAME_STATES.PAUSED) {
            this.state = GAME_CONFIG.GAME_STATES.PLAYING;
            this.hideOverlay('pause-menu');
            this.lastFrameTime = performance.now();
        }
    }

    updateHUD() {
        // 玩家1信息
        if (this.players[0]) {
            document.getElementById('p1-lives').textContent = this.players[0].lives;
            document.getElementById('p1-score').textContent = this.players[0].score;
        }

        // 玩家2信息
        if (this.players[1]) {
            document.getElementById('p2-lives').textContent = this.players[1].lives;
            document.getElementById('p2-score').textContent = this.players[1].score;
        }

        // 关卡和敌人数量
        document.getElementById('current-level').textContent = this.currentLevel;

        // 已击毁 / 总数
        document.getElementById('enemies-destroyed').textContent = this.enemiesDestroyed;
        document.getElementById('enemies-total').textContent = this.levelEnemies.total;

        // 场上剩余敌人数
        document.getElementById('enemy-count').textContent = this.enemies.length;

        // 时间
        document.getElementById('game-timer').textContent = formatTime(Math.floor(this.gameTime));
    }

    render() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 渲染地图（非草地部分）
        this.map.render(this.ctx);

        // 渲染道具
        for (const powerUp of this.powerUps) {
            powerUp.render(this.ctx);
        }

        // 渲染玩家
        for (const player of this.players) {
            if (player && player.active) {
                player.render(this.ctx);
            }
        }

        // 渲染敌人
        for (const enemy of this.enemies) {
            enemy.render(this.ctx);
        }

        // 渲染子弹
        for (const bullet of this.bullets) {
            bullet.render(this.ctx);
        }

        // 渲染粒子效果
        this.particleSystem.draw(this.ctx);

        // 渲染草地（在坦克上方）
        this.map.renderBaseAndGrass(this.ctx);

        // 暂停时的遮罩
        if (this.state === GAME_CONFIG.GAME_STATES.PAUSED) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}
