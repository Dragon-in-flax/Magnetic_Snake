
import {
    getBalance,
    getCatalog,
    purchaseModifier
} from './economy.js';


// Находит элементы страницы
const balanceElement = document.getElementById('shopBalance');
const cardsContainer = document.getElementById('shopCards');
const messageElement = document.getElementById('shopMessage');


// Названия эффектов для отображения
const EFFECT_LABELS = {
    magnetRadius: 'Радиус магнита',
    snakeSpeed: 'Скорость змейки',
    magnetAccel: 'Сила притяжения'
};


// Создаёт карточку товара
function createShopCard(modifier) {
    const card = document.createElement('article');
    card.className = 'shop-card';

    const icon = document.createElement('span');
    icon.className = 'shop-card-icon';
    icon.textContent = modifier.icon || '❔';

    const name = document.createElement('span');
    name.className = 'shop-card-name';
    name.textContent = modifier.name;

    const description = document.createElement('p');
    description.className = 'shop-card-description';
    description.textContent = modifier.description;

    const effect = document.createElement('p');
    effect.className = 'shop-card-description';
    effect.textContent =
        `${EFFECT_LABELS[modifier.effect] || modifier.effect}: ${modifier.value}`;

    const price = document.createElement('span');
    price.className = 'shop-card-price';
    price.textContent = `Цена: ${modifier.price} очков`;

    const buyButton = document.createElement('button');
    buyButton.type = 'button';
    buyButton.textContent = 'Купить';

    // Обрабатывает нажатие на кнопку
    buyButton.addEventListener('click', () => {
        const result = purchaseModifier(modifier.id);

        messageElement.textContent = result.message;

        // Повторно отображаем магазин после покупки
        renderShop();
    });

    card.append(
        icon,
        name,
        description,
        effect,
        price,
        buyButton
    );

    return card;
}


// Обновляет баланс на странице
function renderBalance() {
    balanceElement.textContent = getBalance();
}


// Отображает каталог
function renderShop() {
    const catalog = getCatalog();

    cardsContainer.replaceChildren();

    renderBalance();

    if (catalog.length === 0) {
        const message = document.createElement('p');

        message.className = 'empty-shop';
        message.textContent =
            'Каталог пуст. Добавь модификаторы через админ-панель.';

        cardsContainer.append(message);
        return;
    }

    catalog.forEach(modifier => {
        const card = createShopCard(modifier);
        cardsContainer.append(card);
    });
}


// Обновляет страницу при изменении баланса
window.addEventListener('walletchange', renderBalance);

// Обновляет страницу при изменении данных в другой вкладке
window.addEventListener('storage', (event) => {
    if (
        event.key === 'magneticSnakeModifiers' ||
        event.key === 'magneticSnakeBalance' ||
        event.key === 'magneticSnakePurchased'
    ) {
        renderShop();
    }
});


// Первоначальная загрузка
renderShop();
