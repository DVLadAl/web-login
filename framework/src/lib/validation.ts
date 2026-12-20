import type { FieldValidator } from '../types';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;

/** Проверяет email и возвращает текст ошибки или пустую строку. */
export const validateEmail: FieldValidator = (value) => {
    const email = value.trim();

    if (!email) {
        return 'Введите электронную почту.';
    }

    if (!EMAIL_PATTERN.test(email)) {
        return 'Введите корректный email, например student@edu.hse.ru.';
    }

    return '';
};

/** Проверяет пароль по ограничениям длины и состава. */
export const validatePassword: FieldValidator = (value) => {
    if (!value) {
        return 'Введите пароль.';
    }

    if (value.length < MIN_PASSWORD_LENGTH) {
        return 'Пароль должен содержать минимум 8 символов.';
    }

    if (value.length > MAX_PASSWORD_LENGTH) {
        return 'Пароль не должен быть длиннее 64 символов.';
    }

    if (!/[A-Za-zА-Яа-яЁё]/.test(value)) {
        return 'Пароль должен содержать хотя бы одну букву.';
    }

    if (!/\d/.test(value)) {
        return 'Пароль должен содержать хотя бы одну цифру.';
    }

    return '';
};
