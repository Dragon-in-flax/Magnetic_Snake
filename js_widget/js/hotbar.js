
const STORAGE_KEY = 'magneticSnakeModifiers';

// Получает HTML-контейнер для карточек
const inventoryContainer = document.getElementById('inventoryCards');

// Текущая выбранная карточка
let selectedModifierId = null;


// Загружает модификаторы из LocalStorage
function loadInventory() {
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);

        if (!rawData) {
            return [];
        }

        const modifiers = JSON.parse(rawData);

        return Array.isArray(modifiers) ? modifiers : [];

    } catch (error) {
        console.error('Ошибка загрузки инвентаря:', error);
        return [];
    }
}


// Переводит название эффекта на русский язык
function getEffectName(effect) {
    const effects = {
        magnetRadius: 'Радиус магнита',
        snakeSpeed: 'Скорость змейки',
        magnetAccel: 'Ускорение магнита'
    };

    return effects[effect] || effect;
}


// Создаёт одну карточку модификатора
function createModifierCard(modifier) {
    const card = document.createElement('button');

    card.className = 'modifier-card';
    card.type = 'button';
    card.dataset.id = modifier.id;
    card.setAttribute('aria-pressed', 'false');

    const icon = document.createElement('span');
    icon.className = 'modifier-icon';
    icon.textContent = modifier.icon || '❔';

    const name = document.createElement('span');
    name.className = 'modifier-name';
    name.textContent = modifier.name || 'Без названия';

    const description = document.createElement('span');
    description.className = 'modifier-description';
    description.textContent = modifier.description || '';

    const stats = document.createElement('span');
    stats.className = 'modifier-stats';
    stats.textContent =
        `${getEffectName(modifier.effect)}: ${modifier.value}`;

    const price = document.createElement('span');
    price.className = 'modifier-price';
    price.textContent = `Цена: ${modifier.price}`;

    card.append(icon, name, description, stats, price);

    // Обработка выбора карточки
    card.addEventListener('click', () => {
        selectModifier(modifier);
    });

    return card;
}


// Выбирает модификатор
function selectModifier(modifier) {
    selectedModifierId = modifier.id;

    // Передаёт выбранную запись игровому виджету
    if (window.SnakeWidget) {
        window.SnakeWidget.selectedModifier = modifier;
    }

    // Обновляет внешний вид карточек
    renderInventory();

    console.log('Выбран модификатор:', modifier);
}


// Отображает весь инвентарь
function renderInventory() {
    const modifiers = loadInventory();

    inventoryContainer.replaceChildren();

    if (modifiers.length === 0) {
        const message = document.createElement('p');

        message.className = 'empty-inventory';
        message.textContent = 'Инвентарь пока пуст.';

        inventoryContainer.append(message);
        return;
    }

    modifiers.forEach((modifier) => {
        const card = createModifierCard(modifier);

        // Выделяет выбранную карточку
        if (modifier.id === selectedModifierId) {
            card.classList.add('selected');
            card.setAttribute('aria-pressed', 'true');
        }

        inventoryContainer.append(card);
    });
}


// Обновляет инвентарь при изменении LocalStorage
window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
        renderInventory();
    }
});


// Повторно проверяем данные при возвращении на страницу
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        renderInventory();
    }
});


// Первоначальная загрузка карточек
renderInventory();
