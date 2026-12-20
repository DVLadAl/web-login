import { useEasterEgg } from '../hooks/useEasterEgg';

export function SiteHeader() {
    const handleLogoClick = useEasterEgg();

    return (
        <header className="site-header">
            <a
                className="logo"
                id="logo"
                href="#top"
                aria-label="WinterGate — наверх страницы"
                onClick={handleLogoClick}
            >
                <span className="logo__icon" aria-hidden="true">
                    ❄
                </span>
                <span className="logo__text">
                    Winter<span className="logo__accent">Gate</span>
                </span>
            </a>
            <nav className="site-nav" aria-label="Основная навигация">
                <a className="site-nav__link" href="#login-card">
                    Вход
                </a>
                <a className="site-nav__link" href="#help">
                    Помощь
                </a>
            </nav>
        </header>
    );
}
