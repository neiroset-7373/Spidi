// Основные переменные игры
let score = 0;
let totalClicks = 0;
let pointsPerClick = 1;
let autoClickers = 0;
let critChance = 0.05; // 5% шанс крита

// DOM элементы
const scoreDisplay = document.getElementById('score');
const totalClicksDisplay = document.getElementById('total-clicks');
const passiveIncomeDisplay = document.getElementById('passive-income');
const spider = document.getElementById('spider');
const clickEffect = document.getElementById('click-effect');
const resetButton = document.getElementById('reset');
const clickSound = document.getElementById('click-sound');
const buyButtons = document.querySelectorAll('.buy-btn');

// Улучшения
const upgrades = {
    clickPower: {
        level: 0,
        baseCost: 10,
        costMultiplier: 1.5,
        effect: () => {
            pointsPerClick += 1;
        }
    },
    autoClicker: {
        level: 0,
        baseCost: 50,
        costMultiplier: 1.8,
        effect: () => {
            autoClickers += 1;
            updatePassiveIncome();
        }
    },
    critChance: {
        level: 0,
        baseCost: 100,
        costMultiplier: 2.0,
        effect: () => {
            critChance += 0.05; // +5%
            if (critChance > 0.5) critChance = 0.5; // максимум 50%
        }
    }
};

// Обновление отображения
function updateScore() {
    scoreDisplay.textContent = Math.floor(score);
}

function updateTotalClicks() {
    totalClicksDisplay.textContent = totalClicks;
}

function updatePassiveIncome() {
    passiveIncomeDisplay.textContent = autoClickers;
}

function updateUpgradeDisplay() {
    Object.keys(upgrades).forEach(upgradeKey => {
        const upgrade = upgrades[upgradeKey];
        const levelSpan = document.querySelector(`[data-upgrade="${upgradeKey}"] .level`);
        const costSpan = document.querySelector(`[data-upgrade="${upgradeKey}"] .buy-btn span`);
        const buyBtn = document.querySelector(`[data-upgrade="${upgradeKey}"] .buy-btn`);
        
        if (levelSpan) levelSpan.textContent = upgrade.level;
        if (costSpan) costSpan.textContent = Math.floor(getUpgradeCost(upgradeKey));
        if (buyBtn) buyBtn.disabled = score < getUpgradeCost(upgradeKey);
    });
}

function getUpgradeCost(upgradeKey) {
    const upgrade = upgrades[upgradeKey];
    return upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level);
}

// Клик по Spidi
spider.addEventListener('click', () => {
    // Увеличение счёта
    let pointsToAdd = pointsPerClick;
    
    // Шанс критического клика
    if (Math.random() < critChance) {
        pointsToAdd *= 2;
        // Эффект "CRIT!"
        showCritEffect();
    }
    
    score += pointsToAdd;
    totalClicks++;
    updateScore();
    updateTotalClicks();
    
    // Эффект анимации клика
    showClickEffect(pointsToAdd);
    
    // Эффект масштабирования
    spider.style.transform = 'scale(0.95)';
    setTimeout(() => {
        spider.style.transform = 'scale(1)';
    }, 150);
    
    // Воспроизведение звука
    clickSound.currentTime = 0;
    clickSound.play().catch(e => console.log('Audio play failed:', e));
});

function showClickEffect(amount) {
    clickEffect.textContent = '+' + amount;
    clickEffect.style.opacity = 1;
    clickEffect.style.transform = 'translate(-50%, -50%) translateY(-40px)';
    
    // Анимация
    setTimeout(() => {
        clickEffect.style.opacity = 0;
        clickEffect.style.transform = 'translate(-50%, -50%) translateY(-80px)';
    }, 500);
}

function showCritEffect() {
    const crit = document.createElement('div');
    crit.textContent = 'CRIT!';
    crit.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: gold;
        font-weight: bold;
        font-size: 2rem;
        text-shadow: 0 0 10px yellow;
        opacity: 0;
        pointer-events: none;
        z-index: 100;
    `;
    
    spider.appendChild(crit);
    
    // Анимация
    setTimeout(() => { crit.style.opacity = 1; }, 10);
    setTimeout(() => { crit.style.opacity = 0; }, 1000);
    setTimeout(() => { crit.remove(); }, 1500);
}

// Покупка улучшения
function buyUpgrade(upgradeKey) {
    const cost = getUpgradeCost(upgradeKey);
    
    if (score >= cost) {
        score -= cost;
        upgrades[upgradeKey].level++;
        upgrades[upgradeKey].effect();
        
        updateScore();
        updateUpgradeDisplay();
    }
}

// Инициализация кнопок улучшений
document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const upgradeKey = e.target.closest('.upgrade-item').dataset.upgrade;
        buyUpgrade(upgradeKey);
    });
});

// Пассивный доход от автокликеров
setInterval(() => {
    if (autoClickers > 0) {
        score += autoClickers;
        updateScore();
    }
}, 1000);

// Обновление состояния каждую секунду
setInterval(() => {
    updateUpgradeDisplay();
}, 100);

// Сброс игры
resetButton.addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите сбросить игру?')) {
        score = 0;
        totalClicks = 0;
        pointsPerClick = 1;
        autoClickers = 0;
        critChance = 0.05;
        
        // Сброс уровней улучшений
        Object.keys(upgrades).forEach(key => {
            upgrades[key].level = 0;
        });
        
        updateScore();
        updateTotalClicks();
        updatePassiveIncome();
        updateUpgradeDisplay();
        
        // Сохранение прогресса (очищаем)
        localStorage.removeItem('spidiClickerSave');
    }
});

// Сохранение и загрузка прогресса
function saveGame() {
    const saveData = {
        score,
        totalClicks,
        pointsPerClick,
        autoClickers,
        critChance,
        upgrades,
        timestamp: Date.now()
    };
    
    try {
        localStorage.setItem('spidiClickerSave', JSON.stringify(saveData));
    } catch (e) {
        console.error('Failed to save game:', e);
    }
}

function loadGame() {
    try {
        const saveData = localStorage.getItem('spidiClickerSave');
        if (saveData) {
            const parsed = JSON.parse(saveData);
            
            // Загрузка основных значений
            score = parsed.score || 0;
            totalClicks = parsed.totalClicks || 0;
            pointsPerClick = parsed.pointsPerClick || 1;
            autoClickers = parsed.autoClickers || 0;
            critChance = parsed.critChance || 0.05;
            
            // Загрузка улучшений
            if (parsed.upgrades) {
                Object.keys(upgrades).forEach(key => {
                    if (parsed.upgrades[key]) {
                        upgrades[key].level = parsed.upgrades[key].level || 0;
                    }
                });
            }
            
            // Применение эффектов улучшений
            upgrades.clickPower.effect();
            upgrades.autoClicker.effect();
            upgrades.critChance.effect();
            
            // Обновление интерфейса
            updateScore();
            updateTotalClicks();
            updatePassiveIncome();
            updateUpgradeDisplay();
            
            console.log('Игра загружена!');
        }
    } catch (e) {
        console.error('Failed to load game:', e);
    }
}

// Автосохранение каждые 30 секунд
setInterval(saveGame, 30000);

// Загрузка игры при старте
window.addEventListener('load', loadGame);

// Ручное сохранение при закрытии страницы
window.addEventListener('beforeunload', saveGame);