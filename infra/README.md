# infra — WinterGate с инфраструктурой (этап 2)

Та же форма авторизации, что и в `native/`, но переписанная на TypeScript и оснащённая современной инфраструктурой: **npm, Node.js 24 LTS, TypeScript, Vite, ESLint, Prettier, Vitest**. Папка `native/` не изменялась — это зафиксированная версия первого этапа.

Полное описание проекта и ответы на вопросы первого этапа — в [корневом README](../README.md).

## Быстрый старт (Unix / macOS / Linux / Git Bash)

Требуются Node.js `24.24.0` LTS и npm `11.21.3`. Версия Node зафиксирована в `.nvmrc` и в `engines` файла `package.json`.

```bash
cd infra
nvm install      # установит Node 24.24.0 из .nvmrc
nvm use          # переключится на эту версию
npm ci           # установка зависимостей строго по package-lock.json
npm run serve    # дев-сервер: http://localhost:5173/
```

Демо-доступ: `student@edu.hse.ru` / `HSE2026!`.

## Команды

| Команда                 | Назначение                                                     |
| ----------------------- | -------------------------------------------------------------- |
| `npm run serve`         | Дев-сервер Vite с горячей перезагрузкой (порт 5173)            |
| `npm run build`         | Проверка типов `tsc --noEmit` и продакшен-сборка в `dist/`     |
| `npm run preview`       | Локальный просмотр собранного `dist/` (порт 4173)              |
| `npm run typecheck`     | Проверка типов без генерации файлов (`tsc --noEmit`)           |
| `npm run lint`          | Проверка кода ESLint                                           |
| `npm run lint:fix`      | ESLint с автоисправлением                                      |
| `npm run format`        | Проверка и автоисправление форматирования Prettier (`--write`) |
| `npm run format:check`  | Только проверка форматирования (`--check`)                     |
| `npm test`              | Однократный запуск юнит-тестов (Vitest)                        |
| `npm run test:watch`    | Тесты в watch-режиме                                           |
| `npm run test:coverage` | Тесты с отчётом покрытия в `coverage/` (`@vitest/coverage-v8`) |

## Структура

```text
infra/
├── index.html              # Разметка формы (подключает /src/main.ts)
├── src/
│   ├── main.ts             # Точка входа: импорт стилей и инициализация
│   ├── types.ts            # Типы данных приложения
│   ├── validation.ts       # Валидация email и пароля
│   ├── auth.ts             # Демо-пользователь и имитация запроса
│   ├── storage.ts          # localStorage / sessionStorage
│   ├── dom.ts              # Типизированный getById и карта ElementById
│   ├── effects.ts          # Снегопад, конфетти, тост, пасхалка
│   ├── form.ts             # Сценарий формы и обработчики
│   └── styles.css          # Стили, перенесённые из native/
├── tests/                  # 42 теста (Vitest + jsdom)
├── .nvmrc                  # 24.24.0
├── .prettierrc.json        # Конфигурация Prettier
├── .prettierignore
├── .editorconfig
├── .gitattributes
├── eslint.config.js        # Flat-конфиг ESLint
├── tsconfig.json           # Строгая конфигурация TypeScript
├── vite.config.ts          # Конфигурация Vite + Vitest
├── package.json
├── package-lock.json
└── README.md
```

## ❓ Ответы на вопросы этапа 2

### ❓ Почему выбран npm?

npm поставляется вместе с Node.js и не требует отдельной установки. `package-lock.json` фиксирует точное дерево зависимостей, а `npm ci` воспроизводимо его устанавливает. Проект не монорепозиторий, поэтому выгода pnpm/yarn здесь минимальна; версия npm зафиксирована в `engines` и `packageManager`.

### ❓ Как зафиксирована версия Node.js?

В `.nvmrc` указана точная версия `24.24.0` (LTS Krypton), которую читают `nvm install` / `nvm use` и `fnm use`. Дополнительно в `package.json` заданы `"engines": { "node": ">=24.24.0 <25", "npm": ">=11.21.3 <12" }` и `"packageManager": "npm@11.21.3"`.

