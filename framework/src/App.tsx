import { useEffect } from 'react';
import { AuthCard } from './components/AuthCard';
import { ConfettiLayer } from './components/ConfettiLayer';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { Snowfall } from './components/Snowfall';
import { Toast } from './components/Toast';
import { useAuthStore } from './store/authStore';
import { useUiStore } from './store/uiStore';

export function App() {
    const restoreSession = useAuthStore((state) => state.restoreSession);
    const isBlizzard = useUiStore((state) => state.isBlizzard);

    useEffect(() => {
        restoreSession();
    }, [restoreSession]);

    useEffect(() => {
        document.body.classList.toggle('blizzard', isBlizzard);

        return () => {
            document.body.classList.remove('blizzard');
        };
    }, [isBlizzard]);

    return (
        <>
            <a className="skip-link" href="#login-form">
                Перейти к форме входа
            </a>

            <Snowfall />

            <SiteHeader />

            <main className="page">
                <section className="auth" id="login-card" aria-labelledby="auth-title">
                    <AuthCard />
                </section>
            </main>

            <SiteFooter />

            <ConfettiLayer />
            <Toast />
        </>
    );
}
