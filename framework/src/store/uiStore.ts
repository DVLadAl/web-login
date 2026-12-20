import { create } from 'zustand';

export const TOAST_DURATION_MS = 3200;

export interface UiStateData {
    readonly isBlizzard: boolean;
    readonly confettiBurst: number;
    readonly toastMessage: string;
    readonly isToastVisible: boolean;
}

export interface UiActions {
    readonly toggleBlizzard: () => boolean;
    readonly triggerConfetti: () => void;
    readonly showToast: (message: string, duration?: number) => void;
    readonly hideToast: () => void;
}

type UiState = UiStateData & UiActions;

export const uiStoreInitialState: UiStateData = {
    isBlizzard: false,
    confettiBurst: 0,
    toastMessage: '',
    isToastVisible: false,
};

let toastTimerId: number | undefined;

/** UI-состояние: тост, конфетти и пасхалка «метель». */
export const useUiStore = create<UiState>()((set, get) => ({
    ...uiStoreInitialState,
    toggleBlizzard: () => {
        const nextValue = !get().isBlizzard;
        set({ isBlizzard: nextValue });
        return nextValue;
    },
    triggerConfetti: () => {
        set((state) => ({ confettiBurst: state.confettiBurst + 1 }));
    },
    showToast: (message, duration = TOAST_DURATION_MS) => {
        if (toastTimerId !== undefined) {
            window.clearTimeout(toastTimerId);
        }

        set({ toastMessage: message, isToastVisible: true });
        toastTimerId = window.setTimeout(() => {
            set({ isToastVisible: false });
            toastTimerId = undefined;
        }, duration);
    },
    hideToast: () => {
        if (toastTimerId !== undefined) {
            window.clearTimeout(toastTimerId);
            toastTimerId = undefined;
        }

        set({ isToastVisible: false });
    },
}));

/** Сбрасывает UI-состояние (используется в тестах). */
export function resetUiStore(): void {
    if (toastTimerId !== undefined) {
        window.clearTimeout(toastTimerId);
        toastTimerId = undefined;
    }

    useUiStore.setState(uiStoreInitialState);
}
