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

- [x] `users.service.spec.ts`: создание, повторный визит, неверный `visitorId`, поиск, удаление.
- [x] `users.controller.spec.ts`: supertest для списка, создания/повтора, поиска/удаления, 400.
- [x] `database.service.spec.ts`: автосоздание, сохранение, защита повреждённого JSON.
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

- [x] `fingerprint.service.ts`: сбор всех сигналов, Canvas/WebGL, `buildHashPayload`, SHA-256 `visitorId`, определение ОС и браузера.
- [x] Мягкая деградация: недоступные сигналы возвращаются как `null`/`false`/`[]`, ошибки перехватываются.
- [x] `date-pipe.ts`: класс `DatePipe`, селектор `date`, формат `dd.MM.yyyy HH:mm`.
- [x] `http.service.ts`: все запросы к API через `environment.apiUrl`.
- [x] `user.service.ts`: тонкая обёртка над `HTTPService`.
- [x] `auth.guard.ts`: проверка `sessionStorage` и `?auth=1`, редирект без цикла.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P8 — UI-обёртки.

### P8. Angular: UI-обёртки — готово

- [x] `button`: `main-button`, `title`, `type_button`, `type_css`, `disabled`, `action`.
- [x] `main-input`: типизированный `FormControl<string>`, `title`, `type_input`, `placeholder`, `alert`.
- [x] `main-textarea`: типизированный `FormControl<string>`, `title`, `placeholder`, `alert`.
- [x] `radio-group`: `control`, `name`, `title`, `options`.
- [x] `select`: `app-select`, `control`, `title`, `options`, `alert`.
- [x] Стили в палитре референса, область нажатия ≥ 44 px.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P9 — блоки `block-summary`, `block-signals`, `block-users`.

### P9. Angular: блоки — готово

- [x] `block-summary`: visitorId, время скана, статус, копирование, сообщение.
- [x] `block-signals`: шесть групп сигналов, «недоступно», адаптивная сетка.
- [x] `block-users`: загрузка через `UserService`, поиск, фильтр по ОС, сортировка, детали, копирование, удаление.
- [x] Состояния загрузки, пустоты и ошибки; повторная загрузка.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P10 — страницы `scan`, `admin`, `error` и маршруты.

### P10. Angular: страницы и маршруты — готово

- [x] `page/error`: 404, сообщение, кнопка «На главную».
- [x] `page/scan`: первичный скан без сохранения, кнопка «Сканировать и сохранить», статусы.
- [x] `page/admin`: форма пароля, `sessionStorage`, выход, `block-users` после входа.
- [x] `app.routes.ts`: `''` → `scan`, `scan`, `admin` с `AuthGuard`, `**` → `error`.
- [x] Lazy-загрузка страниц.
- [x] `npm run build` в `Angular/` проходит.

Дальше: P11 — адаптивность и полировка.

### P11. Адаптивность — готово

- [x] Шапка складывается на узких экранах.
- [x] Скан: две колонки на десктопе, одна ниже 980 px.
- [x] Админка: таблица превращается в карточки ниже 1200 px, один столбец ниже 768 px.
- [x] Фильтры складываются в один столбец.
- [x] Длинные `visitorId` и `User-Agent` переносятся.
- [x] Кнопки и поля не меньше 44 px.
- [x] `npm run build` проходит.

Дальше: P12 — frontend-тесты.

### P12. Frontend-тесты — готово

- [x] `fingerprint.service.spec.ts`: канонический payload, сортировка ключей, исключение пустых значений.
- [x] `fingerprint.service.spec.ts`: 64 hex, стабильность хеша, изменение при другом сигнале.
- [x] `fingerprint.service.spec.ts`: определение ОС и браузера.
- [x] `date-pipe.spec.ts`: формат `dd.MM.yyyy HH:mm`, пустые и невалидные значения.
- [x] `npm test -- --watch=false` — 2 файла, 9 тестов, все прошли.

Дальше: P13 — интеграционная проверка.

### P13. Интеграционная проверка — готово

- [x] `npm run dev` из корня: Angular `200`, backend `{ status: 'ok' }`.
- [x] `GET /users` возвращает 5 mock-записей.
- [x] `POST /users/scan`: создание (`created: true`, `visits: 1`).
- [x] Повторный `POST`: `created: false`, `visits: 2`.
- [x] `GET /users/:visitorId` находит запись.
- [x] `DELETE /users/:id`: удаление, список возвращается к 5.
- [x] CORS: `Access-Control-Allow-Origin: http://localhost:4200`.
- [x] Headless Edge: `/scan` рендерит заголовок, `visitorId`, сигналы; `/admin` рендерит форму пароля.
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

