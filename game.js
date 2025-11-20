// Получаем элементы
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const menuButton = document.getElementById('menuButton');
const scoreElement = document.getElementById('score');
const bonusScoreElement = document.getElementById('bonusScore');
const highscoreElement = document.getElementById('highscore');
const finalScoreElement = document.getElementById('finalScore');
const finalBonusScoreElement = document.getElementById('finalBonusScore');
const finalPowerupsCollectedElement = document.getElementById('finalPowerupsCollected');
const newRecordElement = document.getElementById('newRecord');
const difficultyBadge = document.getElementById('difficultyBadge');
const skinBadge = document.getElementById('skinBadge');
const powerupIndicators = document.getElementById('powerupIndicators');

// Устанавливаем размеры канваса
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = Math.min(850, container.clientWidth - 60);
    canvas.height = 500;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Игровые переменные
let gameRunning = false;
let score = 0;
let bonusScore = 0;
let powerupsCollected = 0;
let highscore = localStorage.getItem('highscore') || 0;
highscoreElement.textContent = highscore;

// Выбранные настройки
let selectedSkin = localStorage.getItem('selectedSkin') || 'galaxy';
let selectedDifficulty = localStorage.getItem('selectedDifficulty') || 'normal';

// Конфигурации скинов
const skinsConfig = {
    fire: {
        name: '🔥 Огонь',
        colors: ['#ff4500', '#ff8c00'],
        particleColor: '#ff6b35',
        glowColor: '#ff4500'
    },
    ice: {
        name: '❄️ Лёд', 
        colors: ['#00ffff', '#4169e1'],
        particleColor: '#87ceeb',
        glowColor: '#00ffff'
    },
    electric: {
        name: '⚡ Молния',
        colors: ['#ffff00', '#ffd700'],
        particleColor: '#ffff00',
        glowColor: '#ffff00'
    },
    rainbow: {
        name: '🌈 Радуга',
        colors: ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'],
        particleColor: '#ffffff',
        glowColor: '#ffffff'
    },
    neon: {
        name: '💎 Неон',
        colors: ['#ff00ff', '#00ffff'],
        particleColor: '#ff69b4',
        glowColor: '#ff00ff'
    },
    galaxy: {
        name: '🌌 Галактика',
        colors: ['#4b0082', '#000080', '#000000'],
        particleColor: '#9370db',
        glowColor: '#8a2be2'
    }
};

// Конфигурации сложности
const difficultiesConfig = {
    easy: {
        name: '😊 ЛЁГКИЙ',
        speed: 2,
        spawnRate: 150,
        jumpPower: -14,
        gravity: 0.5,
        description: 'Медленная скорость, легко играть'
    },
    normal: {
        name: '😎 НОРМАЛЬНЫЙ',
        speed: 3,
        spawnRate: 120,
        jumpPower: -12,
        gravity: 0.6,
        description: 'Сбалансированная игра'
    },
    hard: {
        name: '😈 СЛОЖНЫЙ',
        speed: 4,
        spawnRate: 90,
        jumpPower: -11,
        gravity: 0.7,
        description: 'Высокая скорость, больше препятствий'
    },
    insane: {
        name: '💀 БЕЗУМИЕ',
        speed: 6,
        spawnRate: 60,
        jumpPower: -10,
        gravity: 0.8,
        description: 'Максимальная сложность!'
    }
};

// Конфигурации пауэр-апов
const powerupsConfig = {
    shield: {
        name: '🛡️ Щит',
        icon: '🛡️',
        duration: 10000, // 10 секунд
        color: '#00ffff',
        effect: 'protection'
    },
    timeSlow: {
        name: '⏰ Замедление',
        icon: '⏰',
        duration: 8000, // 8 секунд
        color: '#ff69b4',
        effect: 'time_slow'
    },
    speedBoost: {
        name: '🚀 Ускорение',
        icon: '🚀',
        duration: 6000, // 6 секунд
        color: '#ffff00',
        effect: 'speed_boost'
    },
    magnet: {
        name: '🧲 Магнит',
        icon: '🧲',
        duration: 12000, // 12 секунд
        color: '#ff00ff',
        effect: 'magnet'
    }
};

