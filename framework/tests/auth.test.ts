import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    checkCredentials,
    DEMO_USER,
    LOGIN_DELAY_MS,
    normalizeEmail,
    simulateLogin,
} from '../src/lib/auth';

describe('normalizeEmail', () => {
    it('убирает пробелы и приводит к нижнему регистру', () => {
        expect(normalizeEmail('  Student@EDU.HSE.ru  ')).toBe('student@edu.hse.ru');
    });
});

describe('checkCredentials', () => {
    it('принимает демо-пару без учёта регистра email', () => {
        expect(checkCredentials(DEMO_USER.email, DEMO_USER.password)).toBe(true);
        expect(checkCredentials(' Student@Edu.Hse.Ru ', DEMO_USER.password)).toBe(true);
    });

    it('отклоняет неверный пароль', () => {
        expect(checkCredentials(DEMO_USER.email, 'wrong-password')).toBe(false);
        expect(checkCredentials(DEMO_USER.email, 'hse2026!')).toBe(false);
    });

    it('отклоняет неверный email', () => {
        expect(checkCredentials('other@edu.hse.ru', DEMO_USER.password)).toBe(false);
    });
});

describe('simulateLogin', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('отвечает только после задержки', async () => {
        let isSettled = false;
        const loginPromise = simulateLogin(DEMO_USER.email, DEMO_USER.password);

        loginPromise
            .then(() => {
                isSettled = true;
            })
            .catch(() => undefined);

        await Promise.resolve();
        expect(isSettled).toBe(false);

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS - 1);
        expect(isSettled).toBe(false);

        await vi.advanceTimersByTimeAsync(1);
        await expect(loginPromise).resolves.toBe(true);
        expect(isSettled).toBe(true);
    });

    it('возвращает false для неверных данных', async () => {
        const loginPromise = simulateLogin(DEMO_USER.email, 'wrong-password');

        await vi.advanceTimersByTimeAsync(LOGIN_DELAY_MS);
        await expect(loginPromise).resolves.toBe(false);
    });
});
