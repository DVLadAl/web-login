import indexHtml from '../index.html?raw';

/** Подменяет matchMedia в jsdom, где он не реализован по умолчанию. */
export function mockMatchMedia(matches = false): void {
    Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: (query: string) => ({
            matches,
            media: query,
        }),
    });
}

/** Загружает разметку страницы из index.html в текущий jsdom-документ. */
export function loadIndexHtml(): void {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(indexHtml, 'text/html');

    document.head.innerHTML = parsed.head.innerHTML;
    document.body.innerHTML = parsed.body.innerHTML;
    document.title = parsed.title;
}
