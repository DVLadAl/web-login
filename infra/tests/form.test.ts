import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_USER, LOGIN_DELAY_MS } from '../src/auth';
import { getById } from '../src/dom';
import { CONFETTI_PIECES } from '../src/effects';
import { initForm } from '../src/form';
import { SESSION_KEY } from '../src/storage';
import type { SessionPayload } from '../src/types';
import { loadIndexHtml, mockMatchMedia } from './helpers';

function setFieldValue(id: 'email' | 'password', value: string): void {
    const input = getById(id);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function submitLoginForm(): void {
    const form = getById('login-form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

function fillDemoCredentials(): void {
    setFieldValue('email', DEMO_USER.email);
    setFieldValue('password', DEMO_USER.password);
}

describe('форма авторизации', () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
        mockMatchMedia(false);
        loadIndexHtml();
        initForm();
    });

    afterEach(() => {
        vi.useRealTimers();
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('показывает ошибки при пустой отправке и переводит фокус на email', () => {
        submitLoginForm();

        expect(getById('email-error').textContent).toBe('Введите электронную почту.');
        expect(getById('password-error').textContent).toBe('Введите пароль.');
        expect(getById('email').getAttribute('aria-invalid')).toBe('true');
        expect(getById('password').getAttribute('aria-invalid')).toBe('true');
        expect(getById('form-status').textContent).toBe(
            'Проверьте выделенные поля и попробуйте снова.',
        );
        expect(getById('form-status').classList.contains('form__status--error')).toBe(true);
        expect(document.activeElement).toBe(getById('email'));
    });

    it('валидирует email при потере фокуса и снимает ошибку при исправлении', () => {
        const emailInput = getById('email');

        emailInput.value = 'not-an-email';
        emailInput.dispatchEvent(new Event('blur'));

        expect(getById('email-error').textContent).toBe(
            'Введите корректный email, например student@edu.hse.ru.',
        );

        emailInput.value = DEMO_USER.email;
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));

        expect(getById('email-error').textContent).toBe('');
        expect(emailInput.getAttribute('aria-invalid')).toBe('false');
    });

    it('не отправляет форму с некорректным паролем', () => {
        setFieldValue('email', DEMO_USER.email);
        setFieldValue('password', 'short');
        submitLoginForm();

        expect(getById('password-error').textContent).toBe(
            'Пароль должен содержать минимум 8 символов.',
        );
        expect(getById('submit-btn').disabled).toBe(false);
        expect(getById('session-panel').hidden).toBe(true);
    });

    it('показывает загрузку и сообщение о неверных данных', async () => {
        vi.useFakeTimers();
        setFieldValue('email', 'wrong@edu.hse.ru');
        setFieldValue('password', 'Wrong2026!');
        submitLoginForm();

        const submitButton = getById('submit-btn');
        const buttonText = submitButton.querySelector('.btn__text');

        expect(submitButton.disabled).toBe(true);
        expect(submitButton.classList.contains('is-loading')).toBe(true);
        expect(buttonText?.textContent).toBe('Входим…');
        expect(getById('form-status').textContent).toBe('Проверяем данные…');

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);

        expect(submitButton.disabled).toBe(false);
        expect(submitButton.classList.contains('is-loading')).toBe(false);
        expect(buttonText?.textContent).toBe('Войти');
        expect(getById('form-status').textContent).toBe(
            'Неверный email или пароль. Проверьте данные и попробуйте ещё раз.',
        );
        expect(getById('session-panel').hidden).toBe(true);
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('успешно входит, сохраняет сессию в localStorage и запускает конфетти', async () => {
        vi.useFakeTimers();
        fillDemoCredentials();
        getById('remember').checked = true;
        submitLoginForm();

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);

        expect(getById('form-status').textContent).toBe(
            'Добро пожаловать, student@edu.hse.ru! Вход выполнен.',
        );
        expect(getById('form-status').classList.contains('form__status--success')).toBe(true);
        expect(getById('session-panel').hidden).toBe(false);
        expect(getById('session-email').textContent).toBe(DEMO_USER.email);
        expect(getById('session-storage').textContent).toContain('localStorage');
        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES);
        expect(getById('toast').textContent).toBe(
            'Вход выполнен! Данные сохранены в localStorage.',
        );

        const raw = window.localStorage.getItem(SESSION_KEY);
        expect(raw).not.toBeNull();

        const parsed: unknown = JSON.parse(raw ?? '{}');
        expect(parsed).toMatchObject({
            email: DEMO_USER.email,
            password: DEMO_USER.password,
        });
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('без галочки сохраняет сессию в sessionStorage', async () => {
        vi.useFakeTimers();
        fillDemoCredentials();
        submitLoginForm();

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);

        expect(getById('session-panel').hidden).toBe(false);
        expect(getById('session-storage').textContent).toContain('sessionStorage');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
    });

    it('восстанавливает сохранённую сессию при загрузке страницы', () => {
        const payload: SessionPayload = {
            email: DEMO_USER.email,
            password: DEMO_USER.password,
            savedAt: '2026-12-20T10:00:00.000Z',
        };

        window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        loadIndexHtml();
        initForm();

        expect(getById('email').value).toBe(DEMO_USER.email);
        expect(getById('password').value).toBe(DEMO_USER.password);
        expect(getById('remember').checked).toBe(true);
        expect(getById('session-panel').hidden).toBe(false);
        expect(getById('form-status').textContent).toContain('С возвращением');
    });

    it('выход очищает хранилище и сбрасывает форму', () => {
        const payload: SessionPayload = {
            email: DEMO_USER.email,
            password: DEMO_USER.password,
            savedAt: '2026-12-20T10:00:00.000Z',
        };

        window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        loadIndexHtml();
        initForm();

        getById('toggle-password').click();
        expect(getById('password').type).toBe('text');

        getById('logout-btn').click();

        expect(getById('session-panel').hidden).toBe(true);
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(getById('email').value).toBe('');
        expect(getById('password').value).toBe('');
        expect(getById('password').type).toBe('password');
        expect(getById('remember').checked).toBe(false);
        expect(getById('toggle-password').getAttribute('aria-pressed')).toBe('false');
        expect(getById('form-status').textContent).toBe(
            'Вы вышли из аккаунта. Сохранённые данные удалены.',
        );
    });

    it('переключает видимость пароля и обновляет aria-атрибуты', () => {
        const passwordInput = getById('password');
        const toggleButton = getById('toggle-password');

        toggleButton.click();

        expect(passwordInput.type).toBe('text');
        expect(toggleButton.getAttribute('aria-pressed')).toBe('true');
        expect(toggleButton.getAttribute('aria-label')).toBe('Скрыть пароль');

        toggleButton.click();

        expect(passwordInput.type).toBe('password');
        expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
        expect(toggleButton.getAttribute('aria-label')).toBe('Показать пароль');
    });

    it('сообщает о недоступности входа через соцсеть', () => {
        const googleButton = document.querySelector<HTMLButtonElement>('[data-provider="Google"]');

        expect(googleButton).not.toBeNull();
        googleButton?.click();

        expect(getById('form-status').textContent).toContain('Google');
        expect(getById('form-status').textContent).toContain('демо-режиме');
    });
});
