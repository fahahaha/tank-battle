// 基地类
class Base extends Entity {
    constructor(x, y) {
        super(x, y, 30, 30);

        this.isDestroyed = false;
        this.animationTime = 0;
    }

    destroy() {
        this.isDestroyed = true;
        this.active = false;
    }

    render(ctx) {
        if (!this.active) {
            this.renderDestroyed(ctx);
            return;
        }

        // 基地底座
        ctx.fillStyle = '#444';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 基地图案 - 鹰/旗帜
        ctx.fillStyle = GAME_CONFIG.COLORS.BASE;

        // 外框
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

        // 中心图案
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + 5);
        ctx.lineTo(this.x + this.width - 5, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 5);
        ctx.lineTo(this.x + 5, this.y + this.height / 2);
        ctx.closePath();
        ctx.fill();

        // 闪烁效果
        this.animationTime += 0.05;
        const glow = Math.sin(this.animationTime) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(255, 215, 0, ${glow * 0.3})`;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 12, 0, Math.PI * 2);
        ctx.fill();
    }

    renderDestroyed(ctx) {
        // 废墟
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 碎片
        ctx.fillStyle = '#222';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(
                this.x + randomInt(0, this.width - 8),
                this.y + randomInt(0, this.height - 8),
                randomInt(4, 8),
                randomInt(4, 8)
            );
        }

        // 烟雾效果
        if (Date.now() % 1000 < 500) {
            ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y, 10, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
