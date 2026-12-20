import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_USER, LOGIN_DELAY_MS } from '../src/lib/auth';
import { CONFETTI_PIECES, EXTRA_SNOWFLAKES, REGULAR_SNOWFLAKES } from '../src/lib/effects';
import { SESSION_KEY } from '../src/lib/storage';
import { TOAST_DURATION_MS } from '../src/store/uiStore';
import type { SessionPayload } from '../src/types';
import { fireAnimationEnd, renderApp, resetAppState } from './helpers';

function getForm(): HTMLFormElement {
    const form = document.getElementById('login-form');

    if (!(form instanceof HTMLFormElement)) {
        throw new Error('Форма #login-form не найдена');
    }

    return form;
}

function submitForm(): void {
    fireEvent.submit(getForm());
}

function setEmail(value: string): void {
    fireEvent.change(screen.getByLabelText('Электронная почта'), { target: { value } });
}

function setPassword(value: string): void {
    fireEvent.change(screen.getByLabelText('Пароль'), { target: { value } });
}

function fillDemoCredentials(): void {
    setEmail(DEMO_USER.email);
    setPassword(DEMO_USER.password);
}

function advanceLogin(): Promise<void> {
    return act(async () => {
        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
    });
}

function createStoredPayload(): SessionPayload {
    return {
        email: DEMO_USER.email,
        password: DEMO_USER.password,
        savedAt: '2026-12-20T10:00:00.000Z',
    };
}