// Конфигурации бонусов
const bonusesConfig = {
    star: {
        name: '⭐ Звезда',
        icon: '⭐',
        points: 10,
        color: '#ffd700',
        size: 15
    },
    diamond: {
        name: '💎 Алмаз',
        icon: '💎',
        points: 50,
        color: '#00ffff',
        size: 20
    },
    coin: {
        name: '🪙 Монета',
        icon: '🪙',
        points: 25,
        color: '#ffed4e',
        size: 18
    }
};

// Игрок (шарик)
const player = {
    x: 150,
    y: 300,
    radius: 20,
    velocity: 0,
    gravity: difficultiesConfig[selectedDifficulty].gravity,
    jumpPower: difficultiesConfig[selectedDifficulty].jumpPower,
    color: skinsConfig[selectedSkin].colors[0],
    trail: [],
    skin: selectedSkin,
    currentColors: skinsConfig[selectedSkin].colors,
    // Активные пауэр-апы
    activePowerups: {
        shield: null,
        timeSlow: null,
        speedBoost: null,
        magnet: null
    }
};

// Игровые объекты (массивы)
let obstacles = [];
let bonusItems = [];
let powerupItems = [];
let obstacleSpeed = difficultiesConfig[selectedDifficulty].speed;
let obstacleSpawnRate = difficultiesConfig[selectedDifficulty].spawnRate;
let frameCount = 0;

// Частицы для эффектов
let particles = [];

// Таймеры спавна
let bonusSpawnTimer = 0;
let powerupSpawnTimer = 0;

// Обновление бейджей
function updateBadges() {
    difficultyBadge.textContent = difficultiesConfig[selectedDifficulty].name;
    skinBadge.textContent = skinsConfig[selectedSkin].name;
}

// Инициализация настроек
function initSettings() {
    const activeBall = document.querySelector(`.ball-option[data-skin="${selectedSkin}"]`);
    const activeDifficulty = document.querySelector(`.difficulty-option[data-difficulty="${selectedDifficulty}"]`);
    
    if (activeBall) activeBall.classList.add('active');
    if (activeDifficulty) activeDifficulty.classList.add('active');
    
    updateBadges();
}

