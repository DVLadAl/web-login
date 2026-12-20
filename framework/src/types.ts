/**
 * Общие типы данных приложения WinterGate.
 */

/** Имена Web Storage, доступные в браузере. */
export type StorageName = 'localStorage' | 'sessionStorage';

/** Пара учётных данных, которую вводит пользователь. */
export interface UserCredentials {
    readonly email: string;
    readonly password: string;
}

/** Данные, которые сохраняются в localStorage или sessionStorage. */
export interface SessionPayload extends UserCredentials {
    readonly savedAt: string;
}

/** Восстановленная сессия вместе с названием хранилища. */
export interface StoredSession extends SessionPayload {
    readonly storageName: StorageName;
}

/** Тип статусного сообщения формы. */
export type FormStatusType = 'info' | 'success' | 'error';

/** Валидатор значения поля: пустая строка означает отсутствие ошибок. */
export type FieldValidator = (value: string) => string;

/** Конкретные хранилища, переданные явно (удобно для тестов и подмены). */
export interface SessionStorages {
    readonly local: Storage;
    readonly session: Storage;
}
