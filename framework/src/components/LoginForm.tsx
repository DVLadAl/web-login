import { useEffect, useRef } from 'react';
import type { SubmitEvent } from 'react';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../lib/validation';
import { useAuthStore } from '../store/authStore';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { TextField } from './TextField';

/** Форма входа: поля, валидация, загрузка, статус и переключатель пароля. */
export function LoginForm() {
    const email = useAuthStore((state) => state.email);
    const password = useAuthStore((state) => state.password);
    const remember = useAuthStore((state) => state.remember);
    const emailError = useAuthStore((state) => state.emailError);
    const passwordError = useAuthStore((state) => state.passwordError);
    const statusMessage = useAuthStore((state) => state.statusMessage);
    const statusType = useAuthStore((state) => state.statusType);
    const isLoading = useAuthStore((state) => state.isLoading);
    const isPasswordVisible = useAuthStore((state) => state.isPasswordVisible);
    const focusRequest = useAuthStore((state) => state.focusRequest);
    const shakeRequest = useAuthStore((state) => state.shakeRequest);
    const setEmail = useAuthStore((state) => state.setEmail);
    const setPassword = useAuthStore((state) => state.setPassword);
    const blurEmail = useAuthStore((state) => state.blurEmail);
    const blurPassword = useAuthStore((state) => state.blurPassword);
    const setRemember = useAuthStore((state) => state.setRemember);
    const togglePasswordVisibility = useAuthStore((state) => state.togglePasswordVisibility);
    const submit = useAuthStore((state) => state.submit);

    const formRef = useRef<HTMLFormElement>(null);
    const emailFieldRef = useRef<HTMLDivElement>(null);
    const passwordFieldRef = useRef<HTMLDivElement>(null);
    const emailInputRef = useRef<HTMLInputElement>(null);
    const passwordInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!focusRequest) {
            return;
        }

        const input =
            focusRequest.field === 'email' ? emailInputRef.current : passwordInputRef.current;

        if (!input) {
            return;
        }

        input.focus();

        if (focusRequest.select) {
            input.select();
        }
    }, [focusRequest]);

    useEffect(() => {
        if (!shakeRequest) {
            return;
        }

        shakeRequest.targets.forEach((target) => {
            let element: HTMLElement | null;

            if (target === 'email') {
                element = emailFieldRef.current;
            } else if (target === 'password') {
                element = passwordFieldRef.current;
            } else {
                element = formRef.current;
            }

            if (!element) {
                return;
            }

            element.classList.remove('is-shaking');
            // Принудительный reflow, чтобы анимация запустилась повторно.
            element.getBoundingClientRect();
            element.classList.add('is-shaking');
        });
    }, [shakeRequest]);

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        void submit();
    };

    return (
        <form
            className="form"
            id="login-form"
            ref={formRef}
            noValidate
            aria-busy={isLoading}
            onSubmit={handleSubmit}
        >
            <TextField
                id="email"
                label="Электронная почта"
                type="email"
                inputMode="email"
                placeholder="student@edu.hse.ru"
                autoComplete="username"
                spellCheck={false}
                required
                value={email}
                error={emailError}
                fieldRef={emailFieldRef}
                inputRef={emailInputRef}
                onChange={setEmail}
                onBlur={blurEmail}
            />

            <TextField
                id="password"
                label="Пароль"
                type={isPasswordVisible ? 'text' : 'password'}
                placeholder="Введите пароль"
                autoComplete="current-password"
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={MAX_PASSWORD_LENGTH}
                required
                value={password}
                error={passwordError}
                hint="Минимум 8 символов, хотя бы одна буква и одна цифра."
                fieldRef={passwordFieldRef}
                inputRef={passwordInputRef}
                inputClassName="field__input--password"
                onChange={setPassword}
                onBlur={blurPassword}
                trailing={
                    <button
                        className="password-toggle"
                        id="toggle-password"
                        type="button"
                        aria-label={isPasswordVisible ? 'Скрыть пароль' : 'Показать пароль'}
                        aria-pressed={isPasswordVisible}
                        aria-controls="password"
                        onClick={togglePasswordVisibility}
                    >
                        <span className="password-toggle__icon" aria-hidden="true">
                            {isPasswordVisible ? '🙈' : '👁'}
                        </span>
                    </button>
                }
            />

            <Checkbox
                id="remember"
                name="remember"
                label="Сохранять сессию"
                checked={remember}
                onChange={setRemember}
            />

            <Button id="submit-btn" type="submit" variant="primary" isLoading={isLoading}>
                <span className="btn__text">{isLoading ? 'Входим…' : 'Войти'}</span>
            </Button>

            <p
                className={`form__status form__status--${statusType}`}
                id="form-status"
                role="status"
                aria-live="polite"
            >
                {statusMessage}
            </p>
        </form>
    );
}
