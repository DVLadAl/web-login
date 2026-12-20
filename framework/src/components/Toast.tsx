import { useUiStore } from '../store/uiStore';

/** Всплывающее уведомление внизу экрана. */
export function Toast() {
    const message = useUiStore((state) => state.toastMessage);
    const isVisible = useUiStore((state) => state.isToastVisible);

    return (
        <div
            className={`toast${isVisible ? ' is-visible' : ''}`}
            id="toast"
            role="status"
            aria-live="polite"
        >
            {message}
        </div>
    );
}
