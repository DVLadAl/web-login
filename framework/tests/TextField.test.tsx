import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from '../src/components/TextField';

describe('TextField', () => {
    it('связывает подпись, подсказку и ошибку с полем', () => {
        render(
            <TextField
                id="email"
                label="Электронная почта"
                type="email"
                value=""
                error="Введите электронную почту."
                hint="Например, student@edu.hse.ru"
                onChange={() => undefined}
            />,
        );

        const input = screen.getByLabelText('Электронная почта');

        expect(input).toHaveAttribute('id', 'email');
        expect(input).toHaveAttribute('type', 'email');
        expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(input).toHaveAttribute('aria-describedby', 'email-hint email-error');
        expect(screen.getByText('Например, student@edu.hse.ru')).toHaveAttribute(
            'id',
            'email-hint',
        );
        expect(screen.getByRole('alert')).toHaveTextContent('Введите электронную почту.');
    });

    it('не помечает поле ошибочным, если ошибки нет', () => {
        render(
            <TextField
                id="email"
                label="Электронная почта"
                value="student@edu.hse.ru"
                error=""
                onChange={() => undefined}
            />,
        );

        const input = screen.getByLabelText('Электронная почта');

        expect(input).toHaveAttribute('aria-invalid', 'false');
        expect(input).toHaveAttribute('aria-describedby', 'email-error');
        expect(screen.queryByText(/./, { selector: '.field__error' })).toBeNull();
    });

    it('передаёт значение и события change/blur наружу', () => {
        const onChange = vi.fn();
        const onBlur = vi.fn();

        render(
            <TextField
                id="email"
                label="Электронная почта"
                value=""
                error=""
                onChange={onChange}
                onBlur={onBlur}
            />,
        );

        const input = screen.getByLabelText('Электронная почта');

        fireEvent.change(input, { target: { value: 'student@edu.hse.ru' } });
        fireEvent.blur(input);

        expect(onChange).toHaveBeenCalledWith('student@edu.hse.ru');
        expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('оборачивает поле в field__control, если передан trailing-элемент', () => {
        render(
            <TextField
                id="password"
                label="Пароль"
                type="password"
                value=""
                error=""
                inputClassName="field__input--password"
                onChange={() => undefined}
                trailing={<button type="button">Показать</button>}
            />,
        );

        const input = screen.getByLabelText('Пароль');

        expect(input).toHaveClass('field__input', 'field__input--password');
        expect(input.parentElement).toHaveClass('field__control');
        expect(screen.getByRole('button', { name: 'Показать' })).toBeInTheDocument();
    });
});
