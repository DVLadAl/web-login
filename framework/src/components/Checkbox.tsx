export interface CheckboxProps {
    readonly id: string;
    readonly name?: string | undefined;
    readonly label: string;
    readonly checked: boolean;
    readonly onChange: (checked: boolean) => void;
}

/** Чекбокс с подписью в одну строку. */
export function Checkbox({ id, name, label, checked, onChange }: CheckboxProps) {
    return (
        <div className="field field--inline">
            <input
                className="checkbox"
                id={id}
                name={name}
                type="checkbox"
                checked={checked}
                onChange={(event) => {
                    onChange(event.target.checked);
                }}
            />
            <label className="checkbox__label" htmlFor={id}>
                {label}
            </label>
        </div>
    );
}
