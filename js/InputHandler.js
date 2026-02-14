// 输入处理器
class InputHandler {
    constructor() {
        this.keys = {};
        this.previousKeys = {};

        this.setupListeners();
    }

    setupListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            // 防止方向键滚动页面
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // 处理窗口失焦
        window.addEventListener('blur', () => {
            this.keys = {};
        });
    }

    isKeyPressed(keyCode) {
        return this.keys[keyCode] === true;
    }

    isKeyJustPressed(keyCode) {
        return this.keys[keyCode] === true && this.previousKeys[keyCode] !== true;
    }

    update() {
        this.previousKeys = { ...this.keys };
    }

    clearKey(keyCode) {
        this.keys[keyCode] = false;
    }

    clearAll() {
        this.keys = {};
    }
}
