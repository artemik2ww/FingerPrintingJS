# PLAN — порядок реализации

План опирается на `SPEC.md`. Каждая задача даёт проверяемый результат. Задачи с пометкой **[P]** можно делать параллельно: они не зависят друг от друга.

## 1. Правила

- Сначала каркас и контракт данных, потом backend, потом Angular.
- Внутри Angular: сначала общий слой и UI-обёртки, затем блоки, затем страницы.
- Каждая задача завершается проверкой; не переходим дальше, пока проверка не прошла.
- Тесты пишем рядом с логикой, но не внутри папок компонентов (правило трёх файлов).
- Команды выполняются из корня проекта, если не указано иное.

## 2. Карта зависимостей

```text
P0  Реструктуризация
├── P1a Angular-интерфейсы ──────────────┐
├── P1b Backend-модели/DTO/mock ──┐      │
│                                 │      │
│   P2 DatabaseService ───────────┘      │
│   P3 UsersService/Controller/Module    │
│   P4 Bootstrap + CORS + health         │
│   P5 Backend-тесты                     │
│                                        │
├── P6 Angular foundation ◄──────────────┘
│   ├── P7a Fingerprint + DatePipe ──┐
│   ├── P7b Http/User/Guard ─────┐   │
│   └── P8 UI-kit ───────────────┼───┘
│                                │
│   P9a BlockSummary ◄───────────┼── P7a, P8
│   P9b BlockSignals ◄───────────┼── P7a, P8
│   P9c BlockUsers ◄─────────────┘── P7b, P8
│
├── P10a Error ◄── P6, P8
├── P10b Scan ◄── P9a, P9b, P7a, P7b
├── P10c Admin ◄── P9c, P7b, P8
└── P10d Routes ◄── P10a, P10b, P10c

P11 Адаптивность ◄── P10d
P12 Frontend-тесты ◄── P7a
P13 Интеграционная проверка ◄── P0…P12
P14 Документация ◄── P0, P4 (финал — после P13)
```

**Критический путь:**

```text
P0 → P1b → P2 → P3 → P4 → P7b → P9c → P10c → P10d → P11 → P13
```

## 3. Задачи

### P0. Реструктуризация репозитория

**Зависит от:** нет.

**Что сделать:**

- Перенести текущий Angular-скелет из корня в `Angular/`:
  - `src/`, `public/`, `angular.json`, `package.json`, `package-lock.json`, `tsconfig*.json`, `.editorconfig`, `.prettierrc`, `.gitignore`, `README.md`.
- В корне оставить:
  - `SPEC.md`, `PLAN.md`, `README.md`, `.gitignore`, `package.json`, `package-lock.json`.
- Создать `backend/` с базовым каркасом:
  - `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json`, `.gitignore`, `.gitattributes`, `.prettierrc`, `.oxlintrc.json`, `README.md`, `AGENTS.md`, `src/`, `data/`.
- Удалить из Angular-скелета `src/app/app.spec.ts` (тесты будут в сервисах/pipe).
- Сохранить `src/app/app.css`: правило трёх файлов для корневого компонента.
- Настроить корневой `.gitignore`:
  - `node_modules/`, `dist/`, `.angular/cache/`, `coverage/`, `.idea/`, `.DS_Store`, `Thumbs.db`, `desktop.ini`, `*.log`.
- Проверить, что `.idea`, `node_modules` и системный мусор не отслеживаются Git.

**Результат:** структура папок как в `SPEC.md`, Angular собирается из `Angular/`, backend-каркас готов к коду.

**Как проверить:**

```bash
git status
git ls-files
npm --prefix Angular install
npm --prefix Angular run build
npm --prefix backend install
```

Ожидается: `ng build` проходит; в `git ls-files` нет `node_modules`, `.idea`, `.DS_Store`.

---

### P1. Модели и контракт данных

**Зависит от:** P0.

Две независимые подзадачи.

#### P1a. Angular-интерфейсы **[P]**

Файл: `Angular/src/app/shared/interfaces/interfaces.ts`.

Добавить:

- `FingerprintSignals` — все сигналы из `SPEC.md`;
- `UserRecord` — `id`, `visitorId`, `createdAt`, `lastSeenAt`, `visits`, `signals`;
- `ScanRequest` — `visitorId`, `signals`;
- `ScanResponse` — `created`, `user`;
- `DeleteResponse` — `deleted`;
- `SelectOption` — `name`, `value`;
- `SignalRow` — `label`, `value`;
- `SignalGroup` — `title`, `rows`.

