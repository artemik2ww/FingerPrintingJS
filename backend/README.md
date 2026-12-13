# Backend — «Фингер принт JS»

NestJS 12 API для хранения отпечатков браузера в локальном JSON.

## Запуск

Из папки `backend/`:

```bash
npm install
npm run start:dev
```

Сервер: http://localhost:3000.

Production-режим:

```bash
npm run build
npm start
```

## Команды

| Команда                | Что делает                   |
| ---------------------- | ---------------------------- |
| `npm run start:dev`    | запуск с watch               |
| `npm run build`        | сборка в `dist/`             |
| `npm start`            | запуск собранного приложения |
| `npm test`             | Jest + supertest             |
| `npm run lint`         | oxlint                       |
| `npm run format`       | Prettier                     |
| `npm run format:check` | проверка форматирования      |

## API

| Метод    | Путь          | Описание                          |
| -------- | ------------- | --------------------------------- |
| `GET`    | `/`           | health-check                      |
| `GET`    | `/users`      | все записи                        |
| `GET`    | `/users/:id`  | запись по `id` или `visitorId`    |
| `POST`   | `/users/scan` | создать запись или добавить визит |
| `DELETE` | `/users/:id`  | удалить запись по `id`            |

### `POST /users/scan`

```json
{
  "visitorId": "64 hex-символа",
  "signals": {
    "userAgent": "Mozilla/5.0 ...",
    "language": "ru-RU",
    "languages": ["ru-RU", "en-US"],
    "timezone": "Europe/Moscow",
    "screenWidth": 1920,
    "screenHeight": 1080,
    "devicePixelRatio": 1,
    "platform": "Win32",
    "hardwareConcurrency": 8,
    "deviceMemory": 8,
    "cookiesEnabled": true,
    "localStorageEnabled": true,
    "canvasHash": "a1b2c3d4",
    "webglVendor": "Google Inc.",
    "webglRenderer": "ANGLE",
    "webglVersion": "WebGL 1.0"
  }
}
```

- Новый `visitorId` → `created: true`, `visits: 1`.
- Существующий → `created: false`, `visits += 1`, обновляются `signals` и `lastSeenAt`.
- Неверный `visitorId` или отсутствующие `signals` → `400`.

## Данные

Файл: `data/db.json`.

```json
{
  "users": [
    {
      "id": "uuid",
      "visitorId": "64 hex",
      "createdAt": "ISO 8601",
      "lastSeenAt": "ISO 8601",
      "visits": 1,
      "signals": {}
    }
  ]
}
```

- Файл создаётся автоматически.
- При первом создании наполняется пятью записями из `src/users/dto/mock.ts`.
- Запись атомарная: временный файл + `rename`.
- Повреждённый JSON не перезаписывается молча.
- Сброс: остановить backend, удалить `data/db.json`, запустить снова.

## CORS

Разрешён origin `http://localhost:4200`, методы `GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS`, заголовки `Content-Type, Accept, Authorization`, `credentials: true`.

## Тесты

```bash
npm test
```

Скрипт использует `node --experimental-vm-modules`, потому что NestJS 12 поставляется как ESM, а Jest 30 требует VM-модули.

Покрыто:

- создание базы и mock-данные;
- сохранение и чтение;
- защита повреждённого JSON;
- создание и повторный визит;
- поиск и удаление;
- HTTP-эндпоинты через supertest.

## Правила кода

- Контроллер только принимает и возвращает данные.
- Бизнес-логика — в `users.service.ts`.
- Чтение/запись файла — только в `shared/database/database.service.ts`.
- Без `any` и `console.log`.
- Тесты — рядом с сервисами/контроллером, `*.spec.ts`.
