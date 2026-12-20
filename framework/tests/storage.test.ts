import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    clearStoredSession,
    readSessionFrom,
    readStoredSession,
    saveSession,
    SESSION_KEY,
} from '../src/lib/storage';
import type { SessionPayload, SessionStorages } from '../src/types';

function createMemoryStorage(): Storage {
    const data = new Map<string, string>();

    return {
        get length() {
            return data.size;
        },
        clear() {
            data.clear();
        },
        getItem(key: string) {
            return data.get(key) ?? null;
        },
        key(index: number) {
            return [...data.keys()][index] ?? null;
        },
        removeItem(key: string) {
            data.delete(key);
        },
        setItem(key: string, value: string) {
            data.set(key, value);
        },
    };
}

describe('storage', () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('сохраняет сессию в localStorage при включённом «Сохранять сессию»', () => {
        const storageName = saveSession('student@edu.hse.ru', 'HSE2026!', true);
        const raw = window.localStorage.getItem(SESSION_KEY);

        expect(storageName).toBe('localStorage');
        expect(raw).not.toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();

        const parsed = JSON.parse(raw ?? '{}') as SessionPayload;
        expect(parsed.email).toBe('student@edu.hse.ru');
        expect(parsed.password).toBe('HSE2026!');
        expect(Number.isNaN(Date.parse(parsed.savedAt))).toBe(false);
    });

    it('сохраняет сессию в sessionStorage без галочки', () => {
        const storageName = saveSession('student@edu.hse.ru', 'HSE2026!', false);

        expect(storageName).toBe('sessionStorage');
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
    });

    it('удаляет старую запись из другого хранилища при повторном входе', () => {
        saveSession('student@edu.hse.ru', 'HSE2026!', true);
        saveSession('student@edu.hse.ru', 'HSE2026!', false);

        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
    });

    it('читает localStorage раньше sessionStorage', () => {
        const localPayload: SessionPayload = {
            email: 'local@edu.hse.ru',
            password: 'Local2026!',
            savedAt: '2026-12-20T10:00:00.000Z',
        };
        const sessionPayload: SessionPayload = {
            email: 'session@edu.hse.ru',
            password: 'Session2026!',
            savedAt: '2026-12-20T11:00:00.000Z',
        };

        window.localStorage.setItem(SESSION_KEY, JSON.stringify(localPayload));
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));

        const stored = readStoredSession();

        expect(stored).toEqual({ ...localPayload, storageName: 'localStorage' });
    });

    it('возвращает sessionStorage, если localStorage пуст', () => {
        saveSession('student@edu.hse.ru', 'HSE2026!', false);

        const stored = readStoredSession();

        expect(stored?.storageName).toBe('sessionStorage');
        expect(stored?.email).toBe('student@edu.hse.ru');
        expect(stored?.password).toBe('HSE2026!');
    });

    it('удаляет повреждённый JSON и возвращает null', () => {
        window.localStorage.setItem(SESSION_KEY, '{broken json');

        expect(readStoredSession()).toBeNull();
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('удаляет запись с неверной структурой', () => {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify({ email: 42 }));

        expect(readSessionFrom(window.localStorage)).toBeNull();
        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('очищает оба хранилища', () => {
        window.localStorage.setItem(SESSION_KEY, 'local');
        window.sessionStorage.setItem(SESSION_KEY, 'session');

        clearStoredSession();

        expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    });

    it('возвращает null, если хранилище запрещает запись', () => {
        const failingStorage = createMemoryStorage();
        const storages: SessionStorages = {
            local: failingStorage,
            session: createMemoryStorage(),
        };

        vi.spyOn(failingStorage, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError');
        });

        expect(saveSession('student@edu.hse.ru', 'HSE2026!', true, storages)).toBeNull();
    });
});