Без `any`; nullable-поля — `| null`.

**Проверка:** `npm --prefix Angular run build` (интерфейсы компилируются).

#### P1b. Backend-модели, DTO и mock **[P]**

Файлы:

- `backend/src/shared/database/models.ts` — `DatabaseModel`, `UserRecord`, `FingerprintSignals`;
- `backend/src/users/dto/models.ts` — `ScanRequest`, `ScanResponse`, `DeleteResponse`;
- `backend/src/users/dto/mock.ts` — `mockDatabase` с 5 записями.

Требования к mock:

- разные ОС: Windows, macOS, Linux, Android, iOS;
- разные браузеры;
- разные `visits` (1, 2, 5 и т.п.);
- корректные ISO-даты;
- `visitorId` — 64 hex-символа;
- `id` — UUID.

**Проверка:** поля DTO и интерфейсов совпадают по таблице из `SPEC.md`; компиляция подтверждается на P4.

**Результат P1:** единый контракт фронтенда и бэкенда.

---

### P2. Backend: DatabaseService

**Зависит от:** P1b.

**Файл:** `backend/src/shared/database/database.service.ts`.

**Что сделать:**

- `@Injectable()`.
- Путь: `data/db.json` относительно `backend/` (`path.join(process.cwd(), 'data', 'db.json')`).
- `ensureDatabase()`:
  - создать папку `data`, если нет;
  - если файла нет — записать `mockDatabase` из `mock.ts`.
- `getDatabase(): Promise<DatabaseModel>`:
  - `ensureDatabase()`;
  - прочитать файл;
  - `JSON.parse`;
  - проверить, что `users` — массив;
  - при повреждённом JSON бросить понятную ошибку.
- `saveDatabase(data: DatabaseModel): Promise<void>`:
  - сериализовать с отступом 2;
  - записать во временный файл `db.json.tmp`;
  - переименовать в `db.json`;
  - выстроить записи в очередь, чтобы два сохранения не перезаписали друг друга.
- Никакой бизнес-логики: только чтение/запись/создание.

**Результат:** файл создаётся и наполняется mock-данными; чтение и запись изолированы.

**Как проверить:**

```bash
npm --prefix backend test -- database.service.spec.ts
```

Плюс вручную:

1. Удалить `backend/data/db.json`.
2. Запустить backend.
3. Убедиться, что файл создан и содержит 5 записей.

---

### P3. Backend: UsersService, controller, module

**Зависит от:** P2.

**Файлы:**

- `backend/src/users/users.service.ts`;
- `backend/src/users/users.controller.ts`;
- `backend/src/users/users.module.ts`.

**UsersService:**

- `getAll(): Promise<UserRecord[]>`;
- `getByIdOrVisitorId(id: string): Promise<UserRecord>` — искать по `id`, затем по `visitorId`; если нет — `NotFoundException`;
- `saveScan(request: ScanRequest): Promise<ScanResponse>`:
  - проверить `visitorId` (64 hex) и `signals`; иначе `BadRequestException`;
  - найти по `visitorId`;
  - если найден: заменить `signals`, обновить `lastSeenAt`, `visits += 1`;
  - если нет: создать `id` через `crypto.randomUUID()`, `createdAt = lastSeenAt = now`, `visits = 1`;
  - сохранить через `DatabaseService`;
- `delete(id: string): Promise<DeleteResponse>` — удалить по `id`; если нет — `NotFoundException`.

**UsersController:**

- `@Controller('users')`;
- `GET /users`;
- `GET /users/:id`;
- `POST /users/scan` (ответ `200`);
- `DELETE /users/:id`;
- контроллер только принимает/возвращает, без бизнес-логики.

**UsersModule:**

- `controllers: [UsersController]`;
- `providers: [UsersService, DatabaseService]`.

**Результат:** все четыре эндпоинта работают, логика объединения визитов — в сервисе.

**Как проверить:**

```bash
npm --prefix backend test -- users.service.spec.ts
```

Плюс после P4 — запросы через `curl` (см. P4).

---

### P4. Backend: bootstrap, CORS, health-check

**Зависит от:** P3.

**Файлы:**

- `backend/src/main.ts`;
- `backend/src/app.module.ts`;
- `backend/src/app.controller.ts`;
- `backend/src/app.service.ts`.

**Что сделать:**

- `NestFactory.create(AppModule)`;
- CORS:
  - origin `http://localhost:4200`;
  - методы `GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS`;
  - заголовки `Content-Type, Accept, Authorization`;
  - `credentials: true`;
