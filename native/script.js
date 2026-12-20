'use strict';

/* ============================================================
   WinterGate — логика формы авторизации (нативный JavaScript)

   В файле намеренно используются оба стиля функций:
   - именованные функции (function name(...) {}) — для основных
     шагов сценария: валидация, вход, работа с хранилищем;
   - стрелочные функции (const name = (...) => {}) — для коротких
     преобразований и колбэков обработчиков событий.
   ============================================================ */

const DEMO_USER = Object.freeze({
    email: 'student@edu.hse.ru',
    password: 'HSE2026!',
});

// В учебном проекте пара почта–пароль хранится на клиенте.
// В реальном приложении пароли на клиенте не хранят (см. README).
const SESSION_KEY = 'wintergate.session';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOGIN_DELAY_MS = 900;
const LOGO_CLICKS_TO_SECRET = 5;

const SNOW_CHARACTERS = ['❄', '❅', '❆', '✻'];
const CONFETTI_COLORS = ['#7dd3fc', '#a78bfa', '#f472b6', '#6ee7b7', '#fde68a', '#ffffff'];

let toastTimerId = null;
let loginAttemptId = 0;

/* ------------------------------------------------------------
   Короткие стрелочные функции-помощники
   ------------------------------------------------------------ */

const randomBetween = (min, max) => Math.random() * (max - min) + min;

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const formatDateTime = (isoString) =>
    new Intl.DateTimeFormat('ru-RU', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(isoString));

const getStorageLabel = (storageName) =>
    storageName === 'localStorage'
        ? 'localStorage — до закрытия браузера'
        : 'sessionStorage — до закрытия вкладки';

/* ------------------------------------------------------------
   Валидация полей
   ------------------------------------------------------------ */

function validateEmail(value) {
    const email = value.trim();

    if (!email) {
        return 'Введите электронную почту.';
    }

    if (!EMAIL_PATTERN.test(email)) {
        return 'Введите корректный email, например student@edu.hse.ru.';
    }

    return '';
}

function validatePassword(value) {
    if (!value) {
        return 'Введите пароль.';
    }

    if (value.length < 8) {
        return 'Пароль должен содержать минимум 8 символов.';
    }

    if (value.length > 64) {
        return 'Пароль не должен быть длиннее 64 символов.';
    }

    if (!/[A-Za-zА-Яа-яЁё]/.test(value)) {
        return 'Пароль должен содержать хотя бы одну букву.';
    }

    if (!/\d/.test(value)) {
        return 'Пароль должен содержать хотя бы одну цифру.';
    }

    return '';
}

function shakeField(field) {
    if (!field) {
        return;
    }

    field.classList.remove('is-shaking');
    // Принудительный reflow, чтобы анимация запустилась повторно.
    void field.offsetWidth;
    field.classList.add('is-shaking');
}

function applyFieldState(input, errorElement, message, shouldShake = false) {
    const field = input.closest('.field');

    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorElement.textContent = message;

    if (message && shouldShake) {
        shakeField(field);
    }

    return !message;
}

/* ------------------------------------------------------------
   Работа с хранилищем (localStorage / sessionStorage)
   ------------------------------------------------------------ */

function readSessionFrom(storage) {
    try {
        const raw = storage.getItem(SESSION_KEY);

        if (!raw) {
            return null;
        }

        const parsed = JSON.parse(raw);
        const isValid =
            parsed &&
            typeof parsed.email === 'string' &&
            typeof parsed.password === 'string' &&
            typeof parsed.savedAt === 'string';

        if (!isValid) {
            storage.removeItem(SESSION_KEY);
            return null;
        }

        return parsed;
    } catch (error) {
        // Повреждённые данные или недоступное хранилище не должны ломать страницу.
        storage.removeItem(SESSION_KEY);
        return null;
    }
}

function readStoredSession() {
    const persistent = readSessionFrom(window.localStorage);

    if (persistent) {
        return { ...persistent, storageName: 'localStorage' };
    }

    const temporary = readSessionFrom(window.sessionStorage);

    if (temporary) {
        return { ...temporary, storageName: 'sessionStorage' };
    }

    return null;
}

