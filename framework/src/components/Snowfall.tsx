import { useState } from 'react';
import {
    EXTRA_SNOWFLAKES,
    generateSnowflakes,
    prefersReducedMotion,
    REGULAR_SNOWFLAKES,
} from '../lib/effects';
import type { Snowflake } from '../lib/effects';

/** Декоративный фон: сияние и два слоя снежинок. */
export function Snowfall() {
    const [regular] = useState<readonly Snowflake[]>(() =>
        prefersReducedMotion() ? [] : generateSnowflakes(REGULAR_SNOWFLAKES, false),
    );
    const [extra] = useState<readonly Snowflake[]>(() =>
        prefersReducedMotion()
            ? []
            : generateSnowflakes(EXTRA_SNOWFLAKES, true, REGULAR_SNOWFLAKES),
    );

    return (
        <div className="backdrop" aria-hidden="true">
            <div className="backdrop__glow backdrop__glow--one" />
            <div className="backdrop__glow backdrop__glow--two" />
            <div className="snowfall" id="snowfall">
                {regular.map((flake) => (
                    <span
                        key={flake.id}
                        className="snowflake"
                        style={flake.style}
                        aria-hidden="true"
                    >
                        {flake.char}
                    </span>
                ))}
            </div>
            <div className="snowfall snowfall--extra" id="snowfall-extra">
                {extra.map((flake) => (
                    <span
                        key={flake.id}
                        className="snowflake"
                        style={flake.style}
                        aria-hidden="true"
                    >
                        {flake.char}
                    </span>
                ))}
            </div>
        </div>
    );
}
