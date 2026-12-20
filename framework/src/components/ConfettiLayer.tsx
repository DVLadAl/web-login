import { useState } from 'react';
import { CONFETTI_PIECES, generateConfetti, prefersReducedMotion } from '../lib/effects';
import type { ConfettiPiece } from '../lib/effects';
import { useUiStore } from '../store/uiStore';

interface ConfettiBurstProps {
    readonly burstId: number;
}

function ConfettiBurst({ burstId }: ConfettiBurstProps) {
    const [pieces, setPieces] = useState<readonly ConfettiPiece[]>(() =>
        prefersReducedMotion() ? [] : generateConfetti(CONFETTI_PIECES, burstId * CONFETTI_PIECES),
    );

    return (
        <>
            {pieces.map((piece) => (
                <span
                    key={piece.id}
                    className="confetti"
                    style={piece.style}
                    onAnimationEnd={() => {
                        setPieces((current) => current.filter((item) => item.id !== piece.id));
                    }}
                />
            ))}
        </>
    );
}

/** Слой конфетти: новый залп создаётся при каждом успешном входе. */
export function ConfettiLayer() {
    const burst = useUiStore((state) => state.confettiBurst);

    return (
        <div className="confetti-layer" id="confetti-layer" aria-hidden="true">
            {burst > 0 ? <ConfettiBurst key={burst} burstId={burst} /> : null}
        </div>
    );
}
