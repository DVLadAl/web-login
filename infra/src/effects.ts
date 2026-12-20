const SNOW_CHARACTERS = ['❄', '❅', '❆', '✻'] as const;
const CONFETTI_COLORS = ['#7dd3fc', '#a78bfa', '#f472b6', '#6ee7b7', '#fde68a', '#ffffff'] as const;

export const REGULAR_SNOWFLAKES = 26;
export const EXTRA_SNOWFLAKES = 48;
export const CONFETTI_PIECES = 90;
export const LOGO_CLICKS_TO_SECRET = 5;

const LOGO_RESET_DELAY_MS = 1500;
const TOAST_DURATION_MS = 3200;

let toastTimerId: number | undefined;

const randomBetween = (min: number, max: number): number => Math.random() * (max - min) + min;

const pickRandom = <T>(items: readonly [T, ...T[]]): T => {
    const item = items[Math.floor(Math.random() * items.length)];
    return item ?? items[0];
};

function prefersReducedMotion(win: Window = window): boolean {
    return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function createSnowflake(extra: boolean, doc: Document): HTMLSpanElement {
    const flake = doc.createElement('span');
    const size = extra ? randomBetween(8, 18) : randomBetween(10, 22);
    const duration = extra ? randomBetween(4.5, 9) : randomBetween(9, 18);
    const drift = randomBetween(-140, 140);

    flake.className = 'snowflake';
    flake.textContent = pickRandom(SNOW_CHARACTERS);
    flake.setAttribute('aria-hidden', 'true');
    flake.style.setProperty('--flake-left', `${randomBetween(0, 100)}%`);
    flake.style.setProperty('--flake-size', `${size}px`);
    flake.style.setProperty('--flake-duration', `${duration}s`);
    // Отрицательная задержка «размазывает» снежинки по экрану сразу при загрузке.
    flake.style.setProperty('--flake-delay', `-${randomBetween(0, duration)}s`);
    flake.style.setProperty('--flake-drift', `${drift}px`);
    flake.style.setProperty('--flake-opacity', String(randomBetween(0.35, 0.9)));

    return flake;
}

/** Создаёт обычный и дополнительный (для пасхалки) слои снежинок. */
export function initSnowfall(doc: Document = document, win: Window = window): void {
    if (prefersReducedMotion(win)) {
        return;
    }

    const regularLayer = doc.querySelector<HTMLElement>('#snowfall');
    const extraLayer = doc.querySelector<HTMLElement>('#snowfall-extra');

    const fillLayer = (layer: HTMLElement | null, count: number, extra: boolean): void => {
        if (!layer) {
            return;
        }

        const fragment = doc.createDocumentFragment();

        for (let index = 0; index < count; index += 1) {
            fragment.appendChild(createSnowflake(extra, doc));
        }

        layer.appendChild(fragment);
    };

    fillLayer(regularLayer, REGULAR_SNOWFLAKES, false);
    fillLayer(extraLayer, EXTRA_SNOWFLAKES, true);
}

/** Запускает конфетти при успешном входе. */
export function launchConfetti(doc: Document = document, win: Window = window): void {
    if (prefersReducedMotion(win)) {
        return;
    }

    const layer = doc.querySelector<HTMLElement>('.confetti-layer');

    if (!layer) {
        return;
    }

    for (let index = 0; index < CONFETTI_PIECES; index += 1) {
        const piece = doc.createElement('span');
        const duration = randomBetween(2.2, 4);
        const delay = randomBetween(0, 0.35);

        piece.className = 'confetti';
        piece.style.setProperty('--confetti-x', `${randomBetween(0, 100)}%`);
        piece.style.setProperty('--confetti-drift', `${randomBetween(-180, 180)}px`);
        piece.style.setProperty('--confetti-duration', `${duration}s`);
        piece.style.setProperty('--confetti-delay', `${delay}s`);
        piece.style.setProperty('--confetti-rotate', `${randomBetween(360, 1080)}deg`);
        piece.style.setProperty('--confetti-color', pickRandom(CONFETTI_COLORS));
        piece.style.setProperty('--confetti-w', `${randomBetween(6, 11)}px`);
        piece.style.setProperty('--confetti-h', `${randomBetween(10, 18)}px`);
        piece.style.borderRadius = Math.random() > 0.6 ? '50%' : '2px';

        piece.addEventListener(
            'animationend',
            () => {
                piece.remove();
            },
            { once: true },
        );
        layer.appendChild(piece);
    }
}

/** Показывает всплывающее уведомление внизу экрана. */
export function showToast(
    message: string,
    doc: Document = document,
    win: Window = window,
    duration: number = TOAST_DURATION_MS,
): void {
    const toast = doc.querySelector<HTMLElement>('#toast');

    if (!toast) {
        return;
    }

    if (toastTimerId !== undefined) {
        win.clearTimeout(toastTimerId);
    }

    toast.textContent = message;
    toast.classList.add('is-visible');

    toastTimerId = win.setTimeout(() => {
        toast.classList.remove('is-visible');
    }, duration);
}

/** Пасхалка: пять кликов по логотипу переключают режим «метель». */
export function initEasterEgg(doc: Document = document, win: Window = window): void {
    const logo = doc.querySelector<HTMLElement>('#logo');

    if (!logo) {
        return;
    }

    let clickCount = 0;
    let resetTimerId: number | undefined;

    logo.addEventListener('click', () => {
        clickCount += 1;

        if (resetTimerId !== undefined) {
            win.clearTimeout(resetTimerId);
        }

        resetTimerId = win.setTimeout(() => {
            clickCount = 0;
        }, LOGO_RESET_DELAY_MS);

        if (clickCount < LOGO_CLICKS_TO_SECRET) {
            return;
        }

        clickCount = 0;
        const isBlizzardOn = doc.body.classList.toggle('blizzard');

        showToast(
            isBlizzardOn
                ? '❄ Пасхалка: метель активирована! Снегопад усилился.'
                : 'Пасхалка выключена: метель утихла.',
            doc,
            win,
        );
    });
}
