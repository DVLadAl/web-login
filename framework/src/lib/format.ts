import type { StorageName } from '../types';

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
