import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfettiLayer } from '../src/components/ConfettiLayer';
import { Snowfall } from '../src/components/Snowfall';
import { Toast } from '../src/components/Toast';
import { CONFETTI_PIECES, EXTRA_SNOWFLAKES, REGULAR_SNOWFLAKES } from '../src/lib/effects';
import { resetUiStore, useUiStore } from '../src/store/uiStore';
import { fireAnimationEnd, mockMatchMedia, resetAppState } from './helpers';

describe('декоративные эффекты (React-компоненты)', () => {
    beforeEach(() => {
        resetAppState();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('Snowfall создаёт обычный и дополнительный слои снежинок', () => {
        render(<Snowfall />);

        expect(document.querySelectorAll('#snowfall .snowflake')).toHaveLength(REGULAR_SNOWFLAKES);
        expect(document.querySelectorAll('#snowfall-extra .snowflake')).toHaveLength(
            EXTRA_SNOWFLAKES,
        );
        expect(document.querySelectorAll('.snowflake[aria-hidden="true"]')).toHaveLength(
            REGULAR_SNOWFLAKES + EXTRA_SNOWFLAKES,
        );
    });

    it('Snowfall ничего не создаёт при prefers-reduced-motion', () => {
        mockMatchMedia(true);
        render(<Snowfall />);

        expect(document.querySelectorAll('.snowflake')).toHaveLength(0);
        expect(document.querySelector('#snowfall')).not.toBeNull();
        expect(document.querySelector('#snowfall-extra')).not.toBeNull();
    });

    it('ConfettiLayer запускает залп и удаляет частицы по animationend', () => {
        render(<ConfettiLayer />);

        expect(document.querySelectorAll('.confetti')).toHaveLength(0);

        act(() => {
            useUiStore.getState().triggerConfetti();
        });

        const pieces = document.querySelectorAll('.confetti');
        expect(pieces).toHaveLength(CONFETTI_PIECES);

        const firstPiece = pieces[0];
        expect(firstPiece).toBeDefined();

        if (firstPiece) {
            fireAnimationEnd(firstPiece);
        }

        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES - 1);
    });

    it('ConfettiLayer создаёт новый залп при повторном успешном входе', () => {
        render(<ConfettiLayer />);

        act(() => {
            useUiStore.getState().triggerConfetti();
        });
        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES);

        act(() => {
            useUiStore.getState().triggerConfetti();
        });
        expect(document.querySelectorAll('.confetti')).toHaveLength(CONFETTI_PIECES);
    });

    it('ConfettiLayer не создаёт частицы при prefers-reduced-motion', () => {
        mockMatchMedia(true);
        render(<ConfettiLayer />);

        act(() => {
            useUiStore.getState().triggerConfetti();
        });

        expect(document.querySelectorAll('.confetti')).toHaveLength(0);
    });

    it('Toast показывается и скрывается по таймеру', () => {
        vi.useFakeTimers();
        render(<Toast />);

        const toast = document.getElementById('toast');
        expect(toast).not.toBeNull();
        expect(toast).not.toHaveClass('is-visible');

        act(() => {
            useUiStore.getState().showToast('Привет', 1000);
        });

        expect(toast).toHaveTextContent('Привет');
        expect(toast).toHaveClass('is-visible');

        act(() => {
            vi.advanceTimersByTime(999);
        });
        expect(toast).toHaveClass('is-visible');

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(toast).not.toHaveClass('is-visible');
    });

    it('uiStore переключает метель, скрывает тост и сбрасывается', () => {
        vi.useFakeTimers();

        expect(useUiStore.getState().toggleBlizzard()).toBe(true);
        expect(useUiStore.getState().isBlizzard).toBe(true);
        expect(useUiStore.getState().toggleBlizzard()).toBe(false);

        useUiStore.getState().showToast('Сообщение');
        expect(useUiStore.getState().isToastVisible).toBe(true);

        useUiStore.getState().hideToast();
        expect(useUiStore.getState().isToastVisible).toBe(false);

        useUiStore.getState().triggerConfetti();
        expect(useUiStore.getState().confettiBurst).toBe(1);

        resetUiStore();
        expect(useUiStore.getState()).toMatchObject({
            isBlizzard: false,
            confettiBurst: 0,
            toastMessage: '',
            isToastVisible: false,
        });
    });
});
