import { useEffect, useRef } from 'react';
import { LOGO_CLICKS_TO_SECRET, LOGO_RESET_DELAY_MS } from '../lib/effects';
import { useUiStore } from '../store/uiStore';

/** Пасхалка: пять кликов по логотипу переключают режим «метель». */
export function useEasterEgg(): () => void {
    const clickCountRef = useRef(0);
    const resetTimerRef = useRef<number | undefined>(undefined);
    const toggleBlizzard = useUiStore((state) => state.toggleBlizzard);
    const showToast = useUiStore((state) => state.showToast);

    useEffect(() => {
        return () => {
            if (resetTimerRef.current !== undefined) {
                window.clearTimeout(resetTimerRef.current);
            }
        };
    }, []);

    return () => {
        clickCountRef.current += 1;

        if (resetTimerRef.current !== undefined) {
            window.clearTimeout(resetTimerRef.current);
        }

        resetTimerRef.current = window.setTimeout(() => {
            clickCountRef.current = 0;
        }, LOGO_RESET_DELAY_MS);

        if (clickCountRef.current < LOGO_CLICKS_TO_SECRET) {
            return;
        }

        clickCountRef.current = 0;
        const isBlizzardOn = toggleBlizzard();

        showToast(
            isBlizzardOn
                ? '❄ Пасхалка: метель активирована! Снегопад усилился.'
                : 'Пасхалка выключена: метель утихла.',
        );
    };
}
