import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { Field } from './Field';

export interface TextFieldProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'id' | 'value' | 'onChange' | 'onBlur' | 'className' | 'aria-invalid' | 'aria-describedby'
> {
    readonly id: string;
    readonly label: string;
    readonly value: string;
    readonly error: string;
    readonly hint?: string | undefined;
    readonly onChange: (value: string) => void;
    readonly onBlur?: (() => void) | undefined;
    readonly fieldRef?: Ref<HTMLDivElement> | undefined;
    readonly inputRef?: Ref<HTMLInputElement> | undefined;
    readonly inputClassName?: string | undefined;
    readonly trailing?: ReactNode | undefined;
}

/** Переиспользуемое текстовое поле с подписью, подсказкой и ошибкой. */
export function TextField({
    id,
    label,
    value,
    error,
    hint,
    onChange,
    onBlur,
    fieldRef,
    inputRef,
    inputClassName,
    trailing,
    ...rest
}: TextFieldProps) {
    const inputClasses = ['field__input', inputClassName].filter(Boolean).join(' ');
    const describedBy = [hint ? `${id}-hint` : null, `${id}-error`].filter(Boolean).join(' ');

    const input = (
        <input
            {...rest}
            ref={inputRef}
            className={inputClasses}
            id={id}
            value={value}
            aria-invalid={error !== ''}
            aria-describedby={describedBy}
            onChange={(event) => {
                onChange(event.target.value);
            }}
            onBlur={
                onBlur
                    ? () => {
                          onBlur();
                      }
                    : undefined
            }
        />
    );

    return (
        <Field
            htmlFor={id}
            label={label}
            error={error}
            errorId={`${id}-error`}
            hint={hint}
            hintId={hint ? `${id}-hint` : undefined}
            fieldRef={fieldRef}
        >
            {trailing ? (
                <div className="field__control">
                    {input}
                    {trailing}
                </div>
            ) : (
                input
            )}
        </Field>
    );
}
