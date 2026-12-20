import { simulateLogin } from './auth';
import { getById } from './dom';
import { launchConfetti, showToast } from './effects';
import { clearStoredSession, readStoredSession, saveSession } from './storage';
import type { FormStatusType, StorageName, StoredSession } from './types';
import { validateEmail, validatePassword } from './validation';

let loginAttemptId = 0;

/** Форматирует ISO-дату для панели сессии. */
export const formatDateTime = (isoString: string): string =>
    new Intl.DateTimeFormat('ru-RU', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(isoString));

/** Человекочитаемая подпись для типа хранилища. */
export const getStorageLabel = (storageName: StorageName): string =>
    storageName === 'localStorage'
        ? 'localStorage — до закрытия браузера'
        : 'sessionStorage — до закрытия вкладки';

/** Выводит общее статусное сообщение формы. */
export const setFormStatus = (
    message: string,
    type: FormStatusType = 'info',
    doc: Document = document,
): void => {
    const statusElement = getById('form-status', doc);

    statusElement.textContent = message;
    statusElement.classList.remove(
        'form__status--error',
        'form__status--success',
        'form__status--info',
    );
    statusElement.classList.add(`form__status--${type}`);
};

/** Включает и выключает состояние загрузки кнопки «Войти». */
export const setLoading = (isLoading: boolean, doc: Document = document): void => {
    const submitButton = getById('submit-btn', doc);
    const form = getById('login-form', doc);
    const buttonText = submitButton.querySelector<HTMLSpanElement>('.btn__text');

    submitButton.disabled = isLoading;
    submitButton.classList.toggle('is-loading', isLoading);
    form.setAttribute('aria-busy', isLoading ? 'true' : 'false');

    if (buttonText) {
        buttonText.textContent = isLoading ? 'Входим…' : 'Войти';
    }
};

function shakeElement(element: HTMLElement): void {
    element.classList.remove('is-shaking');
    // Принудительный reflow, чтобы анимация запустилась повторно.
    element.getBoundingClientRect();
    element.classList.add('is-shaking');
}

function applyFieldState(
    input: HTMLInputElement,
    errorElement: HTMLElement,
    message: string,
    shouldShake = false,
): boolean {
    const field = input.closest<HTMLElement>('.field');

    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorElement.textContent = message;

    if (message && shouldShake && field) {
        shakeElement(field);
    }

    return !message;
}

/** Очищает сообщения об ошибках обоих полей. */
export function resetErrors(doc: Document = document): void {
    const emailInput = getById('email', doc);
    const passwordInput = getById('password', doc);
    const emailError = getById('email-error', doc);
    const passwordError = getById('password-error', doc);

    applyFieldState(emailInput, emailError, '');
    applyFieldState(passwordInput, passwordError, '');
}

/** Заполняет и показывает панель активной сессии. */
export function renderSessionPanel(session: StoredSession, doc: Document = document): void {
    const panel = getById('session-panel', doc);
    const emailElement = getById('session-email', doc);
    const storageElement = getById('session-storage', doc);
    const timeElement = getById('session-time', doc);

    emailElement.textContent = session.email;
    storageElement.textContent = getStorageLabel(session.storageName);
    timeElement.textContent = formatDateTime(session.savedAt);
    panel.hidden = false;
}

/** Восстанавливает сохранённую сессию при загрузке страницы. */
export function restoreSessionOnLoad(doc: Document = document): void {
    const stored = readStoredSession();

    if (!stored) {
        return;
    }

    const emailInput = getById('email', doc);
    const passwordInput = getById('password', doc);
    const rememberCheckbox = getById('remember', doc);

    emailInput.value = stored.email;
    passwordInput.value = stored.password;
    rememberCheckbox.checked = stored.storageName === 'localStorage';

    renderSessionPanel(stored, doc);
    setFormStatus(`С возвращением! Данные для ${stored.email} восстановлены.`, 'info', doc);
}

/** Основной сценарий входа: валидация, имитация запроса, сохранение сессии. */
export async function handleSubmit(event: Event, doc: Document = document): Promise<void> {
    event.preventDefault();

    const form = event.currentTarget;

    if (!(form instanceof HTMLFormElement)) {
        return;
    }

    const emailInput = getById('email', doc);
    const passwordInput = getById('password', doc);
    const emailError = getById('email-error', doc);
    const passwordError = getById('password-error', doc);
    const rememberCheckbox = getById('remember', doc);

    const emailMessage = validateEmail(emailInput.value);
    const passwordMessage = validatePassword(passwordInput.value);

    const isEmailValid = applyFieldState(
        emailInput,
        emailError,
        emailMessage,
        Boolean(emailMessage),
    );
    const isPasswordValid = applyFieldState(
        passwordInput,
        passwordError,
        passwordMessage,
        Boolean(passwordMessage),
    );

    if (!isEmailValid || !isPasswordValid) {
        setFormStatus('Проверьте выделенные поля и попробуйте снова.', 'error', doc);

        if (!isEmailValid) {
            emailInput.focus();
        } else {
            passwordInput.focus();
        }

        return;
    }

    const attemptId = ++loginAttemptId;

    setFormStatus('Проверяем данные…', 'info', doc);
    setLoading(true, doc);

    const normalizedEmail = emailInput.value.trim().toLowerCase();
    const isSuccess = await simulateLogin(emailInput.value, passwordInput.value);

    // Если пользователь успел начать новый вход, старый ответ игнорируем.
    if (attemptId !== loginAttemptId) {
        return;
    }

    setLoading(false, doc);

    if (!isSuccess) {
        setFormStatus(
            'Неверный email или пароль. Проверьте данные и попробуйте ещё раз.',
            'error',
            doc,
        );
        shakeElement(form);
        passwordInput.focus();
        passwordInput.select();
        return;
    }

    const storageName = saveSession(normalizedEmail, passwordInput.value, rememberCheckbox.checked);
    const session: StoredSession = {
        email: normalizedEmail,
        password: passwordInput.value,
        savedAt: new Date().toISOString(),
        storageName: storageName ?? 'sessionStorage',
    };

    setFormStatus(`Добро пожаловать, ${normalizedEmail}! Вход выполнен.`, 'success', doc);
    renderSessionPanel(session, doc);
    launchConfetti(doc, window);

    if (storageName) {
        showToast(`Вход выполнен! Данные сохранены в ${storageName}.`, doc);
    } else {
        showToast('Вход выполнен, но браузер запретил сохранение данных.', doc);
    }
}

