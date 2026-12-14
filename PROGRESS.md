# PROGRESS — «Фингер принт JS»

Отметки ведутся по задачам из `PLAN.md`. После каждой задачи фиксируется: что сделано, чем проверено и что дальше.

## Статусы

- `[ ]` — не начато
- `[~]` — в работе
- `[x]` — готово и проверено

## Общий прогресс

| Задача | Статус | Кратко |
|---|---|---|
| P0. Реструктуризация | [x] | Angular → `Angular/`, `backend/` создан, `ng build` проходит |
| P1. Модели и контракт | [x] | Интерфейсы, модели, DTO и 5 mock-записей |
| P2. Backend: DatabaseService | [x] | Автосоздание, mock, очередь записи, 3 теста |
| P3. Backend: UsersService/controller | [x] | CRUD, upsert визитов, валидация visitorId |
| P4. Backend: bootstrap/CORS | [x] | `main.ts`, CORS, health-check, сборка `dist/main.js` |
| P5. Backend-тесты | [x] | 12 тестов: database, service, controller |
| P6. Angular: фундамент | [x] | Шапка, навигация, стили, `provideHttpClient`, логотип |
| P7. Angular: общие сервисы | [x] | Fingerprint, DatePipe, HTTP/User, AuthGuard |
| P8. Angular: UI-обёртки | [x] | Button, input, textarea, radio-group, select |
| P9. Angular: блоки | [x] | Summary, Signals, Users; сборка проходит |
| P10. Angular: страницы и маршруты | [x] | Scan, Admin, Error, lazy-маршруты, guard |
| P11. Адаптивность | [x] | Брейкпоинты, карточки вместо таблицы, 44 px |
| P12. Frontend-тесты | [x] | 9 тестов: hash, payload, ОС, браузер, дата |
| P13. Интеграционная проверка | [x] | API, CORS, dev-запуск, headless-проверка страниц |
| P14. Документация | [x] | README корня, Angular, backend; AGENTS |
| A1. Авторизация: модели и хранение | [x] | `accounts` в `db.json`, миграция старого файла, demo-аккаунт |
| A2. Backend: AuthModule | [x] | `/auth/register`, `/auth/login`, валидация, 409/401 |
| A3. Angular: login/register | [x] | Страницы, сессия в `sessionStorage`, guard, logout |
| A4. Проверка и документация | [x] | Тесты, сборка, README/PROGRESS обновлены |

## Журнал

### P0. Реструктуризация — готово

- [x] Создать `Angular/` и перенести скелет.
- [x] Создать `backend/` с конфигами.
- [x] Создать корневой `package.json` с `concurrently`.
- [x] Проверить `ng build` из `Angular/` — сборка прошла.
- [x] Установить зависимости Angular, backend и корня.

Дальше: P1 — модели и контракт.

### P1. Модели и контракт — готово

- [x] Angular-интерфейсы.
- [x] Backend-модели, DTO и mock.
- [x] Поля сверены; `ng build` и `tsc --noEmit` проходят.

Дальше: P2 — DatabaseService.

### P2. Backend: DatabaseService — готово

- [x] Автосоздание и mock-наполнение.
- [x] Чтение/запись, очередь и временный файл.
- [x] Тесты: создание+mock, сохранение/чтение, защита повреждённого JSON.
- [x] Тестовый скрипт переведён на `node --experimental-vm-modules` из-за ESM-пакетов Nest 12.
- [x] `npm test -- database.service.spec.ts` — 3 теста прошли.

Дальше: P3 — UsersService, controller, module.

### P3. Backend: UsersService, controller, module — готово

- [x] `users.service.ts`: получение списка, поиск по `id`/`visitorId`, upsert скана, удаление.
- [x] Повторный скан увеличивает `visits`, обновляет `lastSeenAt` и заменяет `signals`.
- [x] Валидация `visitorId` (64 hex) и обязательного `signals`.
- [x] `users.controller.ts`: тонкий контроллер без бизнес-логики.
- [x] `users.module.ts`: `UsersService` + `DatabaseService`.
- [x] `tsc --noEmit` и `nest build` проходят.

