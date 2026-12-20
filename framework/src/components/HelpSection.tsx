/** Сворачиваемый блок справки с демо-доступом. */
export function HelpSection() {
    return (
        <details className="help" id="help">
            <summary className="help__summary">Нужна помощь?</summary>
            <div className="help__body">
                <p>Это учебный проект, поэтому вход работает только с демо-аккаунтом:</p>
                <ul className="help__list">
                    <li>
                        почта: <code className="code">student@edu.hse.ru</code>
                    </li>
                    <li>
                        пароль: <code className="code">HSE2026!</code>
                    </li>
                </ul>
                <p>
                    Если включить «Сохранять сессию», пара почта–пароль останется в{' '}
                    <code className="code">localStorage</code> и после перезапуска браузера. Без
                    галочки данные живут только до закрытия вкладки (
                    <code className="code">sessionStorage</code>).
                </p>
            </div>
        </details>
    );
}
