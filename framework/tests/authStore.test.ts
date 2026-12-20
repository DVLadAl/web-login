import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_USER, LOGIN_DELAY_MS } from '../src/lib/auth';
import { SESSION_KEY } from '../src/lib/storage';
import { useAuthStore } from '../src/store/authStore';
import { TOAST_DURATION_MS, useUiStore } from '../src/store/uiStore';
import type { SessionPayload } from '../src/types';
import { resetAppState } from './helpers';

function getAuthState() {
    return useAuthStore.getState();
}

describe('authStore (Zustand)', () => {
    beforeEach(() => {
        resetAppState();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('начинает с пустой формы и не показывает ошибки до blur/отправки', () => {
        const state = getAuthState();

        expect(state.email).toBe('');
        expect(state.password).toBe('');
        expect(state.emailError).toBe('');
        expect(state.passwordError).toBe('');
        expect(state.isLoading).toBe(false);
        expect(state.session).toBeNull();
        expect(state.isPasswordVisible).toBe(false);

        state.setEmail('not-an-email');
        expect(getAuthState().emailError).toBe('');

        getAuthState().blurEmail();
        expect(getAuthState().emailError).toBe(
            'Введите корректный email, например student@edu.hse.ru.',
        );

        getAuthState().setEmail(DEMO_USER.email);
        expect(getAuthState().emailError).toBe('');
    });

    it('валидирует поля при пустой отправке и управляет фокусом и тряской', async () => {
        await getAuthState().submit();

        let state = getAuthState();
        expect(state.emailError).toBe('Введите электронную почту.');
        expect(state.passwordError).toBe('Введите пароль.');
        expect(state.statusMessage).toBe('Проверьте выделенные поля и попробуйте снова.');
        expect(state.statusType).toBe('error');
        expect(state.focusRequest?.field).toBe('email');
        expect(state.shakeRequest?.targets).toEqual(['email', 'password']);
        expect(state.isLoading).toBe(false);

        state.setEmail(DEMO_USER.email);
        state.setPassword('short');
        await getAuthState().submit();

        state = getAuthState();
        expect(state.emailError).toBe('');
        expect(state.passwordError).toBe('Пароль должен содержать минимум 8 символов.');
        expect(state.focusRequest?.field).toBe('password');
        expect(state.shakeRequest?.targets).toEqual(['password']);
    });

    it('показывает загрузку и обрабатывает неверные данные', async () => {
        vi.useFakeTimers();

        getAuthState().setEmail('wrong@edu.hse.ru');
        getAuthState().setPassword('Wrong2026!');

        const submitPromise = getAuthState().submit();

        expect(getAuthState().isLoading).toBe(true);
        expect(getAuthState().statusMessage).toBe('Проверяем данные…');
        expect(getAuthState().statusType).toBe('info');

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await submitPromise;

        const state = getAuthState();
        expect(state.isLoading).toBe(false);
        expect(state.statusMessage).toBe(
            'Неверный email или пароль. Проверьте данные и попробуйте ещё раз.',
        );
        expect(state.statusType).toBe('error');
        expect(state.focusRequest?.field).toBe('password');
        expect(state.focusRequest?.select).toBe(true);
        expect(state.shakeRequest?.targets).toEqual(['form']);
        expect(state.session).toBeNull();
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
        expect(useUiStore.getState().confettiBurst).toBe(0);
    });

    it('успешно входит, сохраняет сессию в localStorage и запускает конфетти и тост', async () => {
        vi.useFakeTimers();

        getAuthState().setEmail(DEMO_USER.email);
        getAuthState().setPassword(DEMO_USER.password);
        getAuthState().setRemember(true);

        const submitPromise = getAuthState().submit();
        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await submitPromise;

        const state = getAuthState();
        expect(state.isLoading).toBe(false);
        expect(state.statusType).toBe('success');
        expect(state.statusMessage).toBe('Добро пожаловать, student@edu.hse.ru! Вход выполнен.');
        expect(state.session).toMatchObject({
            email: DEMO_USER.email,
            password: DEMO_USER.password,
            storageName: 'localStorage',
        });
        expect(Number.isNaN(Date.parse(state.session?.savedAt ?? ''))).toBe(false);

        const raw = window.localStorage.getItem(SESSION_KEY);
        expect(raw).not.toBeNull();
        const payload = JSON.parse(raw ?? '{}') as SessionPayload;
        expect(payload.email).toBe(DEMO_USER.email);
        expect(payload.password).toBe(DEMO_USER.password);
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();

        const ui = useUiStore.getState();
        expect(ui.confettiBurst).toBe(1);
        expect(ui.isToastVisible).toBe(true);
        expect(ui.toastMessage).toBe('Вход выполнен! Данные сохранены в localStorage.');

        await vi.advanceTimersByTimeAsync(TOAST_DURATION_MS);
        expect(useUiStore.getState().isToastVisible).toBe(false);
    });

    it('без галочки сохраняет сессию в sessionStorage', async () => {
        vi.useFakeTimers();

        getAuthState().setEmail(' Student@Edu.Hse.Ru ');
        getAuthState().setPassword(DEMO_USER.password);
        getAuthState().setRemember(false);

        const submitPromise = getAuthState().submit();
        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await submitPromise;

        const state = getAuthState();
        expect(state.session?.storageName).toBe('sessionStorage');
        expect(state.session?.email).toBe('student@edu.hse.ru');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
        expect(useUiStore.getState().toastMessage).toBe(
            'Вход выполнен! Данные сохранены в sessionStorage.',
        );
    });

    it('игнорирует устаревший ответ входа после выхода', async () => {
        vi.useFakeTimers();

        getAuthState().setEmail(DEMO_USER.email);
        getAuthState().setPassword(DEMO_USER.password);

        const submitPromise = getAuthState().submit();
        getAuthState().logout();

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await submitPromise;

        const state = getAuthState();
        expect(state.isLoading).toBe(false);
        expect(state.session).toBeNull();
        expect(state.statusMessage).toBe('Вы вышли из аккаунта. Сохранённые данные удалены.');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('выходит из аккаунта: очищает хранилище, поля и видимость пароля', async () => {
        vi.useFakeTimers();

        getAuthState().setEmail(DEMO_USER.email);
        getAuthState().setPassword(DEMO_USER.password);
        getAuthState().setRemember(true);

        const submitPromise = getAuthState().submit();
        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await submitPromise;

        getAuthState().togglePasswordVisibility();
        expect(getAuthState().isPasswordVisible).toBe(true);

        getAuthState().logout();

        const state = getAuthState();
        expect(state.email).toBe('');
        expect(state.password).toBe('');
        expect(state.remember).toBe(false);
        expect(state.emailError).toBe('');
        expect(state.passwordError).toBe('');
        expect(state.session).toBeNull();
        expect(state.isPasswordVisible).toBe(false);
        expect(state.statusMessage).toBe('Вы вышли из аккаунта. Сохранённые данные удалены.');
        expect(state.statusType).toBe('info');
        expect(state.focusRequest?.field).toBe('email');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();

        const ui = useUiStore.getState();
        expect(ui.isToastVisible).toBe(true);
        expect(ui.toastMessage).toBe('Вы вышли из аккаунта.');
    });

    it('восстанавливает сохранённую сессию из localStorage', () => {
        const payload: SessionPayload = {
            email: DEMO_USER.email,
            password: DEMO_USER.password,
            savedAt: '2026-12-20T10:00:00.000Z',
        };

        window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));

        getAuthState().restoreSession();

        const state = getAuthState();
        expect(state.email).toBe(DEMO_USER.email);
        expect(state.password).toBe(DEMO_USER.password);
        expect(state.remember).toBe(true);
        expect(state.session).toEqual({ ...payload, storageName: 'localStorage' });
        expect(state.statusMessage).toBe(
            'С возвращением! Данные для student@edu.hse.ru восстановлены.',
        );
        expect(state.statusType).toBe('info');
    });

    it('ничего не делает при восстановлении без сохранённой сессии', () => {
        getAuthState().restoreSession();

        const state = getAuthState();
        expect(state.email).toBe('');
        expect(state.session).toBeNull();
        expect(state.statusMessage).toBe('');
    });

    it('обрабатывает клик по соцсети и переключает видимость пароля', () => {
        getAuthState().handleSocialClick('Google');

        let state = getAuthState();
        expect(state.statusType).toBe('info');
        expect(state.statusMessage).toBe(
            'Вход через Google в демо-режиме недоступен. Используйте почту и пароль.',
        );

        state.togglePasswordVisibility();
        expect(getAuthState().isPasswordVisible).toBe(true);

        getAuthState().togglePasswordVisibility();
        expect(getAuthState().isPasswordVisible).toBe(false);

        getAuthState().setStatus('Готово', 'success');
        state = getAuthState();
        expect(state.statusMessage).toBe('Готово');
        expect(state.statusType).toBe('success');
    });
});
