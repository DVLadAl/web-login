import type { UserCredentials } from '../types';

export const LOGIN_DELAY_MS = 900;

export const DEMO_USER: Readonly<UserCredentials> = Object.freeze({
    email: 'student@edu.hse.ru',
    password: 'HSE2026!',
});

/** Приводит email к виду, в котором он сравнивается с демо-аккаунтом. */
export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

/** Синхронно сравнивает введённые данные с захардкоженным демо-аккаунтом. */
export function checkCredentials(email: string, password: string): boolean {
    return normalizeEmail(email) === DEMO_USER.email && password === DEMO_USER.password;
}

/** Имитирует запрос к несуществующему API: отвечает через LOGIN_DELAY_MS миллисекунд. */
export function simulateLogin(email: string, password: string): Promise<boolean> {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            resolve(checkCredentials(email, password));
        }, LOGIN_DELAY_MS);
    });
}
