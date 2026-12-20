import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/Button';

describe('Button', () => {
    it('по умолчанию рендерит primary-кнопку с type="button" и вызывает onClick', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(<Button onClick={onClick}>Войти</Button>);

        const button = screen.getByRole('button', { name: 'Войти' });
        expect(button).toHaveClass('btn', 'btn--primary');
        expect(button).toHaveAttribute('type', 'button');
        expect(button).toBeEnabled();

        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('поддерживает варианты оформления и дополнительные классы', () => {
        render(
            <>
                <Button variant="social" className="social-btn">
                    Google
                </Button>
                <Button variant="ghost">Выйти</Button>
            </>,
        );

        expect(screen.getByRole('button', { name: 'Google' })).toHaveClass(
            'btn',
            'btn--social',
            'social-btn',
        );
        expect(screen.getByRole('button', { name: 'Выйти' })).toHaveClass('btn', 'btn--ghost');
    });

    it('в состоянии загрузки блокируется, получает is-loading и спиннер', () => {
        const onClick = vi.fn();

        render(
            <Button type="submit" isLoading onClick={onClick}>
                Входим…
            </Button>,
        );

        const button = screen.getByRole('button', { name: 'Входим…' });

        expect(button).toBeDisabled();
        expect(button).toHaveClass('is-loading');
        expect(button).toHaveAttribute('type', 'submit');
        expect(button.querySelector('.btn__spinner')).not.toBeNull();

        fireEvent.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('учитывает внешний disabled', () => {
        const onClick = vi.fn();

        render(
            <Button disabled onClick={onClick}>
                Недоступно
            </Button>,
        );

        const button = screen.getByRole('button', { name: 'Недоступно' });
        expect(button).toBeDisabled();

        fireEvent.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });
});
