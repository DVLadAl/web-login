import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'social' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    readonly variant?: ButtonVariant;
    readonly isLoading?: boolean;
    readonly children: ReactNode;
}

/** Переиспользуемая кнопка с вариантами оформления и состоянием загрузки. */
export function Button({
    variant = 'primary',
    isLoading = false,
    className,
    disabled,
    type = 'button',
    children,
    ...rest
}: ButtonProps) {
    const classes = ['btn', `btn--${variant}`, isLoading ? 'is-loading' : '', className]
        .filter(Boolean)
        .join(' ');

    return (
        <button {...rest} type={type} className={classes} disabled={Boolean(disabled) || isLoading}>
            {children}
            {variant === 'primary' ? <span className="btn__spinner" aria-hidden="true" /> : null}
        </button>
    );
}