describe('App (интеграционные тесты интерфейса)', () => {
    beforeEach(() => {
        resetAppState();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('рендерит форму, снегопад и скрытую панель сессии', () => {
        renderApp();

        expect(
            screen.getByRole('heading', { level: 1, name: 'Вход в аккаунт' }),
        ).toBeInTheDocument();
        expect(document.querySelectorAll('#snowfall .snowflake')).toHaveLength(REGULAR_SNOWFLAKES);
        expect(document.querySelectorAll('#snowfall-extra .snowflake')).toHaveLength(
            EXTRA_SNOWFLAKES,
        );

        const panel = document.getElementById('session-panel');
        expect(panel).not.toBeNull();
        expect(panel).toHaveProperty('hidden', true);
        expect(document.getElementById('form-status')?.textContent).toBe('');
        expect(document.querySelectorAll('.confetti')).toHaveLength(0);
    });

    it('показывает ошибки при пустой отправке и переводит фокус на email', async () => {
        renderApp();

        submitForm();

        const emailInput = screen.getByLabelText('Электронная почта');
        const passwordInput = screen.getByLabelText('Пароль');

        expect(document.getElementById('email-error')?.textContent).toBe(
            'Введите электронную почту.',
        );
        expect(document.getElementById('password-error')?.textContent).toBe('Введите пароль.');
        expect(emailInput).toHaveAttribute('aria-invalid', 'true');
        expect(passwordInput).toHaveAttribute('aria-invalid', 'true');

        const status = document.getElementById('form-status');
        expect(status?.textContent).toBe('Проверьте выделенные поля и попробуйте снова.');
        expect(status).toHaveClass('form__status--error');

        await waitFor(() => {
            expect(document.activeElement).toBe(emailInput);
        });
    });

    it('валидирует email при потере фокуса и снимает ошибку при исправлении', () => {
        renderApp();

        const emailInput = screen.getByLabelText('Электронная почта');

        fireEvent.change(emailInput, { target: { value: 'not-an-email' } });
        fireEvent.blur(emailInput);

        expect(document.getElementById('email-error')?.textContent).toBe(
            'Введите корректный email, например student@edu.hse.ru.',
        );
        expect(emailInput).toHaveAttribute('aria-invalid', 'true');

        fireEvent.change(emailInput, { target: { value: DEMO_USER.email } });

        expect(document.getElementById('email-error')?.textContent).toBe('');
        expect(emailInput).toHaveAttribute('aria-invalid', 'false');
    });

    it('не отправляет форму с коротким паролем', () => {
        renderApp();

        setEmail(DEMO_USER.email);
        setPassword('short');
        submitForm();

        expect(document.getElementById('password-error')?.textContent).toBe(
            'Пароль должен содержать минимум 8 символов.',
        );
        expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled();
        expect(document.getElementById('session-panel')).toHaveProperty('hidden', true);
    });

    it('показывает загрузку и сообщение о неверных данных', async () => {
        vi.useFakeTimers();
        renderApp();

        setEmail('wrong@edu.hse.ru');
        setPassword('Wrong2026!');
        submitForm();

        const submitButton = screen.getByRole('button', { name: 'Входим…' });
        expect(submitButton).toBeDisabled();
        expect(submitButton).toHaveClass('is-loading');
        expect(getForm()).toHaveAttribute('aria-busy', 'true');
        expect(document.getElementById('form-status')?.textContent).toBe('Проверяем данные…');

        await advanceLogin();

        const readyButton = screen.getByRole('button', { name: 'Войти' });
        expect(readyButton).toBeEnabled();
        expect(readyButton).not.toHaveClass('is-loading');
        expect(getForm()).toHaveAttribute('aria-busy', 'false');
        expect(document.getElementById('form-status')?.textContent).toBe(
            'Неверный email или пароль. Проверьте данные и попробуйте ещё раз.',
        );
        expect(document.getElementById('session-panel')).toHaveProperty('hidden', true);
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
        expect(document.activeElement).toBe(screen.getByLabelText('Пароль'));
    });

    it('успешно входит, сохраняет сессию, запускает конфетти и тост', async () => {
        vi.useFakeTimers();
        renderApp();

        fillDemoCredentials();
        fireEvent.click(screen.getByLabelText('Сохранять сессию'));
        submitForm();
        await advanceLogin();

        const status = document.getElementById('form-status');
        expect(status?.textContent).toBe('Добро пожаловать, student@edu.hse.ru! Вход выполнен.');
        expect(status).toHaveClass('form__status--success');

        const panel = document.getElementById('session-panel');
        expect(panel).toHaveProperty('hidden', false);
        expect(document.getElementById('session-email')?.textContent).toBe(DEMO_USER.email);
        expect(document.getElementById('session-storage')?.textContent).toContain('localStorage');
        expect(document.getElementById('session-time')?.textContent).not.toBe('');

        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES);

        const toast = document.getElementById('toast');
        expect(toast?.textContent).toBe('Вход выполнен! Данные сохранены в localStorage.');
        expect(toast).toHaveClass('is-visible');

        const raw = window.localStorage.getItem(SESSION_KEY);
        expect(raw).not.toBeNull();
        const payload = JSON.parse(raw ?? '{}') as SessionPayload;
        expect(payload).toMatchObject({
            email: DEMO_USER.email,
            password: DEMO_USER.password,
        });
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();

        const firstPiece = document.querySelector('.confetti');
        expect(firstPiece).not.toBeNull();
        if (firstPiece) {
            fireAnimationEnd(firstPiece);
        }
        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES - 1);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS);
        });
        expect(toast).not.toHaveClass('is-visible');
    });

    it('без галочки сохраняет сессию в sessionStorage', async () => {
        vi.useFakeTimers();
        renderApp();

        fillDemoCredentials();
        submitForm();
        await advanceLogin();

        expect(document.getElementById('session-panel')).toHaveProperty('hidden', false);
        expect(document.getElementById('session-storage')?.textContent).toContain('sessionStorage');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
    });

    it('восстанавливает сессию, переключает пароль и выходит из аккаунта', () => {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(createStoredPayload()));
        renderApp();

        const emailInput = screen.getByLabelText('Электронная почта');
        const passwordInput = screen.getByLabelText('Пароль');
        const rememberCheckbox = screen.getByLabelText('Сохранять сессию');

        expect(emailInput).toHaveValue(DEMO_USER.email);
        expect(passwordInput).toHaveValue(DEMO_USER.password);
        expect(rememberCheckbox).toBeChecked();
        expect(document.getElementById('session-panel')).toHaveProperty('hidden', false);
        expect(document.getElementById('form-status')?.textContent).toContain('С возвращением');

        const toggleButton = screen.getByRole('button', { name: 'Показать пароль' });
        fireEvent.click(toggleButton);

        expect(passwordInput).toHaveAttribute('type', 'text');
        expect(toggleButton).toHaveAttribute('aria-pressed', 'true');
        expect(toggleButton).toHaveAttribute('aria-label', 'Скрыть пароль');

        fireEvent.click(screen.getByRole('button', { name: 'Выйти' }));

        expect(document.getElementById('session-panel')).toHaveProperty('hidden', true);
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(emailInput).toHaveValue('');
        expect(passwordInput).toHaveValue('');
        expect(passwordInput).toHaveAttribute('type', 'password');
        expect(rememberCheckbox).not.toBeChecked();
        expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
        expect(document.getElementById('form-status')?.textContent).toBe(
            'Вы вышли из аккаунта. Сохранённые данные удалены.',
        );
        expect(document.getElementById('toast')?.textContent).toBe('Вы вышли из аккаунта.');
    });

    it('переключает видимость пароля и сообщает о недоступности соцсетей', () => {
        renderApp();

        const passwordInput = screen.getByLabelText('Пароль');
        const toggleButton = screen.getByRole('button', { name: 'Показать пароль' });

        fireEvent.click(toggleButton);
        expect(passwordInput).toHaveAttribute('type', 'text');
        expect(toggleButton).toHaveAttribute('aria-pressed', 'true');
        expect(toggleButton).toHaveAttribute('aria-label', 'Скрыть пароль');

        fireEvent.click(toggleButton);
        expect(passwordInput).toHaveAttribute('type', 'password');
        expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
        expect(toggleButton).toHaveAttribute('aria-label', 'Показать пароль');

        const googleButton = screen.getByRole('button', { name: /Google/ });
        fireEvent.click(googleButton);

        const statusText = document.getElementById('form-status')?.textContent ?? '';
        expect(statusText).toContain('Google');
        expect(statusText).toContain('демо-режиме');
    });

    it('пасхалка включается и выключается пятью кликами по логотипу', async () => {
        vi.useFakeTimers();
        renderApp();

        const logo = screen.getByRole('link', { name: 'WinterGate — наверх страницы' });
        const toast = document.getElementById('toast');

        for (let click = 0; click < 4; click += 1) {
            fireEvent.click(logo);
        }
        expect(document.body).not.toHaveClass('blizzard');

        act(() => {
            vi.advanceTimersByTime(1500);
        });
        fireEvent.click(logo);
        expect(document.body).not.toHaveClass('blizzard');

        for (let click = 0; click < 4; click += 1) {
            fireEvent.click(logo);
        }

        expect(document.body).toHaveClass('blizzard');
        expect(toast?.textContent).toContain('метель активирована');
        expect(toast).toHaveClass('is-visible');

        await act(async () => {
            await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS);
        });
        expect(toast).not.toHaveClass('is-visible');

        for (let click = 0; click < 5; click += 1) {
            fireEvent.click(logo);
        }

        expect(document.body).not.toHaveClass('blizzard');
        expect(toast?.textContent).toBe('Пасхалка выключена: метель утихла.');
    });
});