### ❓ Почему такая конфигурация TypeScript?

За основу взят шаблон Vite `vanilla-ts` (`target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `noEmit`, `isolatedModules`, `verbatimModuleSyntax`) и добавлены строгие флаги: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `erasableSyntaxOnly`, `forceConsistentCasingInFileNames`. Они ловят обращения к возможному `undefined`, неявные `any`, неиспользуемый код и небезопасные обращения к индексным сигнатурам.

Типы описаны в `src/types.ts`: `StorageName`, `UserCredentials`, `SessionPayload`, `StoredSession`, `FormStatusType`, `FieldValidator`, `SessionStorages`. В `src/dom.ts` карта `ElementById` связывает id элементов с конкретными DOM-типами (`HTMLInputElement`, `HTMLFormElement` и т. д.). Команда проверки — `npm run typecheck` (`tsc --noEmit`), она также выполняется перед сборкой.

### ❓ Почему выбран сборщик Vite?

Vite даёт быстрый ESM dev-сервер с HMR, поддержку TypeScript/CSS/HTML из коробки, продакшен-сборку с хешированными именами и минимальную конфигурацию. Он же используется как основа Vitest, поэтому тесты и сборка работают через один пайплайн. Команды: `serve` (дев-сервер) и `build` (сборка в `dist/`), плюс `preview`.

### ❓ Почему такая конфигурация ESLint?

ESLint 10 с flat config (`eslint.config.js`) — актуальный формат без `.eslintrc`. Подключены `@eslint/js` (`recommended`), `typescript-eslint` (`strictTypeChecked` + `stylisticTypeChecked` — строгие type-aware правила), `globals` и `eslint-config-prettier` (отключает конфликтующие с Prettier стилевые правила). Для JS-конфига type-aware проверки отключены через `disableTypeChecked`. Дополнительно включены `consistent-type-imports`, настройка `no-unused-vars` с `_`-префиксом и `restrict-template-expressions` с числами. Команды: `lint` и `lint:fix`.

### ❓ Почему такая конфигурация Prettier?

Prettier — единый форматтер для TS, CSS, HTML, JSON и Markdown. В `.prettierrc.json` выбраны `tabWidth: 4` (как в `native/`), `printWidth: 100`, `singleQuote`, `semi`, `trailingComma: 'all'`, `arrowParens: 'always'` и `endOfLine: 'lf'` для Unix-совместимости; для JSON/Markdown/YAML — 2 пробела. `.prettierignore` исключает `node_modules`, `dist`, `coverage`, `package-lock.json`. Команды: `format` (проверка и автоисправление) и `format:check` (только проверка).

### ❓ Почему выбран Vitest и такая конфигурация тестирования?

Vitest работает на том же Vite-пайплайне, поддерживает TypeScript, ESM и импорт `index.html?raw` без дополнительных транспиляторов, а API совместим с Jest. В `vite.config.ts` заданы `environment: 'jsdom'`, `include: ['tests/**/*.test.ts']`, `restoreMocks: true`; покрытие собирается через `@vitest/coverage-v8` (`text` и `html` в `coverage/`, учитываются `src/**/*.ts` кроме `main.ts` и `types.ts`). В jsdom нет `matchMedia`, поэтому в `tests/helpers.ts` используется заглушка, а задержка входа проверяется через `vi.useFakeTimers()`.

Тесты (42 теста, 5 файлов, около 95% строк):

- `tests/validation.test.ts` — правила email и пароля, граничные длины, кириллица;
- `tests/auth.test.ts` — нормализация email, демо-пара, задержка `simulateLogin`;
- `tests/storage.test.ts` — `localStorage`/`sessionStorage`, приоритет чтения, повреждённые данные, очистка, ошибка записи;
- `tests/form.test.ts` — DOM-сценарии формы: валидация, загрузка, неверные данные, успешный вход, восстановление сессии, выход, пароль, соцкнопки;
- `tests/effects.test.ts` — снежинки, `prefers-reduced-motion`, конфетти, тост, пасхалка.
