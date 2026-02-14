// 基础实体类
class Entity {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.active = true;
        this.id = Math.random().toString(36).substr(2, 9);
    }

    // 获取碰撞盒
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    // 获取中心点
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    // 更新
    update(deltaTime) {
        // 子类实现
    }

    // 渲染
    render(ctx) {
        // 子类实现
    }

    // 销毁
    destroy() {
        this.active = false;
    }
}
