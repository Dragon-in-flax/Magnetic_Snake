
// Ключи, под которыми хранятся данные игрока
export const BALANCE_KEY = 'magneticSnakeBalance';
export const PURCHASED_KEY = 'magneticSnakePurchased';

// Ключ каталога из лабораторной работы №6
export const CATALOG_KEY = 'magneticSnakeModifiers';


// Получает текущий баланс
export function getBalance() {
    return Number(localStorage.getItem(BALANCE_KEY)) || 0;
}


// Сохраняет новый баланс
function saveBalance(balance) {
    localStorage.setItem(BALANCE_KEY, String(balance));

    // Сообщает другим частям сайта, что баланс изменился
    window.dispatchEvent(new Event('walletchange'));
}


// Начисляет очки игроку
export function addPoints(points) {
    if (!Number.isFinite(points) || points <= 0) {
        return;
    }

    const newBalance = getBalance() + points;

    saveBalance(newBalance);
}


// Загружает каталог модификаторов из ЛР6
export function getCatalog() {
    try {
        const rawData = localStorage.getItem(CATALOG_KEY);

        if (!rawData) {
            return [];
        }

        const catalog = JSON.parse(rawData);

        return Array.isArray(catalog) ? catalog : [];

    } catch (error) {
        console.error('Ошибка загрузки каталога:', error);
        return [];
    }
}


// Получает список купленных модификаторов
export function getPurchasedModifiers() {
    try {
        const rawData = localStorage.getItem(PURCHASED_KEY);

        if (!rawData) {
            return [];
        }

        const purchased = JSON.parse(rawData);

        return Array.isArray(purchased) ? purchased : [];

    } catch (error) {
        console.error('Ошибка загрузки инвентаря:', error);
        return [];
    }
}


// Покупает модификатор
export function purchaseModifier(modifierId) {
    const catalog = getCatalog();

    // Ищет товар в каталоге
    const modifier = catalog.find(item => item.id === modifierId);

    if (!modifier) {
        return {
            success: false,
            message: 'Модификатор не найден.'
        };
    }

    const purchased = getPurchasedModifiers();

    // Проверяет, не куплен ли он уже
    const alreadyPurchased = purchased.some(
        item => item.id === modifierId
    );

    if (alreadyPurchased) {
        return {
            success: false,
            message: 'Этот модификатор уже куплен.'
        };
    }

    const balance = getBalance();

    // Проверяет, хватает ли очков
    if (balance < modifier.price) {
        return {
            success: false,
            message: 'Недостаточно очков!'
        };
    }

    // Списывает стоимость
    saveBalance(balance - modifier.price);

    // Добавляет модификатор в инвентарь
    purchased.push(modifier);

    localStorage.setItem(
        PURCHASED_KEY,
        JSON.stringify(purchased)
    );

    // Сообщает странице об изменении инвентаря
    window.dispatchEvent(new Event('inventorychange'));

    return {
        success: true,
        message: `Модификатор «${modifier.name}» куплен!`
    };
}