// Обработка выбора скина
document.querySelectorAll('.ball-option').forEach(option => {
    option.addEventListener('click', () => {
        document.querySelectorAll('.ball-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        
        selectedSkin = option.dataset.skin;
        player.skin = selectedSkin;
        player.currentColors = skinsConfig[selectedSkin].colors;
        localStorage.setItem('selectedSkin', selectedSkin);
        updateBadges();
    });
});

// Обработка выбора сложности
document.querySelectorAll('.difficulty-option').forEach(option => {
    option.addEventListener('click', () => {
        document.querySelectorAll('.difficulty-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        
        selectedDifficulty = option.dataset.difficulty;
        localStorage.setItem('selectedDifficulty', selectedDifficulty);
        updateBadges();
    });
});

// Класс препятствия
class Obstacle {
    constructor() {
        this.width = 40 + Math.random() * 30;
        this.height = 100 + Math.random() * 200;
        this.x = canvas.width;
        this.gap = 150 + Math.random() * 50;
        this.passed = false;
        
        this.type = Math.random() < 0.3 ? 'both' : (Math.random() < 0.5 ? 'top' : 'bottom');
        
        const hue = Math.random() * 360;
        this.color = `hsl(${hue}, 70%, 50%)`;
        this.glowColor = `hsl(${hue}, 70%, 60%)`;
    }
    
    update() {
        this.x -= obstacleSpeed;
    }
    
    draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.glowColor;
        
        ctx.fillStyle = this.color;
        
        if (this.type === 'top' || this.type === 'both') {
            ctx.fillRect(this.x, 0, this.width, this.height);
            
            const gradient = ctx.createLinearGradient(this.x, 0, this.x + this.width, this.height);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
            gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(this.x + 3, 3, this.width - 6, this.height - 6);
        }
        
        if (this.type === 'bottom' || this.type === 'both') {
            const bottomHeight = this.type === 'both' ? 
                canvas.height - this.height - this.gap : 
                this.height;
            const bottomY = this.type === 'both' ? 
                this.height + this.gap : 
                canvas.height - bottomHeight;
            
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, bottomY, this.width, bottomHeight);
            
            const gradient2 = ctx.createLinearGradient(this.x, bottomY, this.x + this.width, bottomY + bottomHeight);
            gradient2.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
            gradient2.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
            gradient2.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
            
            ctx.fillStyle = gradient2;
            ctx.fillRect(this.x + 3, bottomY + 3, this.width - 6, bottomHeight - 6);
        }
        
        ctx.restore();
    }
    
    isOffScreen() {
        return this.x + this.width < 0;
    }
    
    collidesWith(p) {
        // Если есть щит, игрок неуязвим
        if (p.activePowerups.shield) {
            return false;
        }
        
        const closest = {
            x: Math.max(this.x, Math.min(p.x, this.x + this.width)),
            y: 0
        };
        
        if (this.type === 'top' || this.type === 'both') {
            closest.y = Math.max(0, Math.min(p.y, this.height));
            const distance = Math.sqrt(
                (p.x - closest.x) ** 2 + (p.y - closest.y) ** 2
            );
            if (distance < p.radius) return true;
        }
        
        if (this.type === 'bottom' || this.type === 'both') {
            const bottomY = this.type === 'both' ? 
                this.height + this.gap : 
                canvas.height - this.height;
            const bottomHeight = this.type === 'both' ? 
                canvas.height - this.height - this.gap : 
                this.height;
            
            closest.y = Math.max(bottomY, Math.min(p.y, bottomY + bottomHeight));
            const distance = Math.sqrt(
                (p.x - closest.x) ** 2 + (p.y - closest.y) ** 2
            );
            if (distance < p.radius) return true;
        }
        
        return false;
    }
}

