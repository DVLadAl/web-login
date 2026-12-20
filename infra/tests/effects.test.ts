import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    CONFETTI_PIECES,
    EXTRA_SNOWFLAKES,
    initEasterEgg,
    initSnowfall,
    launchConfetti,
    LOGO_CLICKS_TO_SECRET,
    REGULAR_SNOWFLAKES,
    showToast,
} from '../src/effects';
import { loadIndexHtml, mockMatchMedia } from './helpers';

describe('эффекты и пасхалка', () => {
    beforeEach(() => {
        loadIndexHtml();
        mockMatchMedia(false);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('создаёт обычный и дополнительный слои снежинок', () => {
        initSnowfall();

        expect(document.querySelectorAll('#snowfall .snowflake')).toHaveLength(REGULAR_SNOWFLAKES);
        expect(document.querySelectorAll('#snowfall-extra .snowflake')).toHaveLength(
            EXTRA_SNOWFLAKES,
        );
    });

    it('не создаёт снежинки и конфетти при prefers-reduced-motion', () => {
        mockMatchMedia(true);
        initSnowfall();
        launchConfetti();

        expect(document.querySelectorAll('.snowflake')).toHaveLength(0);
        expect(document.querySelectorAll('.confetti')).toHaveLength(0);
    });

    it('запускает конфетти и удаляет частицы после анимации', () => {
        launchConfetti();

        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES);

        const piece = document.querySelector<HTMLElement>('.confetti');
        expect(piece).not.toBeNull();
        piece?.dispatchEvent(new Event('animationend'));

        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES - 1);
    });

    it('пасхалка включается и выключается пятью кликами по логотипу', () => {
        vi.useFakeTimers();
        initEasterEgg();

        const logo = document.querySelector<HTMLElement>('#logo');
        expect(logo).not.toBeNull();

        for (let click = 0; click < LOGO_CLICKS_TO_SECRET - 1; click += 1) {
            logo?.click();
        }

        expect(document.body.classList.contains('blizzard')).toBe(false);

        logo?.click();

        expect(document.body.classList.contains('blizzard')).toBe(true);
        expect(document.querySelector('#toast')?.textContent).toContain('метель активирована');

        for (let click = 0; click < LOGO_CLICKS_TO_SECRET; click += 1) {
            logo?.click();
        }

        expect(document.body.classList.contains('blizzard')).toBe(false);
    });

    it('показывает тост и скрывает его через таймаут', () => {
        vi.useFakeTimers();
        showToast('Привет');

        const toast = document.querySelector<HTMLElement>('#toast');
        expect(toast?.textContent).toBe('Привет');
        expect(toast?.classList.contains('is-visible')).toBe(true);

        vi.advanceTimersByTime(3200);

        expect(toast?.classList.contains('is-visible')).toBe(false);
    });
});
