# Angular — «Фингер принт JS»

Клиентская часть приложения на Angular 22. Работает вместе с backend на `http://localhost:3000`.

## Запуск

Из папки `Angular/`:

```bash
npm install
npm start
```

Интерфейс: http://localhost:4200.

Для полноценной работы сначала запустите backend из корня:

```bash
npm run dev:backend
```

## Команды

| Команда                     | Что делает              |
| --------------------------- | ----------------------- |
| `npm start`                 | dev-сервер Angular      |
| `npm run build`             | production-сборка       |
| `npm test -- --watch=false` | unit-тесты Vitest       |
| `npm run format`            | Prettier                |
| `npm run format:check`      | проверка форматирования |

## Страницы

- `src/app/page/scan` — сбор отпечатка и сохранение.
- `src/app/page/admin` — пароль и список отпечатков.
- `src/app/page/error` — 404.

Маршруты: `''` → `scan`, `scan`, `admin` с `AuthGuard`, `**` → `error`.

## Структура

```text
src/app/
├── app.ts / app.html / app.css
├── app.routes.ts
├── app.config.ts
├── components/
│   ├── block-summary/
│   ├── block-signals/
│   └── block-users/
├── page/
│   ├── scan/
│   ├── admin/
│   └── error/
└── shared/
    ├── date-pipe.ts
    ├── components/
    │   ├── button/
    │   ├── main-input/
    │   ├── main-textarea/
    │   ├── radio-group/
    │   └── select/
    ├── interfaces/interfaces.ts
    └── services/
        ├── auth.guard.ts
        ├── fingerprint.service.ts
        ├── http.service.ts
        └── user.service.ts
```

Правила:

- Каждый компонент/страница — отдельная папка ровно с тремя файлами: `.ts`, `.html`, `.css`.
- Inline-шаблоны и стили не используются.
- Все HTTP-запросы идут через `shared/services/http.service.ts`.
- Сервисы — `@Service()` + `inject()`.
- Состояние — `signal()`; формы — `FormControl<string>`.
- Шаблоны — `@if` / `@for`.
- Без `any`, `console.log` и неиспользуемых импортов.

## Окружение

`src/environments/environment.ts` — production, `environment.development.ts` — development. В `angular.json` настроен `fileReplacements` для development-сборки.

Пароль админки по умолчанию — `admin`. Это локальная защита, а не настоящая авторизация.

## Тесты

```bash
npm test -- --watch=false
```

Покрыты:

- канонический payload и стабильность SHA-256;
- исключение недоступных сигналов;
- определение ОС и браузера;
- формат даты `dd.MM.yyyy HH:mm`.

Canvas/WebGL в тестах не отрисовываются; проверяются чистые методы.