// Класс бонуса
class BonusItem {
    constructor(type) {
        this.type = type;
        this.x = canvas.width + 50;
        this.y = 100 + Math.random() * (canvas.height - 200);
        this.size = bonusesConfig[type].size;
        this.passed = false;
        this.vx = -2 - Math.random() * 2;
        this.vy = Math.sin(Math.random() * Math.PI * 2) * 0.5;
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.originalY = this.y;
        this.floatOffset = 0;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy + Math.sin(this.floatOffset) * 0.5;
        this.floatOffset += 0.1;
        this.rotation += this.rotationSpeed;
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Свечение
        ctx.shadowBlur = 15;
        ctx.shadowColor = bonusesConfig[this.type].color;
        
        // Фон
        ctx.fillStyle = bonusesConfig[this.type].color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(-this.size * 0.3, -this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    isOffScreen() {
        return this.x + this.size < 0;
    }
    
    collidesWith(p) {
        const distance = Math.sqrt(
            (this.x - p.x) ** 2 + (this.y - p.y) ** 2
        );
        return distance < (this.size + p.radius);
    }
}

// Класс пауэр-апа
class PowerupItem {
    constructor(type) {
        this.type = type;
        this.x = canvas.width + 50;
        this.y = 150 + Math.random() * (canvas.height - 300);
        this.size = 25;
        this.passed = false;
        this.vx = -1.5;
        this.vy = Math.sin(Math.random() * Math.PI * 2) * 0.3;
        this.pulseScale = 1;
        this.pulseDirection = 1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Пульсация
        this.pulseScale += this.pulseDirection * 0.05;
        if (this.pulseScale > 1.2 || this.pulseScale < 0.8) {
            this.pulseDirection *= -1;
        }
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.pulseScale, this.pulseScale);
        
        // Внешнее свечение
        ctx.shadowBlur = 20;
        ctx.shadowColor = powerupsConfig[this.type].color;
        
        // Основной круг
        ctx.fillStyle = powerupsConfig[this.type].color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутреннее свечение
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    isOffScreen() {
        return this.x + this.size < 0;
    }
    
    collidesWith(p) {
        const distance = Math.sqrt(
            (this.x - p.x) ** 2 + (this.y - p.y) ** 2
        );
        return distance < (this.size + p.radius);
    }
}

// Класс частицы
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8;
        this.radius = Math.random() * 3 + 2;
        this.color = color;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.vy += 0.2;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Создание частиц
function createParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Создание индикатора пауэр-апа
function createPowerupIndicator(type) {
    const indicator = document.createElement('div');
    indicator.className = 'powerup-indicator';
    indicator.innerHTML = `
        <span class="powerup-icon">${powerupsConfig[type].icon}</span>
        <span class="powerup-name">${powerupsConfig[type].name}</span>
        <span class="powerup-timer">10.0s</span>
    `;
    powerupIndicators.appendChild(indicator);
    return indicator;
}

// Активация пауэр-апа
function activatePowerup(type) {
    const powerupConfig = powerupsConfig[type];
    player.activePowerups[type] = {
        endTime: Date.now() + powerupConfig.duration,
        indicator: createPowerupIndicator(type)
    };
    
    // Специальные эффекты
    switch (powerupConfig.effect) {
        case 'speed_boost':
            player.jumpPower *= 1.3;
            break;
        case 'time_slow':
            // Замедление времени обрабатывается в игровом цикле
            break;
    }
    
    powerupsCollected++;
    createParticles(player.x, player.y, powerupConfig.color, 20);
}

// Деактивация пауэр-апа
function deactivatePowerup(type) {
    const powerupConfig = powerupsConfig[type];
    
    // Удаление индикатора
    if (player.activePowerups[type]?.indicator) {
        player.activePowerups[type].indicator.remove();
    }
    
    // Отмена эффектов
    switch (powerupConfig.effect) {
        case 'speed_boost':
            player.jumpPower /= 1.3;
            break;
        case 'time_slow':
            break;
    }
    
    player.activePowerups[type] = null;
}

// Обновление таймеров пауэр-апов
function updatePowerupTimers() {
    const now = Date.now();
    for (const [type, powerup] of Object.entries(player.activePowerups)) {
        if (powerup && now >= powerup.endTime) {
            deactivatePowerup(type);
        } else if (powerup) {
            const timeLeft = Math.max(0, (powerup.endTime - now) / 1000);
            powerup.indicator.querySelector('.powerup-timer').textContent = timeLeft.toFixed(1) + 's';
        }
    }
}

// Обработка прыжка
function jump() {
    if (!gameRunning) return;
    player.velocity = player.jumpPower;
    createParticles(player.x, player.y + player.radius, skinsConfig[player.skin].particleColor, 5);
}

// События
canvas.addEventListener('click', jump);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', () => {
    gameOverScreen.classList.add('hidden');
    startGame();
});

