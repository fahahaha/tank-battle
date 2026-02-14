// 道具类
class PowerUp extends Entity {
    constructor(x, y, type) {
        super(x, y, 24, 24);

        this.type = type;
        this.config = GAME_CONFIG.POWERUP_TYPES[type];
        this.color = this.config.color;

        this.spawnTime = Date.now();
        this.lifetime = 15000; // 15秒后消失
        this.blinkStartTime = 10000; // 10秒后开始闪烁
        this.animationOffset = Math.random() * Math.PI * 2;
    }

    update(deltaTime, game) {
        // 检查生命周期
        if (Date.now() - this.spawnTime > this.lifetime) {
            this.destroy();
            return;
        }

        // 检查玩家拾取
        for (const player of game.players) {
            if (player && player.active && !player.isRespawning) {
                if (checkRectCollision(this.getBounds(), player.getBounds())) {
                    this.onPickup(player, game);
                    return;
                }
            }
        }
    }

    onPickup(player, game) {
        player.applyPowerUp({ type: this.type, ...this.config }, game);
        this.destroy();

        // 拾取特效
        game.particleSystem.emit(this.x + 12, this.y + 12, 15, {
            vxMin: -3,
            vxMax: 3,
            vyMin: -3,
            vyMax: 3,
            life: 20,
            size: 4,
            color: this.color
        });
    }

    render(ctx) {
        if (!this.active) return;

        const elapsed = Date.now() - this.spawnTime;

        // 闪烁效果
        if (elapsed > this.blinkStartTime) {
            if (Math.floor(elapsed / 200) % 2 === 0) {
                ctx.globalAlpha = 0.5;
            }
        }

        // 浮动动画
        const floatY = Math.sin(Date.now() / 200 + this.animationOffset) * 3;

        // 背景
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x - 2, this.y + floatY - 2, this.width + 4, this.height + 4);

        // 边框
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y + floatY, this.width, this.height);

        // 图标
        ctx.fillStyle = this.color;
        this.renderIcon(ctx, floatY);

        ctx.globalAlpha = 1;
    }

    renderIcon(ctx, floatY) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2 + floatY;

        switch (this.type) {
            case 'star':
                this.drawStar(ctx, centerX, centerY, 5, 10, 5);
                break;
            case 'shield':
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - 8);
                ctx.lineTo(centerX + 8, centerY - 4);
                ctx.lineTo(centerX + 8, centerY + 2);
                ctx.quadraticCurveTo(centerX, centerY + 10, centerX - 8, centerY + 2);
                ctx.lineTo(centerX - 8, centerY - 4);
                ctx.closePath();
                ctx.fill();
                break;
            case 'bomb':
                ctx.beginPath();
                ctx.arc(centerX, centerY + 2, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillRect(centerX - 2, centerY - 10, 4, 6);
                break;
            case 'life':
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('♥', centerX, centerY);
                break;
            case 'freeze':
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('❄', centerX, centerY);
                break;
            case 'rapidFire':
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('>>>', centerX, centerY);
                break;
        }
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }

        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}