- порт `process.env.PORT ?? 3000`;
- `GET /` → `{ status: 'ok' }`;
- `AppModule` импортирует `UsersModule`.

**Результат:** backend запускается, отдаёт mock-данные и корректные CORS-заголовки.

**Как проверить:**

```bash
npm --prefix backend run start:dev
curl http://localhost:3000/
curl http://localhost:3000/users
curl -i -X OPTIONS http://localhost:3000/users \
  -H "Origin: http://localhost:4200" \
  -H "Access-Control-Request-Method: GET"
```

Ожидается: `status: ok`, 5 записей, заголовок `Access-Control-Allow-Origin`.

---

### P5. Backend-тесты

**Зависит от:** P4. **[P]** относительно P6–P12.

**Файлы:**

- `backend/src/shared/database/database.service.spec.ts`;
- `backend/src/users/users.service.spec.ts`;
- `backend/src/users/users.controller.spec.ts`.

**Что проверить:**

- DatabaseService:
  - создаёт файл, если его нет;
  - наполняет mock-данными;
  - читает и сохраняет;
  - не молчит при повреждённом JSON.
- UsersService:
  - новый `visitorId` → `visits = 1`, `created = true`;
  - существующий → `visits += 1`, `lastSeenAt` обновлён, `signals` заменены;
  - неверный `visitorId` → ошибка;
  - удаление существующей/несуществующей записи.
- Controller (supertest):
  - `GET /users` — 200 и массив;
  - `POST /users/scan` — создание и повторный визит;
  - `DELETE /users/:id` — 200 и 404.

Тесты используют временный `DB_PATH`, чтобы не портить реальный `db.json`.

**Проверка:**

```bash
npm --prefix backend test
```

Ожидается: все тесты зелёные.

---

### P6. Angular: фундамент

**Зависит от:** P0, P1a.

**Файлы:**

- `Angular/src/environments/environment.ts`;
- `Angular/src/environments/environment.development.ts`;
- `Angular/angular.json`;
- `Angular/src/app/app.config.ts`;
- `Angular/src/app/app.ts`, `app.html`, `app.css`;
- `Angular/src/styles.css`;
- `Angular/src/index.html`;
- `Angular/public/img/logo.png`.

**Что сделать:**

- Environment:
  - `production`, `apiUrl: 'http://localhost:3000'`, `adminPassword: 'admin'`.
- `angular.json`:
  - в `configurations.development` добавить `fileReplacements`:
    - `src/environments/environment.ts` → `src/environments/environment.development.ts`.
- `app.config.ts`:
  - `provideBrowserGlobalErrorListeners()`;
  - `provideRouter(routes)`;
  - `provideHttpClient()`.
- `app.html`:
  - шапка с логотипом, названием «Фингер принт JS», ссылками «Скан» и «Админка»;
  - `<router-outlet>`.
- `app.ts`:
  - импорты `RouterOutlet`, `RouterLink`, `RouterLinkActive`;
  - без логики.
- `styles.css`:
  - палитра из `SPEC.md`;
  - базовые стили `body`, карточек, полей, кнопок;
  - системный шрифт, моноширинный класс для хешей;
  - базовые media queries.
- `index.html`:
  - `lang="ru"`, title «Фингер принт JS», favicon.
- Логотип: локальный `public/img/logo.png`, без внешних ссылок.

**Результат:** приложение собирается, шапка и глобальные стили на месте.

**Как проверить:**

```bash
npm --prefix Angular run build
npm --prefix Angular start
```

Ожидается: сборка без ошибок, шапка видна, в консоли нет ошибок.

---

### P7. Angular: общие сервисы

**Зависит от:** P1a, P6.

Две независимые подзадачи.

#### P7a. FingerprintService и DatePipe **[P]**

**Файлы:**

- `Angular/src/app/shared/services/fingerprint.service.ts`;
- `Angular/src/app/shared/date-pipe.ts`.

**FingerprintService:**

- `@Service()`, `inject()` не нужен, если зависимостей нет.
- `collect(): Promise<FingerprintSignals>`:
  - собрать все сигналы;
  - каждый — в `try/catch`;
  - недоступное — `null`/`false`/`[]`.
- `getCanvasHash(): string | null`:
  - создать Canvas, нарисовать текст/фигуры;
  - `toDataURL()`;
  - вернуть хеш или `null`.
- `getWebGlInfo()`:
  - получить контекст;
  - vendor/renderer через `WEBGL_debug_renderer_info`;
  - version;
  - при ошибке — `null`.