Дальше: P4 — bootstrap, CORS, health-check.

### P4. Backend: bootstrap, CORS, health-check — готово

- [x] `app.module.ts`, `app.controller.ts`, `app.service.ts`.
- [x] `GET /` возвращает `{ status: 'ok' }`.
- [x] CORS для `http://localhost:4200`.
- [x] `tsconfig` получил `rootDir: ./src` и `include`, поэтому сборка пишет `dist/main.js`.
- [x] Проверены `GET /`, `GET /users`, `POST /users/scan` (создание и повтор), `GET /users/:id`, `DELETE /users/:id`.

Дальше: P5 — тесты backend.

### P5. Backend-тесты — готово

- [x] `database.service.spec.ts`: создание, mock, сохранение, повреждённый JSON.
- [x] `users.service.spec.ts`: создание, повторный визит, валидация, поиск, удаление.
- [x] `users.controller.spec.ts`: API через supertest (200/400/404).
- [x] `npm test` — 3 suite, 12 тестов, все прошли.

Дальше: P6 — фундамент Angular.

### P6. Angular: фундамент — готово

- [x] `app.ts`: `RouterOutlet`, `RouterLink`, `RouterLinkActive`, без логики.
- [x] `app.html` / `app.css`: шапка с логотипом, ссылки «Скан» и «Админка», адаптивное поведение.
- [x] `app.config.ts`: добавлен `provideHttpClient()`.
- [x] `styles.css`: палитра, базовые стили, карточки, моноширинный хеш.
- [x] `index.html`: `lang="ru"`, заголовок «Фингер принт JS».
- [x] Логотип `public/img/logo.png`.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P7 — общие сервисы Angular.

### P7. Angular: общие сервисы — готово

- [x] `fingerprint.service.ts`: сбор сигналов, канонический payload, SHA-256, Canvas/WebGL, определение ОС и браузера.
- [x] `date-pipe.ts`: формат `dd.MM.yyyy HH:mm`, селектор `date`.
- [x] `http.service.ts`: все HTTP-запросы через общий сервис и `environment.apiUrl`.
- [x] `user.service.ts`: тонкая обёртка над HTTP.
- [x] `auth.guard.ts`: проверка флага/`?auth=1`, редирект без цикла.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P8 — UI-обёртки.

### P8. Angular: UI-обёртки — готово

- [x] `button`, `main-input`, `main-textarea`, `radio-group`, `select` — по 3 файла.
- [x] Общие стили контролов: рамка, фокус, disabled, минимальная высота 44 px.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P9 — блоки.

### P9. Angular: блоки — готово

- [x] `block-summary`: visitorId, дата, статус, копирование.
- [x] `block-signals`: группы сигналов, «недоступно», адаптивная сетка.
- [x] `block-users`: загрузка, поиск, фильтр, сортировка, детали, копирование, удаление, состояния.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P10 — страницы и маршруты.

### P10. Angular: страницы и маршруты — готово

- [x] `scan`: скан при открытии без сохранения, кнопка сохранения, повторный визит.
- [x] `admin`: пароль, `sessionStorage`, guard, список после входа, выход.
- [x] `error`: 404 и кнопка «На главную».
- [x] `app.routes.ts`: lazy `scan/admin`, guard на `/admin`, `**` → `Error`.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P11 — адаптивность.

### P11. Адаптивность — готово

- [x] Сетка скана и сигналов складывается в одну колонку.
- [x] Таблица админки превращается в карточки на узких экранах.
- [x] Поля, кнопки и фильтры растягиваются; область нажатия не меньше 44 px.
- [x] Длинный `visitorId`/User-Agent переносится.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P12 — frontend-тесты.

### P12. Frontend-тесты — готово

- [x] `fingerprint.service.spec.ts`: payload, стабильный SHA-256, изменение хеша, определение ОС/браузера.
- [x] `date-pipe.spec.ts`: формат, пустые и невалидные значения.
- [x] `npm test -- --watch=false` в `Angular/` — 2 файла, 9 тестов, все прошли.

