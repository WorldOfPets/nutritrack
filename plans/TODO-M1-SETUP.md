# Milestone 1: Базовая настройка

## Задачи

- [x] **M1.1** Инициализировать проект
  - ✅ Создана директория `nutritrack`
  - ✅ Выполнен `npm init -y` ([`package.json`](nutritrack/package.json))
  - ✅ Установлены все зависимости (express, ejs, drizzle-orm, sql.js, helmet, cors, winston, multer, zod, axios, express-session, express-rate-limit, express-ejs-layouts, dotenv; dev: drizzle-kit, nodemon)
  - ✅ Созданы [`.env`](nutritrack/.env) и [`.env.example`](nutritrack/.env.example)

- [x] **M1.2** Настроить конфигурацию
  - ✅ [`src/config/index.js`](nutritrack/src/config/index.js) — чтение `.env` через `dotenv`
  - ✅ [`src/config/database.js`](nutritrack/src/config/database.js) — инициализация `sql.js` + Drizzle ORM (вместо `better-sqlite3`)
  - ✅ [`src/config/session.js`](nutritrack/src/config/session.js) — настройка `express-session` + кастомный `SqliteSessionStore`

- [x] **M1.3** Создать Drizzle schema
  - ✅ [`src/db/schema.js`](nutritrack/src/db/schema.js) — таблицы: `users`, `food_logs`, `friends`, `analysis_cache`
  - ✅ Указаны все поля, типы, индексы (`uniqueIndex`, `index`), внешние ключи (`references`)
  - ❌ **НЕ создан** `drizzle.config.ts` для drizzle-kit (таблицы создаются программно через `database.js`)

- [ ] **M1.4** Выполнить миграцию
  - ❌ Не запущен `drizzle-kit generate` — отсутствует `drizzle.config.ts`, нет папки `migrations/`
  - ❌ Не запущен `drizzle-kit migrate`
  - ⚠️ Таблицы создаются автоматически через `run()` в кастомном `SqliteSessionStore` и при вставке данных через Drizzle ORM (режим `dynamic`)

- [x] **M1.5** Настроить Express приложение
  - ✅ [`app.js`](nutritrack/app.js) — точка входа
  - ✅ Middleware: `helmet`, `cors`, `express.json`, `express.urlencoded`, `express-session`, `express.static`
  - ✅ EJS view engine + express-ejs-layouts с `views/` и `partials/`
  - ✅ [`src/routes/index.js`](nutritrack/src/routes/index.js) — главный роутер-агрегатор

- [x] **M1.6** Создать базовые EJS шаблоны
  - ✅ [`src/views/layouts/main.ejs`](nutritrack/src/views/layouts/main.ejs) — layout (header, nav, footer, Tailwind CDN, toast, api.js)
  - ✅ [`src/views/pages/index.ejs`](nutritrack/src/views/pages/index.ejs) — лендинг (hero + features + кнопка "Войти")
  - ✅ [`src/views/pages/login.ejs`](nutritrack/src/views/pages/login.ejs) — страница логина (с кнопкой "Войти через Яндекс")
  - ✅ [`src/views/partials/nav.ejs`](nutritrack/src/views/partials/nav.ejs) — навигация (анонимная / авторизованная)

- [x] **M1.7** Настроить логирование
  - ✅ [`src/utils/logger.js`](nutritrack/src/utils/logger.js) — Winston
  - ✅ Вывод в консоль (development) и файл (production) с ротацией (max 5MB, 5 файлов)

- [x] **M1.8** Создать обработчик ошибок
  - ✅ [`src/utils/errors.js`](nutritrack/src/utils/errors.js) — классы: `AppError`, `ValidationError`, `UnauthorizedError`, `NotFoundError`, `RateLimitError` + центральный error handler
  - ✅ [`src/views/pages/error.ejs`](nutritrack/src/views/pages/error.ejs) — страница ошибки

- [x] **M1.9** Проверить сборку
  - ✅ Приложение запускается (`node app.js`) — сервер работает на `http://localhost:3000`
  - ✅ Логи пишутся в консоль и файлы (`logs/combined.log`, `logs/error.log`)