- `createVisitorId(signals): Promise<string>`:
  - канонический JSON доступных сигналов;
  - `crypto.subtle.digest('SHA-256', ...)`;
  - hex.
- `buildHashPayload(signals)` — чистый метод для тестов.
- `getBrowser(userAgent)` и `getOS(userAgent)` — простые проверки `includes`/regex.
- `isLocalStorageEnabled()` — `try/catch`.

**DatePipe:**

- `@Pipe({ name: 'date' })`, класс `DatePipe`.
- `transform(value: string | null | undefined): string`.
- Формат `dd.MM.yyyy HH:mm`, локальное время.
- Пустое/невалидное значение → `—`.

**Результат:** отпечаток собирается, хеш стабилен, дата форматируется.

**Проверка:** `npm --prefix Angular run build`; тесты — в P12.

#### P7b. HttpService, UserService, AuthGuard **[P]**

**Файлы:**

- `Angular/src/app/shared/services/http.service.ts`;
- `Angular/src/app/shared/services/user.service.ts`;
- `Angular/src/app/shared/services/auth.guard.ts`.

**HttpService:**

- `@Service()`;
- `private http = inject(HttpClient)`;
- `private apiUrl = environment.apiUrl`;
- методы:
  - `getUsers(): Observable<UserRecord[]>`;
  - `getUser(id: string): Observable<UserRecord>`;
  - `saveScan(request: ScanRequest): Observable<ScanResponse>`;
  - `deleteUser(id: string): Observable<DeleteResponse>`.

**UserService:**

- `@Service()`;
- `private httpService = inject(HTTPService)`;
- те же методы, делегируют в `HttpService`;
- без глобального состояния и сложных преобразований.

**AuthGuard:**

- `CanActivateFn`;
- `inject(Router)`;
- если `sessionStorage.adminAccess === 'true'` → `true`;
- если `route.queryParamMap.get('auth') === '1'` → `true`;
- иначе `router.createUrlTree(['/admin'], { queryParams: { auth: '1' } })`.

**Результат:** HTTP-слой и guard готовы; все запросы идут через `http.service.ts`.

**Проверка:** `npm --prefix Angular run build`.

---

### P8. Angular: UI-обёртки

**Зависит от:** P6. **[P]** относительно backend и P7.

**Папки:**

- `Angular/src/app/shared/components/button/`;
- `main-input/`;
- `main-textarea/`;
- `radio-group/`;
- `select/`.

**Что сделать:**

- Каждая — ровно три файла.
- `Button`:
  - селектор `main-button`;
  - `@Input() title`, `type_button`, `type_css`, `disabled`;
  - `@Input() action = () => {}`;
  - шаблон `<button [type]="type_button" [class.red]="type_css" [disabled]="disabled" (click)="action()">{{ title }}</button>`.
- `MainInput`:
  - селектор `main-input`;
  - `@Input() title`, `type_input`, `placeholder`, `alert?`;
  - `@Input() control: FormControl<string>`;
  - `ReactiveFormsModule`.
- `MainTextarea`:
  - аналогично, `FormControl<string>`.
- `RadioGroup`:
  - `@Input() control: FormControl<string>`, `name`, `title`, `options: SelectOption[]`;
  - `ReactiveFormsModule`.
- `Select`:
  - селектор `app-select`;
  - `@Input() title`, `options: SelectOption[]`, `control: FormControl<string>`, `alert?`;
  - `@for` по опциям.
- Стили:
  - как в референсе: белый фон, рамка `#D8E2DA`, radius 10px, padding 12px 14px;
  - focus — зелёная рамка и мягкая тень;
  - на мобильных — ширина 100%;
  - кнопки — тёмно-зелёные, hover `#245A46`, disabled — приглушённые.

**Результат:** базовые контролы не дублируются сырым HTML.

**Проверка:** `npm --prefix Angular run build`; визуальная проверка на P13.

---

### P9. Angular: блоки

**Зависит от:** P7, P8. Подзадачи можно делать параллельно.

#### P9a. BlockSummary **[P]**

**Папка:** `Angular/src/app/components/block-summary/`.

- `@Input() visitorId: string`;
- `@Input() scannedAt: string`;
- `@Input() saved: boolean`;
- кнопка «Скопировать» через `Button`;
- `navigator.clipboard.writeText`;
- сообщение «Скопировано» / ошибка;
- хеш — моноширинный, с переносом;
- время — через `DatePipe`.