function saveSession(email, password, remember) {
    const payload = {
        email,
        password,
        savedAt: new Date().toISOString(),
    };

    const targetStorage = remember ? window.localStorage : window.sessionStorage;
    const targetName = remember ? 'localStorage' : 'sessionStorage';

    try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
        targetStorage.setItem(SESSION_KEY, JSON.stringify(payload));

        return targetName;
    } catch (error) {
        return null;
    }
}

function clearStoredSession() {
    try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
        // Хранилище недоступно — очищать нечего.
    }
}

/* ------------------------------------------------------------
   Интерфейс: сообщения, загрузка, панель сессии
   ------------------------------------------------------------ */

const setFormStatus = (message, type = 'info') => {
    const statusElement = document.getElementById('form-status');

    if (!statusElement) {
        return;
    }

    statusElement.textContent = message;
    statusElement.classList.remove(
        'form__status--error',
        'form__status--success',
        'form__status--info'
    );
    statusElement.classList.add(`form__status--${type}`);
};

const setLoading = (isLoading) => {
    const submitButton = document.getElementById('submit-btn');
    const form = document.getElementById('login-form');

    if (!submitButton || !form) {
        return;
    }

    const buttonText = submitButton.querySelector('.btn__text');

    submitButton.disabled = isLoading;
    submitButton.classList.toggle('is-loading', isLoading);
    form.setAttribute('aria-busy', isLoading ? 'true' : 'false');

    if (buttonText) {
        buttonText.textContent = isLoading ? 'Входим…' : 'Войти';
    }
};

const showToast = (message, duration = 3200) => {
    const toast = document.getElementById('toast');

    if (!toast) {
        return;
    }

    window.clearTimeout(toastTimerId);
    toast.textContent = message;
    toast.classList.add('is-visible');

    toastTimerId = window.setTimeout(() => {
        toast.classList.remove('is-visible');
    }, duration);
};

function renderSessionPanel(session) {
    const panel = document.getElementById('session-panel');
    const emailElement = document.getElementById('session-email');
    const storageElement = document.getElementById('session-storage');
    const timeElement = document.getElementById('session-time');

    if (!panel || !emailElement || !storageElement || !timeElement) {
        return;
    }

    emailElement.textContent = session.email;
    storageElement.textContent = getStorageLabel(session.storageName);
    timeElement.textContent = formatDateTime(session.savedAt);
    panel.hidden = false;
}

function restoreSessionOnLoad() {
    const stored = readStoredSession();

    if (!stored) {
        return;
    }

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rememberCheckbox = document.getElementById('remember');

    emailInput.value = stored.email;
    passwordInput.value = stored.password;
    rememberCheckbox.checked = stored.storageName === 'localStorage';

    renderSessionPanel(stored);
    setFormStatus(`С возвращением! Данные для ${stored.email} восстановлены.`, 'info');
}

function resetErrors() {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    applyFieldState(emailInput, emailError, '');
    applyFieldState(passwordInput, passwordError, '');
}

/* ------------------------------------------------------------
   Вход и выход
   ------------------------------------------------------------ */

function simulateLogin(email, password) {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            const isEmailCorrect = email.trim().toLowerCase() === DEMO_USER.email;
            const isPasswordCorrect = password === DEMO_USER.password;

            resolve(isEmailCorrect && isPasswordCorrect);
        }, LOGIN_DELAY_MS);
    });
}

