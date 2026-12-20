import { useAuthStore } from '../store/authStore';
import { HelpSection } from './HelpSection';
import { LoginForm } from './LoginForm';
import { SessionPanel } from './SessionPanel';
import { SocialButtons } from './SocialButtons';

/** Карточка авторизации: заголовок, соцсети, форма, сессия и справка. */
export function AuthCard() {
    const handleSocialClick = useAuthStore((state) => state.handleSocialClick);

    return (
        <article className="card">
            <header className="card__header">
                <p className="card__eyebrow">Зимняя сессия открыта</p>
                <h1 className="card__title" id="auth-title">
                    Вход в аккаунт
                </h1>
                <p className="card__subtitle">
                    Войдите, чтобы продолжить обучение. Используйте почту или один из сервисов ниже.
                </p>
            </header>

            <SocialButtons onSelect={handleSocialClick} />

            <div className="divider" role="separator" aria-hidden="true">
                <span className="divider__text">или по почте</span>
            </div>

            <LoginForm />
            <SessionPanel />
            <HelpSection />
        </article>
    );
}