menuButton.addEventListener('click', () => {
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// Инициализация игры
function initGame() {
    const difficulty = difficultiesConfig[selectedDifficulty];
    
    player.x = 150;
    player.y = canvas.height / 2;
    player.velocity = 0;
    player.trail = [];
    player.gravity = difficulty.gravity;
    player.jumpPower = difficulty.jumpPower;
    
    // Сброс пауэр-апов
    for (const type in player.activePowerups) {
        if (player.activePowerups[type]) {
            deactivatePowerup(type);
        }
    }
    
    obstacles = [];
    bonusItems = [];
    powerupItems = [];
    particles = [];
    score = 0;
    bonusScore = 0;
    powerupsCollected = 0;
    obstacleSpeed = difficulty.speed;
    obstacleSpawnRate = difficulty.spawnRate;
    frameCount = 0;
    bonusSpawnTimer = 0;
    powerupSpawnTimer = 0;
    scoreElement.textContent = 0;
    bonusScoreElement.textContent = 0;
}

// Старт игры
function startGame() {
    initGame();
    startScreen.classList.add('hidden');
    gameRunning = true;
    gameLoop();
}

// Завершение игры
function gameOver() {
    gameRunning = false;
    
    createParticles(player.x, player.y, skinsConfig[player.skin].particleColor, 30);
    createParticles(player.x, player.y, '#FFD700', 20);
    
    const totalScore = score + bonusScore;
    
    if (totalScore > highscore) {
        highscore = totalScore;
        localStorage.setItem('highscore', highscore);
        highscoreElement.textContent = highscore;
        newRecordElement.classList.remove('hidden');
    } else {
        newRecordElement.classList.add('hidden');
    }
    
    finalScoreElement.textContent = totalScore;
    finalBonusScoreElement.textContent = bonusScore;
    finalPowerupsCollectedElement.textContent = powerupsCollected;
    
    setTimeout(() => {
        gameOverScreen.classList.remove('hidden');
    }, 500);
}

// Обновление игры
function update() {
    // Обновление таймеров пауэр-апов
    updatePowerupTimers();
    
    // Применение эффектов пауэр-апов
    let timeMultiplier = 1;
    if (player.activePowerups.timeSlow) {
        timeMultiplier = 0.5;
    }
    
    // Обновляем игрока
    player.velocity += player.gravity * timeMultiplier;
    player.y += player.velocity * timeMultiplier;
    
    // Добавляем след
    player.trail.push({ x: player.x, y: player.y });
    if (player.trail.length > 10) {
        player.trail.shift();
    }
    
    // Проверка столкновений с границами
    if (player.y - player.radius < 0) {
        player.y = player.radius;
        player.velocity = 0;
    }
    if (player.y + player.radius > canvas.height) {
        gameOver();
        return;
    }
    
    // Спавн препятствий
    frameCount++;
    if (frameCount % obstacleSpawnRate === 0) {
        obstacles.push(new Obstacle());
    }
    
    // Спавн бонусов (каждые 3-5 секунд)
    bonusSpawnTimer++;
    if (bonusSpawnTimer > 180 + Math.random() * 120) {
        const bonusTypes = Object.keys(bonusesConfig);
        const randomType = bonusTypes[Math.floor(Math.random() * bonusTypes.length)];
        bonusItems.push(new BonusItem(randomType));
        bonusSpawnTimer = 0;
    }
    
    // Спавн пауэр-апов (каждые 8-12 секунд)
    powerupSpawnTimer++;
    if (powerupSpawnTimer > 480 + Math.random() * 240) {
        const powerupTypes = Object.keys(powerupsConfig);
        const randomType = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
        powerupItems.push(new PowerupItem(randomType));
        powerupSpawnTimer = 0;
    }
    
    // Обновляем препятствия
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].update();
        
        // Проверка столкновений
        if (obstacles[i].collidesWith(player)) {
            gameOver();
            return;
        }
        
        // Начисление очков
        if (!obstacles[i].passed && obstacles[i].x + obstacles[i].width < player.x) {
            obstacles[i].passed = true;
            score++;
            scoreElement.textContent = score;
            createParticles(player.x, player.y, '#FFD700', 8);
            
            // Увеличение сложности
            if (score % 5 === 0) {
                obstacleSpeed += 0.3;
            }
            if (score % 10 === 0 && obstacleSpawnRate > 60) {
                obstacleSpawnRate -= 10;
            }
        }
        
        if (obstacles[i].isOffScreen()) {
            obstacles.splice(i, 1);
        }
    }
    
    // Обновляем бонусы
    for (let i = bonusItems.length - 1; i >= 0; i--) {
        bonusItems[i].update();
        
        // Проверка сбора
        if (bonusItems[i].collidesWith(player)) {
            const bonusType = bonusItems[i].type;
            bonusScore += bonusesConfig[bonusType].points;
            bonusScoreElement.textContent = bonusScore;
            createParticles(bonusItems[i].x, bonusItems[i].y, bonusesConfig[bonusType].color, 15);
            bonusItems.splice(i, 1);
            continue;
        }
        
        if (bonusItems[i].isOffScreen()) {
            bonusItems.splice(i, 1);
        }
    }
    
    // Обновляем пауэр-апы
    for (let i = powerupItems.length - 1; i >= 0; i--) {
        powerupItems[i].update();
        
        // Проверка сбора
        if (powerupItems[i].collidesWith(player)) {
            const powerupType = powerupItems[i].type;
            activatePowerup(powerupType);
            powerupItems.splice(i, 1);
            continue;
        }
        
        if (powerupItems[i].isOffScreen()) {
            powerupItems.splice(i, 1);
        }
    }
    
    // Обновляем частицы
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Отрисовка игры
function draw() {
    // Очистка канваса с космическим градиентом
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a3e');
    gradient.addColorStop(0.5, '#0f0f2e');
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем анимированные звёзды на фоне игры
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (let i = 0; i < 5; i++) {
        const starX = ((frameCount * 0.5 + i * 150) % (canvas.width + 100)) - 50;
        const starY = 50 + i * 80;
        ctx.beginPath();
        ctx.arc(starX, starY, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Рисуем след игрока
    for (let i = 0; i < player.trail.length; i++) {
        const t = player.trail[i];
        const alpha = (i / player.trail.length) * 0.4;
        ctx.save();
        ctx.globalAlpha = alpha;
        
        if (player.skin === 'rainbow') {
            const hue = (i * 60) % 360;
            ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
        } else {
            ctx.fillStyle = skinsConfig[player.skin].glowColor;
        }
        
        ctx.beginPath();
        ctx.arc(t.x, t.y, player.radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    // Рисуем препятствия
    obstacles.forEach(obstacle => obstacle.draw());
    
    // Рисуем бонусы
    bonusItems.forEach(bonus => bonus.draw());
    
    // Рисуем пауэр-апы
    powerupItems.forEach(powerup => powerup.draw());
    
    // Рисуем игрока с эффектами пауэр-апов
    ctx.save();
    
    // Применяем эффекты пауэр-апов к визуалу игрока
    if (player.activePowerups.shield) {
        ctx.shadowBlur = 35;
        ctx.shadowColor = '#00ffff';
    } else if (player.activePowerups.speedBoost) {
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ffff00';
    } else if (player.activePowerups.magnet) {
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ff00ff';
    } else {
        ctx.shadowBlur = 25;
        ctx.shadowColor = skinsConfig[player.skin].glowColor;
    }
    
    if (player.skin === 'rainbow') {
        const rainbowGradient = ctx.createRadialGradient(
            player.x - 5, player.y - 5, 0,
            player.x, player.y, player.radius
        );
        rainbowGradient.addColorStop(0, '#ffffff');
        rainbowGradient.addColorStop(0.16, '#ff0000');
        rainbowGradient.addColorStop(0.33, '#ffff00');
        rainbowGradient.addColorStop(0.5, '#00ff00');
        rainbowGradient.addColorStop(0.66, '#0000ff');
        rainbowGradient.addColorStop(0.83, '#4b0082');
        rainbowGradient.addColorStop(1, '#9400d3');
        ctx.fillStyle = rainbowGradient;
    } else {
        const skinGradient = ctx.createRadialGradient(
            player.x - 5, player.y - 5, 0,
            player.x, player.y, player.radius
        );
        if (player.currentColors.length >= 2) {
            skinGradient.addColorStop(0, player.currentColors[1]);
            skinGradient.addColorStop(0.5, player.currentColors[0]);
            skinGradient.addColorStop(1, '#000000');
        } else {
            skinGradient.addColorStop(0, player.currentColors[0]);
            skinGradient.addColorStop(1, '#333333');
        }
        ctx.fillStyle = skinGradient;
    }
    
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Блик
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(player.x - 5, player.y - 5, player.radius / 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // Рисуем частицы
    particles.forEach(particle => particle.draw());
}

// Главный игровой цикл
function gameLoop() {
    if (!gameRunning) return;
    
    update();
    draw();
    
    requestAnimationFrame(gameLoop);
}

// Инициализация
initSettings();
initGame();
