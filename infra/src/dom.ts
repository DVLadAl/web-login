/** Карта id элементов страницы и их конкретных DOM-типов. */
export interface ElementById {
    top: HTMLBodyElement;
    logo: HTMLAnchorElement;
    'login-card': HTMLElement;
    snowfall: HTMLDivElement;
    'snowfall-extra': HTMLDivElement;
    'login-form': HTMLFormElement;
    email: HTMLInputElement;
    password: HTMLInputElement;
    remember: HTMLInputElement;
    'toggle-password': HTMLButtonElement;
    'submit-btn': HTMLButtonElement;
    'logout-btn': HTMLButtonElement;
    'email-error': HTMLParagraphElement;
    'password-error': HTMLParagraphElement;
    'form-status': HTMLParagraphElement;
    'session-panel': HTMLElement;
    'session-email': HTMLElement;
    'session-storage': HTMLElement;
    'session-time': HTMLElement;
    help: HTMLDetailsElement;
    'confetti-layer': HTMLDivElement;
    toast: HTMLDivElement;
}

export type ElementId = keyof ElementById;

/** Находит элемент по id, возвращает точный DOM-тип и бросает ошибку, если элемента нет. */
export function getById<K extends ElementId>(id: K, root: ParentNode = document): ElementById[K] {
    const element = root.querySelector<ElementById[K]>(`#${id}`);

    if (!element) {
        throw new Error(`Не найден элемент #${id}`);
    }

    return element;
}
