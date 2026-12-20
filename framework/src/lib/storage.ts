import type { SessionPayload, SessionStorages, StorageName, StoredSession } from '../types';

export const SESSION_KEY = 'wintergate.session';

function isSessionPayload(value: unknown): value is SessionPayload {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const record = value as Record<string, unknown>;

    return (
        typeof record['email'] === 'string' &&
        typeof record['password'] === 'string' &&
        typeof record['savedAt'] === 'string'
    );
}

function getDefaultStorages(): SessionStorages {
    return {
        local: window.localStorage,
        session: window.sessionStorage,
    };
}

function safeRemove(storage: Storage): void {
    try {
        storage.removeItem(SESSION_KEY);
    } catch {
        // Хранилище может быть недоступно (приватный режим, запрет cookies).
    }
}

/** Читает и валидирует запись из одного хранилища. */
export function readSessionFrom(storage: Storage): SessionPayload | null {
    try {
        const raw = storage.getItem(SESSION_KEY);

        if (!raw) {
            return null;
        }

        const parsed: unknown = JSON.parse(raw);

        if (!isSessionPayload(parsed)) {
            safeRemove(storage);
            return null;
        }

        return {
            email: parsed.email,
            password: parsed.password,
            savedAt: parsed.savedAt,
        };
    } catch {
        // Повреждённый JSON или недоступное хранилище не должны ломать страницу.
        safeRemove(storage);
        return null;
    }
}

/** Сначала ищет постоянную сессию в localStorage, затем временную в sessionStorage. */
export function readStoredSession(
    storages: SessionStorages = getDefaultStorages(),
): StoredSession | null {
    const persistent = readSessionFrom(storages.local);

    if (persistent) {
        return { ...persistent, storageName: 'localStorage' };
    }

    const temporary = readSessionFrom(storages.session);

    if (temporary) {
        return { ...temporary, storageName: 'sessionStorage' };
    }

    return null;
}

/** Сохраняет пару почта–пароль в выбранное хранилище и возвращает его имя. */
export function saveSession(
    email: string,
    password: string,
    remember: boolean,
    storages: SessionStorages = getDefaultStorages(),
): StorageName | null {
    const payload: SessionPayload = {
        email,
        password,
        savedAt: new Date().toISOString(),
    };

    const targetStorage = remember ? storages.local : storages.session;
    const targetName: StorageName = remember ? 'localStorage' : 'sessionStorage';

    safeRemove(storages.local);
    safeRemove(storages.session);

    try {
        targetStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        return targetName;
    } catch {
        return null;
    }
}

/** Удаляет сохранённую сессию из обоих хранилищ. */
export function clearStoredSession(storages: SessionStorages = getDefaultStorages()): void {
    safeRemove(storages.local);
    safeRemove(storages.session);
}