async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const rememberCheckbox = document.getElementById('remember');

    const emailMessage = validateEmail(emailInput.value);
    const passwordMessage = validatePassword(passwordInput.value);

    const isEmailValid = applyFieldState(emailInput, emailError, emailMessage, Boolean(emailMessage));
    const isPasswordValid = applyFieldState(
        passwordInput,
        passwordError,
        passwordMessage,
        Boolean(passwordMessage)
    );

    if (!isEmailValid || !isPasswordValid) {
        setFormStatus('Проверьте выделенные поля и попробуйте снова.', 'error');

        if (!isEmailValid) {
            emailInput.focus();
        } else {
            passwordInput.focus();
        }

        return;
    }

    const attemptId = ++loginAttemptId;
    setFormStatus('Проверяем данные…', 'info');
    setLoading(true);

    const email = emailInput.value.trim().toLowerCase();
    const isSuccess = await simulateLogin(emailInput.value, passwordInput.value);

    // Если пользователь успел начать новый вход, старый ответ игнорируем.
    if (attemptId !== loginAttemptId) {
        return;
    }

    setLoading(false);

    if (!isSuccess) {
        setFormStatus('Неверный email или пароль. Проверьте данные и попробуйте ещё раз.', 'error');
        form.classList.remove('is-shaking');
        void form.offsetWidth;
        form.classList.add('is-shaking');
        passwordInput.focus();
        passwordInput.select();
        return;
    }

    const storageName = saveSession(email, passwordInput.value, rememberCheckbox.checked);
    const session = {
        email,
        savedAt: new Date().toISOString(),
        storageName: storageName || 'sessionStorage',
    };

    setFormStatus(`Добро пожаловать, ${email}! Вход выполнен.`, 'success');
    renderSessionPanel(session);
    launchConfetti();

    if (storageName) {
        showToast('Вход выполнен! Данные сохранены в ' + storageName + '.');
    } else {
        showToast('Вход выполнен, но браузер запретил сохранение данных.');
    }
}

function handleLogout() {
    clearStoredSession();

    const form = document.getElementById('login-form');
    const panel = document.getElementById('session-panel');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rememberCheckbox = document.getElementById('remember');
    const passwordToggle = document.getElementById('toggle-password');

    form.reset();
    panel.hidden = true;
    emailInput.removeAttribute('aria-invalid');
    passwordInput.setAttribute('aria-invalid', 'false');
    resetErrors();
    setFormStatus('Вы вышли из аккаунта. Сохранённые данные удалены.', 'info');
    passwordInput.type = 'password';
    passwordToggle.setAttribute('aria-pressed', 'false');
    passwordToggle.setAttribute('aria-label', 'Показать пароль');
    passwordToggle.querySelector('.password-toggle__icon').textContent = '👁';
    rememberCheckbox.checked = false;
    emailInput.focus();
    showToast('Вы вышли из аккаунта.');
}

/* ------------------------------------------------------------
   Обработчики полей и дополнительных контролов
   ------------------------------------------------------------ */

function handleFieldInput(event) {
    const input = event.target;
    const isEmail = input.id === 'email';
    const errorElement = document.getElementById(isEmail ? 'email-error' : 'password-error');

    // Пока поле не помечено ошибкой, не ругаемся на каждый символ.
    if (input.getAttribute('aria-invalid') !== 'true') {
        return;
    }

    const message = isEmail ? validateEmail(input.value) : validatePassword(input.value);
    applyFieldState(input, errorElement, message);
}

function handleFieldBlur(event) {
    const input = event.target;

    if (input.id === 'email') {
        const message = validateEmail(input.value);
        applyFieldState(input, document.getElementById('email-error'), message);
    }

    if (input.id === 'password') {
        const message = validatePassword(input.value);
        applyFieldState(input, document.getElementById('password-error'), message);
    }
}

function handlePasswordToggle() {
    const passwordInput = document.getElementById('password');
    const toggleButton = document.getElementById('toggle-password');
    const icon = toggleButton.querySelector('.password-toggle__icon');
    const isHidden = passwordInput.type === 'password';

    passwordInput.type = isHidden ? 'text' : 'password';
    toggleButton.setAttribute('aria-pressed', String(isHidden));
    toggleButton.setAttribute('aria-label', isHidden ? 'Скрыть пароль' : 'Показать пароль');
    icon.textContent = isHidden ? '🙈' : '👁';
}

const handleSocialClick = (event) => {
    const button = event.currentTarget;
    const provider = button.dataset.provider || 'соцсеть';

    setFormStatus(
        `Вход через ${provider} в демо-режиме недоступен. Используйте почту и пароль.`,
        'info'
    );
};

/* ------------------------------------------------------------
   Снегопад, конфетти и пасхалка
   ------------------------------------------------------------ */