**Проверка:** `ng build`; визуально на P13.

#### P9b. BlockSignals **[P]**

**Папка:** `Angular/src/app/components/block-signals/`.

- `@Input() signals: FingerprintSignals | null`;
- группы из `SPEC.md`;
- метод `getGroups(): SignalGroup[]`;
- недоступное значение → «недоступно»;
- на мобильных — строки «параметр — значение», без широкой таблицы.

**Проверка:** `ng build`; визуально на P13.

#### P9c. BlockUsers **[P]**

**Папка:** `Angular/src/app/components/block-users/`.

- `inject(UserService)`;
- `ngOnInit` → `loadUsers()`;
- сигналы: `users`, `isLoading`, `error`, `expandedId`;
- `searchControl`, `osControl`, `sortControl`;
- `filteredUsers = computed(...)`;
- поиск по `visitorId` и `userAgent`;
- фильтр по ОС;
- сортировка;
- `@for` по карточкам/строкам;
- детали;
- копирование;
- удаление с `window.confirm`;
- состояния загрузки/пустоты/ошибки;
- `getBrowser`/`getOS` из `FingerprintService`;
- `DatePipe` для дат.

**Проверка:** `ng build`; ручная проверка с mock-данными после P10c.

---

### P10. Angular: страницы и маршруты

#### P10a. Error **[P]**

**Зависит от:** P6, P8.

**Папка:** `Angular/src/app/page/error/`.

- `404`;
- «Страница не найдена»;
- кнопка «На главную» → `/scan`;
- адаптивные стили.

**Проверка:** `ng build`; открыть неизвестный URL после P10d.

#### P10b. Scan

**Зависит от:** P9a, P9b, P7a, P7b.

**Папка:** `Angular/src/app/page/scan/`.

- `signals`, `visitorId`, `scannedAt`, `isScanning`, `isSaving`, `message`, `error`;
- `ngOnInit` → `scan()` без сохранения;
- `scan()` — сбор + `visitorId`;
- `save()` — новый скан, затем `userService.saveScan(...)`;
- кнопка «Сканировать и сохранить» с `[disabled]`;
- `block-summary`, `block-signals`;
- сообщения об успехе/ошибке.

**Проверка:** `ng build`; сценарий скана на P13.

#### P10c. Admin

**Зависит от:** P9c, P7b, P8.

**Папка:** `Angular/src/app/page/admin/`.

- `passwordControl`;
- `isAuthorized` из `sessionStorage`;
- `error`;
- `submitPassword()` — сравнение с `environment.adminPassword`;
- верный пароль → флаг, `router.navigate(['/admin'])`;
- неверный → сообщение;
- `logout()` — удалить флаг, перейти на `/admin?auth=1`;
- если авторизован — `<block-users>`, иначе форма пароля;
- форма использует `main-input` и `main-button`.

**Проверка:** `ng build`; сценарий доступа на P13.

#### P10d. Routes

**Зависит от:** P10a, P10b, P10c.

**Файл:** `Angular/src/app/app.routes.ts`.

- `''` → redirect на `scan`;
- `'scan'` → lazy `Scan`;
- `'admin'` → lazy `Admin`, `canActivate: [AuthGuard]`;
- `'**'` → `Error`.

**Проверка:** `ng build`; переходы по ссылкам, прямой ввод URL.

---

### P11. Адаптивность и полировка

**Зависит от:** P10d (начинать можно с P8).

**Что сделать:**

- Проверить 360, 768, 1280 px.
- Шапка: перенос/складывание.
- Скан: одна колонка на узких экранах.
- Админка: таблица → карточки ниже 768 px.
- Поля/кнопки на всю ширину, область нажатия ≥ 44 px.
- Убрать горизонтальную прокрутку.
- Проверить длинный `visitorId`: перенос, не вылезает.
- Проверить пустые/длинные значения сигналов.

**Проверка:** вручную в DevTools на 360, 768, 1280 px; скриншоты не обязательны, но полезны.

---

### P12. Frontend-тесты

**Зависит от:** P7a. **[P]** относительно P10/P11.

**Файлы:**

- `Angular/src/app/shared/services/fingerprint.service.spec.ts`;
- `Angular/src/app/shared/date-pipe.spec.ts`.

**Что проверить:**

- `buildHashPayload`:
  - одинаковый набор сигналов → одинаковый payload;
  - `null`-поля исключаются;
  - порядок ключей не влияет.
