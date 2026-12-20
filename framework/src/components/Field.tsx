import type { ReactNode, Ref } from 'react';

export interface FieldProps {
    readonly htmlFor: string;
    readonly label: string;
    readonly error: string;
    readonly errorId: string;
    readonly hint?: string | undefined;
    readonly hintId?: string | undefined;
    readonly className?: string | undefined;
    readonly fieldRef?: Ref<HTMLDivElement> | undefined;
    readonly children: ReactNode;
}

/** Обёртка поля формы: подпись, контрол, подсказка и сообщение об ошибке. */
export function Field({
    htmlFor,
    label,
    error,
    errorId,
    hint,
    hintId,
    className,
    fieldRef,
    children,
}: FieldProps) {
    const classes = ['field', className].filter(Boolean).join(' ');

    return (
        <div className={classes} ref={fieldRef}>
            <label className="field__label" htmlFor={htmlFor}>
                {label}
            </label>
            {children}
            {hint ? (
                <p className="field__hint" id={hintId}>
                    {hint}
                </p>
            ) : null}
            <p className="field__error" id={errorId} role="alert" aria-live="polite">
                {error}
            </p>
        </div>
    );
}
