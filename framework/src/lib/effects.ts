import type { CSSProperties } from 'react';

const SNOW_CHARACTERS = ['❄', '❅', '❆', '✻'] as const;
const CONFETTI_COLORS = ['#7dd3fc', '#a78bfa', '#f472b6', '#6ee7b7', '#fde68a', '#ffffff'] as const;

export const REGULAR_SNOWFLAKES = 26;
export const EXTRA_SNOWFLAKES = 48;
export const CONFETTI_PIECES = 90;
export const LOGO_CLICKS_TO_SECRET = 5;
export const LOGO_RESET_DELAY_MS = 1500;

export interface SnowflakeStyle extends CSSProperties {
    '--flake-left': string;
    '--flake-size': string;
    '--flake-duration': string;
    '--flake-delay': string;
    '--flake-drift': string;
    '--flake-opacity': string;
}

export interface Snowflake {
    readonly id: number;
    readonly char: string;
    readonly style: SnowflakeStyle;
}

export interface ConfettiStyle extends CSSProperties {
    '--confetti-x': string;
    '--confetti-drift': string;
    '--confetti-duration': string;
    '--confetti-delay': string;
    '--confetti-rotate': string;
    '--confetti-color': string;
    '--confetti-w': string;
    '--confetti-h': string;
}

export interface ConfettiPiece {
    readonly id: number;
    readonly style: ConfettiStyle;
}

const randomBetween = (min: number, max: number): number => Math.random() * (max - min) + min;

const pickRandom = <T>(items: readonly [T, ...T[]]): T => {
    const item = items[Math.floor(Math.random() * items.length)];
    return item ?? items[0];
};

/** Проверяет системную настройку «уменьшить движение». */
export function prefersReducedMotion(win: Window = window): boolean {
    return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Генерирует описание снежинок для декоративных слоёв. */
export function generateSnowflakes(
    count: number,
    extra: boolean,
    startId = 0,
): readonly Snowflake[] {
    const flakes: Snowflake[] = [];

    for (let index = 0; index < count; index += 1) {
        const size = extra ? randomBetween(8, 18) : randomBetween(10, 22);
        const duration = extra ? randomBetween(4.5, 9) : randomBetween(9, 18);
        const drift = randomBetween(-140, 140);

        flakes.push({
            id: startId + index,
            char: pickRandom(SNOW_CHARACTERS),
            style: {
                '--flake-left': `${randomBetween(0, 100)}%`,
                '--flake-size': `${size}px`,
                '--flake-duration': `${duration}s`,
                // Отрицательная задержка «размазывает» снежинки по экрану сразу при загрузке.
                '--flake-delay': `-${randomBetween(0, duration)}s`,
                '--flake-drift': `${drift}px`,
                '--flake-opacity': String(randomBetween(0.35, 0.9)),
            },
        });
    }

    return flakes;
}

/** Генерирует частицы конфетти для анимации успешного входа. */
export function generateConfetti(
    count: number = CONFETTI_PIECES,
    startId = 0,
): readonly ConfettiPiece[] {
    const pieces: ConfettiPiece[] = [];

    for (let index = 0; index < count; index += 1) {
        const duration = randomBetween(2.2, 4);
        const delay = randomBetween(0, 0.35);

        pieces.push({
            id: startId + index,
            style: {
                '--confetti-x': `${randomBetween(0, 100)}%`,
                '--confetti-drift': `${randomBetween(-180, 180)}px`,
                '--confetti-duration': `${duration}s`,
                '--confetti-delay': `${delay}s`,
                '--confetti-rotate': `${randomBetween(360, 1080)}deg`,
                '--confetti-color': pickRandom(CONFETTI_COLORS),
                '--confetti-w': `${randomBetween(6, 11)}px`,
                '--confetti-h': `${randomBetween(10, 18)}px`,
                borderRadius: Math.random() > 0.6 ? '50%' : '2px',
            },
        });
    }

    return pieces;
}