- `createVisitorId`:
  - 64 hex;
  - одинаковые сигналы → одинаковый хеш;
  - изменение сигнала → другой хеш (если `crypto.subtle` доступен в тестовой среде).
- `getOS`:
  - Windows, macOS, Linux, Android, iOS, Другое.
- `DatePipe`:
  - корректный формат `dd.MM.yyyy HH:mm`;
  - пустое/невалидное значение → `—`.

Canvas/WebGL и clipboard в тестах мокаются; реальный DOM не требуется.

**Проверка:**

```bash
npm --prefix Angular test -- --watch=false
```

Ожидается: все тесты зелёные.

---

### P13. Интеграционная проверка

**Зависит от:** P0–P12.

**Что сделать:**

1. Запустить `npm run dev`.
2. Пройти сценарий:
   - `/scan` → сигналы и `visitorId`;
   - «Сканировать и сохранить» → успех;
   - `/admin` → пароль → запись;
   - повторный скан → `visits += 1`;
   - поиск, фильтр по ОС, сортировка;
   - детали, копирование, удаление;
   - 404;
   - «Выйти» и повторный вход.
3. Проверить 360, 768, 1280 px.
4. Перезапустить backend → данные на месте.
5. Удалить `db.json`, перезапустить → mock-данные вернулись.
6. Проверить CORS и ошибки API.
7. Прогнать:

```bash
npm run build
npm test
npm --prefix backend run lint
```

**Результат:** все пункты F1–F13 из `SPEC.md` выполнены.

---

### P14. Документация

**Зависит от:** P0, P4. Финал — после P13. **[P]**

**Файлы:**

- `README.md` (корень);
- `Angular/README.md`;
- `backend/README.md`;
- `backend/AGENTS.md`.

**Содержание:**

- структура проекта;
- требования к Node/npm;
- установка и запуск;
- команды сборки/тестов/линта;
- API с примерами;
- пароль админки и предупреждение о его локальном характере;
- ограничения fingerprinting;
- чек-лист ручной проверки;
- как сбросить `db.json`.

**Проверка:** пройти README с нуля: установить, запустить, открыть страницы.

---

## 4. Независимые задачи

Эти задачи не блокируют друг друга и могут выполняться параллельно:

| Задача | С чем можно параллелить | Условие |
|---|---|---|
| P1a Angular-интерфейсы | P1b Backend-модели | после P0 |
| P2–P5 Backend | P6–P12 Angular | после P1 |
| P5 Backend-тесты | P6–P12 | после P4 |
| P7a Fingerprint/DatePipe | P7b Http/User/Guard, P8 UI-kit, backend | после P1a, P6 |
| P7b Http/User/Guard | P7a, P8, backend | после P1a, P6 |
| P8 UI-kit | backend, P7 | после P6 |
| P9a BlockSummary | P9b, P9c | после P7a, P8 |
| P9b BlockSignals | P9a, P9c | после P7a, P8 |
| P9c BlockUsers | P9a, P9b | после P7b, P8 |
| P10a Error | P9, P10b, P10c | после P6, P8 |
| P12 Frontend-тесты | P10, P11 | после P7a |
| P14 Документация | P1–P13 | после P0 (финал после P13) |

**Независимы по данным:**

- mock-записи (P1b) можно подготовить сразу после моделей;
- страница 404 (P10a) не зависит от API и блоков;
- тесты hash/date (P12) не зависят от страниц;
- README (P14) можно писать параллельно, обновляя по мере готовности.

## 5. Порядок выполнения (рекомендуемый)

1. **P0** — структура.
2. **P1a + P1b** — контракт.
3. **P2 → P3 → P4** — backend.
4. **P5** — backend-тесты (можно параллельно с фронтендом).
5. **P6** — Angular-фундамент.
6. **P7a + P7b + P8** — сервисы и UI-кит (параллельно).
7. **P9a + P9b + P9c** — блоки (параллельно).
8. **P10a + P10b + P10c → P10d** — страницы и маршруты.
9. **P11** — адаптивность.
10. **P12** — фронтенд-тесты (можно раньше, после P7a).
11. **P13** — интеграционная проверка.
12. **P14** — документация.

## 6. Проверки перед сдачей

```bash
# из корня
npm run build
npm test

# отдельно
npm --prefix Angular run build
npm --prefix Angular test -- --watch=false
npm --prefix backend run build
npm --prefix backend test
npm --prefix backend run lint

# запуск
npm run dev
```

Ручной чек-лист — раздел 9 `SPEC.md`. Если хотя бы один пункт не выполнен, задача не считается готовой.
