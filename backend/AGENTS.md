# AGENTS.md

Короткие правила для backend:

- Контроллер только принимает и возвращает данные.
- Бизнес-логика — в `users.service.ts`.
- Чтение/запись `data/db.json` — только в `shared/database/database.service.ts`.
- Не использовать `any`, не оставлять `console.log`.
- Тесты — рядом с сервисами/контроллером, `*.spec.ts`.
