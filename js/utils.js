// 工具函数

// 碰撞检测 - 矩形碰撞
function checkRectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 获取两矩形之间的距离
function getDistance(rect1, rect2) {
    const centerX1 = rect1.x + rect1.width / 2;
    const centerY1 = rect1.y + rect1.height / 2;
    const centerX2 = rect2.x + rect2.width / 2;
    const centerY2 = rect2.y + rect2.height / 2;
    return Math.sqrt(Math.pow(centerX2 - centerX1, 2) + Math.pow(centerY2 - centerY1, 2));
}

// 规范化方向向量
function normalizeDirection(dx, dy) {
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length === 0) return { x: 0, y: 0 };
    return { x: dx / length, y: dy / length };
}

// 随机数生成
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

// 随机选择数组元素
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// 根据权重随机选择
function weightedRandom(weights) {
    const total = Object.values(weights).reduce((sum, w) => sum + w, 0);
    let random = Math.random() * total;

    for (const [key, weight] of Object.entries(weights)) {
        random -= weight;
        if (random <= 0) return key;
    }
    return Object.keys(weights)[0];
}

// 角度转换
function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function radiansToDegrees(radians) {
    return radians * (180 / Math.PI);
}

// 获取方向对应的角度
function getDirectionAngle(direction) {
    const angles = {
        0: 0,    // UP
        1: 90,   // RIGHT
        2: 180,  // DOWN
        3: 270   // LEFT
    };
    return angles[direction] || 0;
}

// 绘制旋转的图形
function drawRotatedRect(ctx, x, y, width, height, angle, color) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(degreesToRadians(angle));
    ctx.fillStyle = color;
    ctx.fillRect(-width / 2, -height / 2, width, height);
    ctx.restore();
}

// 绘制坦克履带
function drawTankTracks(ctx, x, y, size, direction, color) {
    ctx.fillStyle = color;
    const trackWidth = size * 0.15;
    const trackOffset = size * 0.35;

    if (direction === 0 || direction === 2) {
        // 上下方向
        ctx.fillRect(x + trackOffset, y, trackWidth, size);
        ctx.fillRect(x + size - trackOffset - trackWidth, y, trackWidth, size);
    } else {
        // 左右方向
        ctx.fillRect(x, y + trackOffset, size, trackWidth);
        ctx.fillRect(x, y + size - trackOffset - trackWidth, size, trackWidth);
    }
}

// 格式化时间
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 深拷贝
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// 检查点是否在矩形内
function isPointInRect(point, rect) {
    return point.x >= rect.x &&
           point.x <= rect.x + rect.width &&
           point.y >= rect.y &&
           point.y <= rect.y + rect.height;
}

// 获取矩形中心点
function getRectCenter(rect) {
    return {
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2
    };
}

// 限制值在范围内
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// 线性插值
function lerp(start, end, t) {
    return start + (end - start) * t;
}

// 缓动函数
const Easing = {
    linear: t => t,
    easeInQuad: t => t * t,
    easeOutQuad: t => t * (2 - t),
    easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: t => t * t * t,
    easeOutCubic: t => (--t) * t * t + 1
};

// 震动效果
function shakePosition(x, y, intensity) {
    return {
        x: x + randomFloat(-intensity, intensity),
        y: y + randomFloat(-intensity, intensity)
    };
}

// 创建渐变颜色
function createGradient(ctx, x1, y1, x2, y2, colorStops) {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    colorStops.forEach(([offset, color]) => {
        gradient.addColorStop(offset, color);
    });
    return gradient;
}

// 粒子效果生成器
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, config) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: randomFloat(config.vxMin || -2, config.vxMax || 2),
                vy: randomFloat(config.vyMin || -2, config.vyMax || 2),
                life: config.life || 30,
                maxLife: config.life || 30,
                size: config.size || 3,
                color: config.color || '#ffff00',
                gravity: config.gravity || 0
            });
        }
    }

    update() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.life--;
            return p.life > 0;
        });
    }

    draw(ctx) {
        this.particles.forEach(p => {
            const alpha = p.life / p.maxLife;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }

    clear() {
        this.particles = [];
    }
}

// 爆炸效果
function createExplosion(particleSystem, x, y, size) {
    const count = size === 'small' ? 10 : size === 'medium' ? 20 : 30;
    const particleSize = size === 'small' ? 3 : size === 'medium' ? 5 : 8;

    particleSystem.emit(x, y, count, {
        vxMin: -4,
        vxMax: 4,
        vyMin: -4,
        vyMax: 4,
        life: 20 + randomInt(0, 10),
        size: particleSize,
        color: '#ff6600',
        gravity: 0.1
    });

    particleSystem.emit(x, y, count / 2, {
        vxMin: -2,
        vxMax: 2,
        vyMin: -2,
        vyMax: 2,
        life: 30 + randomInt(0, 15),
        size: particleSize * 1.5,
        color: '#ffff00',
        gravity: 0.05
    });
}