Дальше: P13 — интеграционная проверка.

### P13. Интеграционная проверка — готово

- [x] `npm run dev` из корня поднимает Angular и backend.
- [x] API: `GET /`, `GET /users`, `POST /users/scan`, повторный визит, `DELETE /users/:id`, CORS.
- [x] Headless Edge: `/scan` показывает сигналы и `visitorId`, `/admin` показывает форму пароля.
- [x] `npm run build` из корня проходит.
- [x] `npm test` из корня: 9 frontend + 12 backend, все прошли.
- [x] `npm --prefix backend run lint` и оба `format:check` проходят.
- [x] `backend/data/db.json` сохраняет данные между запусками, mock не теряется.

Дальше: P14 — документация.

### P14. Документация — готово

- [x] Корневой `README.md`: запуск, команды, страницы, API, данные, тесты, ограничения, ручной чек-лист.
- [x] `Angular/README.md`: структура, правила кода, окружение, тесты.
- [x] `backend/README.md`: API, схема данных, CORS, тесты, правила.
- [x] `backend/AGENTS.md`: короткие правила backend.
- [x] README не содержит внешних ссылок на CDN и обещает только реализованное поведение.

Дальше: проект готов; поддержка — по `SPEC.md` и `PROGRESS.md`.

### A1. Авторизация: модели и хранение — готово

- [x] В `backend/src/shared/database/models.ts` добавлен `AccountRecord` и поле `accounts` в `DatabaseModel`.
- [x] В `backend/src/users/dto/mock.ts` добавлен demo-аккаунт (`demo@example.com` / `demo123`).
- [x] `DatabaseService` автоматически дополняет старый `db.json` без `accounts` (данные `users` сохраняются).
- [x] Пароли хранятся открытым текстом — осознанное ограничение локального демо.
- [x] Обновлён `database.service.spec.ts`: проверка `accounts` и миграции старого файла.

Дальше: A2 — backend AuthModule.

### A2. Backend: AuthModule — готово

- [x] Добавлен `AuthModule` (`controller/service/module/dto`).
- [x] `POST /auth/register`: проверка полей, email без учёта регистра, пароль >= 6, совпадение паролей, 409 при дубликате, автовход после регистрации.
- [x] `POST /auth/login`: проверка email/пароля, 401 при неверных данных.
- [x] API не возвращает пароль.
- [x] `AuthModule` подключён в `AppModule`.
- [x] Добавлен `auth.controller.spec.ts`: регистрация, дубликат, вход, неверный пароль, миграция старого `db.json`.
- [x] `npm test` в `backend/` — 4 suite, 17 тестов, все прошли.

Дальше: A3 — страницы login/register в Angular.

### A3. Angular: login/register — готово

- [x] Добавлены страницы `login` и `register` (по 3 файла, центрированная карточка, ссылки между формами).
- [x] Добавлен `AuthService`: запросы login/register, `sessionStorage.authUser`, `logout`, проверка авторизации.
- [x] `AuthGuard` переведён на проверку сессии и редирект на `/auth/login`.
- [x] `/admin` показывает «Вы вошли как ...» и кнопку «Выйти».
- [x] Если пользователь уже вошёл, `/auth/login` и `/auth/register` ведут в `/admin`.
- [x] Добавлен маршрут `/error`; `**` оставлен на тот же компонент 404.
- [x] Старый `adminPassword` убран из environment.
- [x] `npm run build` в `Angular/` проходит.

Дальше: A4 — финальная проверка и документация.

### A4. Проверка и документация — готово

- [x] `npm run build` из корня проходит (Angular + backend).
- [x] `npm test` из корня проходит: 9 frontend + 17 backend.
- [x] README обновлён под auth-сценарий, demo-аккаунт и маршруты `/auth/login`, `/auth/register`, `/error`.
- [x] PROGRESS обновлён.

Дальше: ручная проверка в браузере (регистрация, вход, выход, guard, /error, 360/768/1280 px).
