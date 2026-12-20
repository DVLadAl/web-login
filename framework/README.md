# framework — WinterGate на React (этап 3)

Та же форма авторизации, что и в `native/` и `infra/`, но переписанная на **React 19** с сохранением внешнего вида и поведения. Управление состоянием — **Zustand**, интерфейс разбит на переиспользуемые компоненты, тесты — **Vitest + React Testing Library**.

Папки `native/` и `infra/` не изменялись — это зафиксированные версии предыдущих этапов.

Полное описание проекта и ответы на вопросы всех этапов — в [корневом README](../README.md).

## Быстрый старт (Unix / macOS / Linux / Git Bash)

Требуются Node.js `24.24.0` LTS и npm `11.21.3`. Версия Node зафиксирована в `.nvmrc` и в `engines` файла `package.json`.

```bash
cd framework
nvm install      # установит Node 24.24.0 из .nvmrc
nvm use          # переключится на эту версию
npm ci           # установка зависимостей строго по package-lock.json
npm run serve    # дев-сервер Vite: http://localhost:5173/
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
| `npm test`              | Однократный запуск тестов (Vitest)                             |
| `npm run test:watch`    | Тесты в watch-режиме                                           |
| `npm run test:coverage` | Тесты с отчётом покрытия в `coverage/` (`@vitest/coverage-v8`) |

## Структура

```text
framework/
├── index.html                  # Точка входа с <div id="root"> и /src/main.tsx
├── src/
│   ├── main.tsx                # createRoot + StrictMode
│   ├── App.tsx                 # Композиция страницы, восстановление сессии, класс body.blizzard
│   ├── types.ts                # Общие типы данных
│   ├── styles.css              # Стили, перенесённые из infra/ (визуально без изменений)
│   ├── components/
│   │   ├── AuthCard.tsx        # Карточка: заголовок, соцсети, форма, сессия, справка
│   │   ├── Button.tsx          # Переиспользуемая кнопка (primary/social/ghost, loading)
│   │   ├── Checkbox.tsx        # Чекбокс с подписью
│   │   ├── ConfettiLayer.tsx   # Залпы конфетти при успешном входе
│   │   ├── Field.tsx           # Обёртка поля: label, hint, error
│   │   ├── HelpSection.tsx     # Блок «Нужна помощь?»
│   │   ├── LoginForm.tsx       # Форма, фокус, тряска, переключатель пароля
│   │   ├── SessionPanel.tsx    # Панель активной сессии
│   │   ├── SiteFooter.tsx      # Подвал
│   │   ├── SiteHeader.tsx      # Шапка с логотипом-пасхалкой
│   │   ├── Snowfall.tsx        # Два слоя снежинок
│   │   ├── SocialButtons.tsx   # Google и Яндекс
│   │   ├── TextField.tsx       # Переиспользуемое текстовое поле
│   │   └── Toast.tsx           # Всплывающее уведомление
│   ├── hooks/
│   │   └── useEasterEgg.ts     # Пять кликов по логотипу → «метель»
│   ├── lib/
│   │   ├── auth.ts             # Демо-пользователь и имитация запроса входа
│   │   ├── effects.ts          # Генерация снежинок и конфетти, prefers-reduced-motion
│   │   ├── format.ts           # Форматирование даты и подпись хранилища
│   │   ├── storage.ts          # localStorage / sessionStorage
│   │   └── validation.ts       # Правила email и пароля
│   ├── store/
│   │   ├── authStore.ts        # Zustand: поля формы, ошибки, статус, сессия, submit/logout
│   │   └── uiStore.ts          # Zustand: тост, конфетти, пасхалка
│   └── test/
│       └── setup.ts            # jest-dom, cleanup, заглушка matchMedia
├── tests/
│   ├── App.test.tsx            # Интеграционные сценарии всего интерфейса
│   ├── authStore.test.ts       # Юнит-тесты Zustand-стора
│   ├── Button.test.tsx         # Тесты переиспользуемой кнопки
│   ├── TextField.test.tsx      # Тесты переиспользуемого поля
│   ├── effects.test.tsx        # Snowfall, ConfettiLayer, Toast, uiStore
│   ├── validation.test.ts      # Правила email и пароля
│   ├── auth.test.ts            # Демо-пара и задержка simulateLogin
│   ├── storage.test.ts         # Работа с Web Storage
│   └── helpers.tsx             # Сброс состояния, рендер App, заглушка matchMedia
├── .nvmrc                      # 24.24.0
├── .prettierrc.json
├── .prettierignore
├── .editorconfig
├── .gitattributes
├── .gitignore
├── eslint.config.js            # Flat-конфиг ESLint + React Hooks + Refresh + Prettier
├── tsconfig.json               # Строгий TypeScript с JSX react-jsx
├── vite.config.ts              # Vite + @vitejs/plugin-react + Vitest (jsdom)
├── package.json
├── package-lock.json
└── README.md
```

## ❓ Ответы на вопросы этапа 3

### ❓ Почему выбран React и как подключена инфраструктура?

Использован **React 19** (`react` и `react-dom` 19.3.1) — актуальная стабильная версия с `createRoot`, `StrictMode` и поддержкой `ref` как обычного пропа. Инфраструктура повторяет этап 2: **TypeScript 6** со строгим `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `jsx: react-jsx`), **Vite 8** с `@vitejs/plugin-react`, **ESLint 10** (flat config, `typescript-eslint` strict/stylistic, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`), **Prettier**, **Vitest 5** и **jsdom**.

Готовый шаблон `framework/my-app` не оставлен: конфигурация собрана вручную, чтобы полностью контролировать зависимости, правила линтера и структуру, а также сохранить единообразие с `infra/` (те же скрипты `serve`/`build`/`lint`/`format`/`test`). Единственный «готовый» плагин — официальный `@vitejs/plugin-react` (быстрая JSX-трансформация и Fast Refresh).

### ❓ Почему выбран стейт-менеджер Zustand?

- **Zustand 5** — минималистичный стор без провайдеров и бойлерплейта: состояние и действия лежат в одном месте, компоненты читают нужные куски через селекторы.
- В проекте два стора: `authStore` (поля формы, ошибки, статус, загрузка, сессия, фокус/тряска, `submit`, `logout`, `restoreSession`) и `uiStore` (тост, счётчик залпов конфетти, режим «метель»).
- Стор легко тестировать напрямую (`tests/authStore.test.ts`), не оборачивая компоненты в провайдеры.
- Redux Toolkit для одного экрана избыточен; `Context + useReducer` тоже возможен, но даёт больше кода и ререндеров подписчиков, тогда как Zustand даёт точечные селекторы и меньше связности.

### ❓ Как интерфейс разбит на компоненты?

`App` собирает `Snowfall`, `SiteHeader`, `AuthCard`, `SiteFooter`, `ConfettiLayer` и `Toast`. Внутри `AuthCard` — `SocialButtons`, `LoginForm`, `SessionPanel`, `HelpSection`. `LoginForm` использует переиспользуемые `TextField` (на базе `Field`), `Checkbox` и `Button`; `Button` переиспользуется также в `SocialButtons` и `SessionPanel`. Пасхалка вынесена в хук `useEasterEgg`, работа с хранилищем и валидацией — в `src/lib/`, состояние — в `src/store/`.

Свои компоненты выбраны вместо Ant Design/MUI, чтобы сохранить визуальную идентичность с `native/` и `infra/`: стили `styles.css` перенесены без изменений, а разметка и доступность (aria-атрибуты, роли, подписи) сохранены.

### ❓ Почему выбрана React Testing Library?

- **React Testing Library 16** + **@testing-library/user-event** + **@testing-library/jest-dom** тестируют компоненты так, как с ними работает пользователь: через доступные роли, подписи и события, а не через внутреннее состояние. Это одновременно проверяет доступность интерфейса.
- RTL совместима с React 19 и работает в уже знакомом по этапу 2 **Vitest + jsdom** без второго сборщика тестов.
- В тестах сбрасываются Zustand-сторы и хранилища (`tests/helpers.tsx`), а задержка `simulateLogin` и таймеры тоста/пасхалки проверяются через `vi.useFakeTimers()`.

Тестами покрыты (62 теста, 8 файлов, около 98% строк):

- `App.test.tsx` — рендер, пустая отправка и фокус, blur-валидация, короткий пароль, загрузка и неверные данные, успешный вход с конфетти/тостом/`localStorage`, вход с `sessionStorage`, восстановление сессии, переключатель пароля, выход, соцсети, пасхалка;
- `authStore.test.ts` — начальное состояние, валидация, `submit` (успех/ошибка/устаревший ответ после выхода), `logout`, `restoreSession`, `handleSocialClick`;
- `Button.test.tsx` и `TextField.test.tsx` — переиспользуемые компоненты, варианты, состояния загрузки/ошибок и aria-атрибуты;
- `effects.test.tsx` — снежинки, `prefers-reduced-motion`, конфетти и `animationend`, тост, `uiStore`;
- `validation.test.ts`, `auth.test.ts`, `storage.test.ts` — логика валидации, демо-аккаунта и Web Storage.

### ❓ Какие дополнительные задания реализованы?

По договорённости выполнена обязательная часть; роутинг, дополнительные страницы и новые анимации не добавлялись. При этом сохранены прежние эффекты (снегопад, конфетти, тост, пасхалка) и имитация запроса входа `simulateLogin` с задержкой 900 мс.

## Ручная проверка

1. `npm ci`, затем `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` — все проверки проходят, 62 теста.
2. `npm run serve` → <http://localhost:5173/> — интерфейс совпадает с `native/` и `infra/`.
3. Проверьте сценарии: пустая отправка, неверные данные, вход `student@edu.hse.ru` / `HSE2026!` с конфетти и сохранением в `localStorage`, перезагрузка с восстановлением сессии, выход, 5 кликов по логотипу (метель).
4. `npm run build` и `npm run preview` — сборка открывается на <http://localhost:4173/>.
5. `npm run test:coverage` — отчёт покрытия в `coverage/` (около 98% строк).
