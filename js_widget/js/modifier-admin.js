const STORAGE_KEY = 'magneticSnakeModifiers';

const EFFECT_LABELS = {
    magnetRadius: 'Радиус магнита',
    snakeSpeed: 'Скорость змейки',
    magnetAccel: 'Сила притяжения'
};

const form = document.getElementById('modifierForm');
const formTitle = document.getElementById('formTitle');
const formMode = document.getElementById('formMode');
const submitButton = document.getElementById('submitButton');
const cancelEditButton = document.getElementById('cancelEditButton');
const formMessage = document.getElementById('formMessage');
const tableBody = document.getElementById('modifierTableBody');
const emptyState = document.getElementById('emptyState');
const modifierCount = document.getElementById('modifierCount');
const searchInput = document.getElementById('searchInput');
const effectFilter = document.getElementById('effectFilter');

let modifiers = loadModifiers();
let editingId = null;

function loadModifiers() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('Не удалось прочитать модификаторы из LocalStorage:', error);
        return [];
    }
}

function saveModifiers() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(modifiers));
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

function getFormData() {
    return {
        name: document.getElementById('modifierName').value.trim(),
        icon: document.getElementById('modifierIcon').value.trim(),
        description: document.getElementById('modifierDescription').value.trim(),
        price: Number(document.getElementById('modifierPrice').value),
        effect: document.getElementById('modifierEffect').value,
        value: Number(document.getElementById('modifierValue').value)
    };
}

function validateModifier(data) {
    const errors = {};
    if (!data.name) errors.name = 'Укажи название.';
    if (!data.icon) errors.icon = 'Добавь иконку.';
    if (!data.description) errors.description = 'Добавь описание.';
    if (!Number.isInteger(data.price) || data.price <= 0) errors.price = 'Стоимость должна быть целым числом больше нуля.';
    if (!Object.hasOwn(EFFECT_LABELS, data.effect)) errors.effect = 'Выбери характеристику.';
    if (!Number.isFinite(data.value) || data.value <= 0) errors.value = 'Значение должно быть больше нуля.';
    return errors;
}

function showErrors(errors) {
    for (const field of ['name', 'icon', 'description', 'price', 'effect', 'value']) {
        document.getElementById(`${field}Error`).textContent = errors[field] || '';
    }
}

function renderEditRow(item) {
    return `
        <tr data-id="${escapeHtml(item.id)}" class="editing-row">
            <td>
                <input data-field="icon" aria-label="Иконка" value="${escapeHtml(item.icon)}" maxlength="8" placeholder="🧲">
                <input data-field="name" aria-label="Название" value="${escapeHtml(item.name)}" maxlength="40" required>
                <input data-field="description" aria-label="Описание" value="${escapeHtml(item.description)}" maxlength="120" required>
            </td>
            <td><input data-field="price" aria-label="Стоимость" type="number" min="1" step="1" value="${escapeHtml(item.price)}" required></td>
            <td>
                <select data-field="effect" aria-label="Характеристика">
                    <option value="magnetRadius" ${item.effect === 'magnetRadius' ? 'selected' : ''}>Радиус магнита</option>
                    <option value="snakeSpeed" ${item.effect === 'snakeSpeed' ? 'selected' : ''}>Скорость змейки</option>
                    <option value="magnetAccel" ${item.effect === 'magnetAccel' ? 'selected' : ''}>Сила притяжения</option>
                </select>
            </td>
            <td><input data-field="value" aria-label="Значение эффекта" type="number" min="0.1" step="0.1" value="${escapeHtml(item.value)}" required></td>
            <td>
                <div class="row-actions">
                    <button class="icon-button" type="button" data-action="save" data-id="${escapeHtml(item.id)}">Сохранить</button>
                    <button class="icon-button delete" type="button" data-action="cancel" data-id="${escapeHtml(item.id)}">Отмена</button>
                </div>
                <small class="inline-error" aria-live="polite"></small>
            </td>
        </tr>
    `;
}