/** Выход: очищает хранилище, сбрасывает форму и скрывает панель сессии. */
export function handleLogout(doc: Document = document): void {
    clearStoredSession();

    const form = getById('login-form', doc);
    const panel = getById('session-panel', doc);
    const emailInput = getById('email', doc);
    const passwordInput = getById('password', doc);
    const rememberCheckbox = getById('remember', doc);
    const passwordToggle = getById('toggle-password', doc);
    const toggleIcon = passwordToggle.querySelector<HTMLSpanElement>('.password-toggle__icon');

    form.reset();
    panel.hidden = true;
    resetErrors(doc);
    setFormStatus('Вы вышли из аккаунта. Сохранённые данные удалены.', 'info', doc);

    passwordInput.type = 'password';
    passwordToggle.setAttribute('aria-pressed', 'false');
    passwordToggle.setAttribute('aria-label', 'Показать пароль');

    if (toggleIcon) {
        toggleIcon.textContent = '👁';
    }

    rememberCheckbox.checked = false;
    emailInput.focus();
    showToast('Вы вышли из аккаунта.', doc);
}

/** Живая проверка поля после того, как оно уже было помечено ошибкой. */
export function handleFieldInput(event: Event, doc: Document = document): void {
    if (!(event.target instanceof HTMLInputElement)) {
        return;
    }

    const input = event.target;
    const isEmail = input.id === 'email';

    if (input.getAttribute('aria-invalid') !== 'true') {
        return;
    }

    const errorElement = getById(isEmail ? 'email-error' : 'password-error', doc);
    const message = isEmail ? validateEmail(input.value) : validatePassword(input.value);

    applyFieldState(input, errorElement, message);
}

/** Проверка поля при потере фокуса. */
export function handleFieldBlur(event: Event, doc: Document = document): void {
    if (!(event.target instanceof HTMLInputElement)) {
        return;
    }

    const input = event.target;

    if (input.id === 'email') {
        const message = validateEmail(input.value);
        applyFieldState(input, getById('email-error', doc), message);
    }

    if (input.id === 'password') {
        const message = validatePassword(input.value);
        applyFieldState(input, getById('password-error', doc), message);
    }
}

/** Переключает видимость пароля и обновляет доступные атрибуты кнопки. */
export function handlePasswordToggle(doc: Document = document): void {
    const passwordInput = getById('password', doc);
    const toggleButton = getById('toggle-password', doc);
    const icon = toggleButton.querySelector<HTMLSpanElement>('.password-toggle__icon');
    const isHidden = passwordInput.type === 'password';

    passwordInput.type = isHidden ? 'text' : 'password';
    toggleButton.setAttribute('aria-pressed', String(isHidden));
    toggleButton.setAttribute('aria-label', isHidden ? 'Скрыть пароль' : 'Показать пароль');

    if (icon) {
        icon.textContent = isHidden ? '🙈' : '👁';
    }
}

/** Сообщение о недоступности входа через соцсеть в демо-режиме. */
export function handleSocialClick(event: Event, doc: Document = document): void {
    if (!(event.currentTarget instanceof HTMLButtonElement)) {
        return;
    }

    const provider = event.currentTarget.dataset['provider'] ?? 'соцсеть';

    setFormStatus(
        `Вход через ${provider} в демо-режиме недоступен. Используйте почту и пароль.`,
        'info',
        doc,
    );
}

/** Навешивает обработчики на форму и восстанавливает сессию. */
export function initForm(doc: Document = document): void {
    const form = getById('login-form', doc);
    const emailInput = getById('email', doc);
    const passwordInput = getById('password', doc);
    const toggleButton = getById('toggle-password', doc);
    const logoutButton = getById('logout-btn', doc);
    const socialButtons = doc.querySelectorAll<HTMLButtonElement>('[data-provider]');

    form.addEventListener('submit', (event) => {
        void handleSubmit(event, doc);
    });
    emailInput.addEventListener('input', (event) => {
        handleFieldInput(event, doc);
    });
    passwordInput.addEventListener('input', (event) => {
        handleFieldInput(event, doc);
    });
    emailInput.addEventListener('blur', (event) => {
        handleFieldBlur(event, doc);
    });
    passwordInput.addEventListener('blur', (event) => {
        handleFieldBlur(event, doc);
    });
    toggleButton.addEventListener('click', () => {
        handlePasswordToggle(doc);
    });
    logoutButton.addEventListener('click', () => {
        handleLogout(doc);
    });

    socialButtons.forEach((button) => {
        button.addEventListener('click', (event) => {
            handleSocialClick(event, doc);
        });
    });

    restoreSessionOnLoad(doc);
}
