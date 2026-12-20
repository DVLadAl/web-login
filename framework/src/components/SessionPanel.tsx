import { formatDateTime, getStorageLabel } from '../lib/format';
import { useAuthStore } from '../store/authStore';
import { Button } from './Button';

/** Панель активной сессии с данными о сохранённом входе. */
export function SessionPanel() {
    const session = useAuthStore((state) => state.session);
    const logout = useAuthStore((state) => state.logout);

    return (
        <section
            className="session"
            id="session-panel"
            aria-labelledby="session-title"
            hidden={!session}
        >
            <div className="session__head">
                <h2 className="session__title" id="session-title">
                    Активная сессия
                </h2>
                <span className="session__badge" aria-hidden="true">
                    online
                </span>
            </div>
            <dl className="session__list">
                <div className="session__row">
                    <dt>Почта</dt>
                    <dd id="session-email">{session?.email ?? ''}</dd>
                </div>
                <div className="session__row">
                    <dt>Данные сохранены в</dt>
                    <dd id="session-storage">
                        {session ? getStorageLabel(session.storageName) : ''}
                    </dd>
                </div>
                <div className="session__row">
                    <dt>Время входа</dt>
                    <dd id="session-time">{session ? formatDateTime(session.savedAt) : ''}</dd>
                </div>
            </dl>
            <p className="session__note">
                Пароль сохранён в паре с почтой и восстановлен в поле ввода.
            </p>
            <Button variant="ghost" id="logout-btn" onClick={logout}>
                Выйти
            </Button>
        </section>
    );
}
