import { describe, expect, it } from 'vitest';
import {
    EMAIL_PATTERN,
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
    validateEmail,
    validatePassword,
} from '../src/lib/validation';

describe('validateEmail', () => {
    it('принимает корректный email и игнорирует пробелы по краям', () => {
        expect(validateEmail('student@edu.hse.ru')).toBe('');
        expect(validateEmail('  Student@Edu.Hse.Ru  ')).toBe('');
    });

    it('требует заполнить поле', () => {
        expect(validateEmail('')).toBe('Введите электронную почту.');
        expect(validateEmail('   ')).toBe('Введите электронную почту.');
    });

    it('отклоняет строки, не похожие на email', () => {
        const invalidEmails = [
            'not-an-email',
            'student@',
            '@edu.hse.ru',
            'student@edu',
            'student@edu.h',
            'student @edu.hse.ru',
            'student@@edu.hse.ru',
        ];

        invalidEmails.forEach((email) => {
            expect(validateEmail(email)).toBe(
                'Введите корректный email, например student@edu.hse.ru.',
            );
        });
    });

    it('экспортирует регулярное выражение для email', () => {
        expect(EMAIL_PATTERN.test('student@edu.hse.ru')).toBe(true);
        expect(EMAIL_PATTERN.test('student@edu')).toBe(false);
    });
});

describe('validatePassword', () => {
    it('принимает пароль из демо-аккаунта', () => {
        expect(validatePassword('HSE2026!')).toBe('');
    });

    it('принимает пароль на границах допустимой длины', () => {
        const minLengthPassword = 'a'.repeat(MIN_PASSWORD_LENGTH - 1) + '1';
        const maxLengthPassword = 'a'.repeat(MAX_PASSWORD_LENGTH - 1) + '1';

        expect(validatePassword(minLengthPassword)).toBe('');
        expect(validatePassword(maxLengthPassword)).toBe('');
    });

    it('требует заполнить поле', () => {
        expect(validatePassword('')).toBe('Введите пароль.');
    });

    it('отклоняет слишком короткий пароль', () => {
        expect(validatePassword('Abc123!')).toBe('Пароль должен содержать минимум 8 символов.');
    });

    it('отклоняет слишком длинный пароль', () => {
        expect(validatePassword('a'.repeat(MAX_PASSWORD_LENGTH) + '1')).toBe(
            'Пароль не должен быть длиннее 64 символов.',
        );
    });

    it('требует хотя бы одну букву', () => {
        expect(validatePassword('12345678!')).toBe('Пароль должен содержать хотя бы одну букву.');
    });

    it('требует хотя бы одну цифру', () => {
        expect(validatePassword('abcdefgh!')).toBe('Пароль должен содержать хотя бы одну цифру.');
    });

    it('поддерживает кириллицу в пароле', () => {
        expect(validatePassword('Пароль123')).toBe('');
    });
});
