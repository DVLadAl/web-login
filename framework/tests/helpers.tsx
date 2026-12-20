import { fireEvent, render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import { App } from '../src/App';
import { authStoreInitialState, useAuthStore } from '../src/store/authStore';
import { resetUiStore } from '../src/store/uiStore';

/** Подменяет matchMedia в jsdom, где он не реализован по умолчанию. */
export function mockMatchMedia(matches = false): void {
    Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: (query: string) => ({
            matches,
            media: query,
        }),
    });
}

/** Сбрасывает Zustand-хранилища, Web Storage, класс на body и настройку анимаций. */
export function resetAppState(): void {
    useAuthStore.setState(authStoreInitialState);
    resetUiStore();
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.body.classList.remove('blizzard');
    mockMatchMedia(false);
}

/** Рендерит всё приложение целиком. */
export function renderApp(): RenderResult {
    return render(<App />);
}

/**
 * В jsdom есть стилевое свойство WebkitAnimation, поэтому React подписывается
 * на префиксное событие webkitAnimationEnd. Отправляем оба варианта.
 */
export function fireAnimationEnd(element: Element): void {
    fireEvent(element, new Event('webkitAnimationEnd', { bubbles: true }));
    fireEvent(element, new Event('animationend', { bubbles: true }));
}