const createSnowflake = (isExtra) => {
    const flake = document.createElement('span');
    const size = isExtra ? randomBetween(8, 18) : randomBetween(10, 22);
    const duration = isExtra ? randomBetween(4.5, 9) : randomBetween(9, 18);
    const drift = randomBetween(-140, 140);

    flake.className = 'snowflake';
    flake.textContent = pickRandom(SNOW_CHARACTERS);
    flake.setAttribute('aria-hidden', 'true');
    flake.style.setProperty('--flake-left', `${randomBetween(0, 100)}%`);
    flake.style.setProperty('--flake-size', `${size}px`);
    flake.style.setProperty('--flake-duration', `${duration}s`);
    // Отрицательная задержка «размазывает» снежинки по экрану сразу при загрузке.
    flake.style.setProperty('--flake-delay', `-${randomBetween(0, duration)}s`);
    flake.style.setProperty('--flake-drift', `${drift}px`);
    flake.style.setProperty('--flake-opacity', String(randomBetween(0.35, 0.9)));

    return flake;
};

function initSnowfall() {
    if (prefersReducedMotion()) {
        return;
    }

    const regularLayer = document.getElementById('snowfall');
    const extraLayer = document.getElementById('snowfall-extra');

    const fillLayer = (layer, count, isExtra) => {
        if (!layer) {
            return;
        }

        const fragment = document.createDocumentFragment();

        for (let index = 0; index < count; index += 1) {
            fragment.appendChild(createSnowflake(isExtra));
        }

        layer.appendChild(fragment);
    };

    fillLayer(regularLayer, 26, false);
    fillLayer(extraLayer, 48, true);
}

function launchConfetti() {
    if (prefersReducedMotion()) {
        return;
    }

    const layer = document.getElementById('confetti-layer');

    if (!layer) {
        return;
    }

    for (let index = 0; index < 90; index += 1) {
        const piece = document.createElement('span');
        const duration = randomBetween(2.2, 4);
        const delay = randomBetween(0, 0.35);

        piece.className = 'confetti';
        piece.style.setProperty('--confetti-x', `${randomBetween(0, 100)}%`);
        piece.style.setProperty('--confetti-drift', `${randomBetween(-180, 180)}px`);
        piece.style.setProperty('--confetti-duration', `${duration}s`);
        piece.style.setProperty('--confetti-delay', `${delay}s`);
        piece.style.setProperty('--confetti-rotate', `${randomBetween(360, 1080)}deg`);
        piece.style.setProperty('--confetti-color', pickRandom(CONFETTI_COLORS));
        piece.style.setProperty('--confetti-w', `${randomBetween(6, 11)}px`);
        piece.style.setProperty('--confetti-h', `${randomBetween(10, 18)}px`);
        piece.style.borderRadius = Math.random() > 0.6 ? '50%' : '2px';

        piece.addEventListener('animationend', () => piece.remove(), { once: true });
        layer.appendChild(piece);
    }
}

function initEasterEgg() {
    const logo = document.getElementById('logo');

    if (!logo) {
        return;
    }

    let clickCount = 0;
    let resetTimerId = null;

    logo.addEventListener('click', () => {
        clickCount += 1;
        window.clearTimeout(resetTimerId);
        resetTimerId = window.setTimeout(() => {
            clickCount = 0;
        }, 1500);

        if (clickCount < LOGO_CLICKS_TO_SECRET) {
            return;
        }

        clickCount = 0;
        const isBlizzardOn = document.body.classList.toggle('blizzard');

        showToast(
            isBlizzardOn
                ? '❄ Пасхалка: метель активирована! Снегопад усилился.'
                : 'Пасхалка выключена: метель утихла.'
        );
    });
}

/* ------------------------------------------------------------
   Инициализация
   ------------------------------------------------------------ */

function initForm() {
    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const toggleButton = document.getElementById('toggle-password');
    const logoutButton = document.getElementById('logout-btn');
    const socialButtons = document.querySelectorAll('[data-provider]');

    form.addEventListener('submit', handleSubmit);
    emailInput.addEventListener('input', handleFieldInput);
    passwordInput.addEventListener('input', handleFieldInput);
    emailInput.addEventListener('blur', handleFieldBlur);
    passwordInput.addEventListener('blur', handleFieldBlur);
    toggleButton.addEventListener('click', handlePasswordToggle);
    logoutButton.addEventListener('click', handleLogout);

    socialButtons.forEach((button) => {
        button.addEventListener('click', handleSocialClick);
    });

    restoreSessionOnLoad();
}

function init() {
    initSnowfall();
    initForm();
    initEasterEgg();
}

init();