function renderModifiers() {
    const query = searchInput.value.trim().toLocaleLowerCase('ru');
    const selectedEffect = effectFilter.value;
    const visibleModifiers = modifiers.filter((item) => {
        const matchesText = `${item.name} ${item.description}`.toLocaleLowerCase('ru').includes(query);
        const matchesEffect = selectedEffect === 'all' || item.effect === selectedEffect;
        return matchesText && matchesEffect;
    });

    modifierCount.textContent = String(modifiers.length);
    emptyState.hidden = visibleModifiers.length > 0;
    emptyState.textContent = modifiers.length === 0
        ? 'Пока нет модификаторов. Добавь первый с помощью формы выше.'
        : 'По заданным условиям ничего не найдено.';

    tableBody.innerHTML = visibleModifiers.map((item) => {
        if (item.id === editingId) return renderEditRow(item);
        return `
        <tr data-id="${escapeHtml(item.id)}">
            <td>
                <div class="modifier-cell">
                    <span class="modifier-icon">${escapeHtml(item.icon)}</span>
                    <span>
                        <span class="modifier-name">${escapeHtml(item.name)}</span>
                        <span class="modifier-description">${escapeHtml(item.description)}</span>
                    </span>
                </div>
            </td>
            <td>${escapeHtml(item.price)} очков</td>
            <td>${escapeHtml(EFFECT_LABELS[item.effect] || item.effect)}</td>
            <td>+${escapeHtml(item.value)}</td>
            <td>
                <div class="row-actions">
                    <button class="icon-button" type="button" data-action="edit" data-id="${escapeHtml(item.id)}" aria-label="Редактировать ${escapeHtml(item.name)}">Изменить</button>
                    <button class="icon-button delete" type="button" data-action="delete" data-id="${escapeHtml(item.id)}" aria-label="Удалить ${escapeHtml(item.name)}">Удалить</button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
}

function resetForm() {
    form.reset();
    document.getElementById('modifierId').value = '';
    editingId = null;
    showErrors({});
    formTitle.textContent = 'Новый модификатор';
    formMode.textContent = 'CREATE';
    submitButton.textContent = 'Добавить модификатор';
    cancelEditButton.hidden = true;
    formMessage.textContent = '';
}

function startEdit(id) {
    if (!modifiers.some((item) => item.id === id)) return;
    editingId = id;
    renderModifiers();
    const row = tableBody.querySelector(`tr[data-id="${CSS.escape(id)}"]`);
    row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function saveInlineEdit(id) {
    const row = tableBody.querySelector(`tr[data-id="${CSS.escape(id)}"]`);
    if (!row) return;

    const read = (field) => row.querySelector(`[data-field="${field}"]`).value;
    const data = {
        icon: read('icon').trim(),
        name: read('name').trim(),
        description: read('description').trim(),
        price: Number(read('price')),
        effect: read('effect'),
        value: Number(read('value'))
    };
    const errors = validateModifier(data);
    const messages = Object.values(errors);
    const errorElement = row.querySelector('.inline-error');
    if (messages.length > 0) {
        errorElement.textContent = messages.join(' ');
        return;
    }

    modifiers = modifiers.map((item) => item.id === id ? { ...item, ...data } : item);
    editingId = null;
    saveModifiers();
    renderModifiers();
    formMessage.textContent = 'Изменения сохранены.';
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = getFormData();
    const errors = validateModifier(data);
    showErrors(errors);

    if (Object.keys(errors).length > 0) {
        formMessage.textContent = 'Проверь поля формы.';
        return;
    }

    modifiers.push({ id: crypto.randomUUID(), ...data });
    saveModifiers();
    renderModifiers();
    form.reset();
    showErrors({});
    formMessage.textContent = 'Модификатор добавлен.';
});

cancelEditButton.addEventListener('click', resetForm);
searchInput.addEventListener('input', renderModifiers);
effectFilter.addEventListener('change', renderModifiers);

tableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'edit') {
        startEdit(id);
    } else if (action === 'save') {
        saveInlineEdit(id);
    } else if (action === 'cancel') {
        editingId = null;
        renderModifiers();
    } else if (action === 'delete') {
        const item = modifiers.find((modifier) => modifier.id === id);
        if (!item || !confirm(`Удалить модификатор «${item.name}»?`)) return;
        modifiers = modifiers.filter((modifier) => modifier.id !== id);
        saveModifiers();
        if (editingId === id) resetForm();
        renderModifiers();
        formMessage.textContent = 'Модификатор удалён.';
    }
});

document.getElementById('exportButton').addEventListener('click', () => {
    const json = JSON.stringify(modifiers, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'magnetic-snake-modifiers.json';
    link.click();
    URL.revokeObjectURL(url);
});

renderModifiers();
