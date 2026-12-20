import { Button } from './Button';

const PROVIDERS = [
    { id: 'Google', label: 'Google', icon: 'G', iconClass: 'social__icon--google' },
    { id: 'Yandex', label: 'Яндекс', icon: 'Я', iconClass: 'social__icon--yandex' },
] as const;

export interface SocialButtonsProps {
    readonly onSelect: (provider: string) => void;
}

/** Кнопки входа через внешние сервисы (в демо-режиме показывают уведомление). */
export function SocialButtons({ onSelect }: SocialButtonsProps) {
    return (
        <section className="social" aria-labelledby="social-title">
            <h2 className="social__title" id="social-title">
                Войти с помощью
            </h2>
            <div className="social__list" role="group" aria-label="Вход через социальные сети">
                {PROVIDERS.map((provider) => (
                    <Button
                        key={provider.id}
                        variant="social"
                        data-provider={provider.id}
                        onClick={() => {
                            onSelect(provider.id);
                        }}
                    >
                        <span className={`social__icon ${provider.iconClass}`} aria-hidden="true">
                            {provider.icon}
                        </span>
                        <span>{provider.label}</span>
                    </Button>
                ))}
            </div>
        </section>
    );
}
