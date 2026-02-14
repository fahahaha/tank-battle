// 主入口文件
document.addEventListener('DOMContentLoaded', () => {
    // 初始化游戏
    const game = new Game();

    // 添加一些CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }

        .menu-btn:hover {
            animation: pulse 0.3s ease-in-out;
        }

        .level-btn:not(:disabled):hover {
            animation: pulse 0.2s ease-in-out;
        }
    `;
    document.head.appendChild(style);

    // 防止右键菜单
    document.addEventListener('contextmenu', (e) => {
        if (e.target.tagName === 'CANVAS') {
            e.preventDefault();
        }
    });

    // 显示欢迎信息
    console.log('%c🎮 坦克大战 - 30关卡双人版 🎮', 'color: #00ffff; font-size: 20px; font-weight: bold;');
    console.log('%c操作说明:', 'color: #ffd700; font-size: 14px;');
    console.log('%c玩家1: WASD移动, J射击, K技能', 'color: #4488ff;');
    console.log('%c玩家2: 方向键移动, 1射击, 2技能', 'color: #44ff88;');
    console.log('%cESC/L/3 暂停游戏', 'color: #ff6666;');

    // 预加载关卡选择
    function updateLevelButtons() {
        const buttons = document.querySelectorAll('.level-btn');
        buttons.forEach((btn, index) => {
            btn.disabled = (index + 1) > game.unlockedLevels;
        });
    }

    // 定期更新关卡按钮状态
    setInterval(updateLevelButtons, 1000);
});
