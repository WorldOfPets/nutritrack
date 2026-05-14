# NutriTrack 🥗

Веб-приложение для отслеживания рациона питания с AI-распознаванием продуктов по фото.

## Возможности

- **AI-анализ фото** — загрузите фото еды, AI распознает продукты и рассчитает КБЖУ (через OpenRouter API)
- **Дневник питания** — ручной ввод продуктов, просмотр записей по дням
- **Календарь** — наглядная карта дней с записями, переход к детальному просмотру
- **Расчет нормы** — автоматический расчет BMR, TDEE и целевой калорийности на основе параметров профиля
- **Авторизация через Яндекс** — быстрый вход через Yandex OAuth
- **Прогресс-бары** — визуализация потребления калорий, белков, жиров и углеводов
- **Друзья** — добавление в друзья, поиск пользователей, публичные профили
- **Настройки приватности** — публичный / только друзья / скрытый профиль
- **GDPR** — экспорт данных и удаление аккаунта
- **Адаптивный дизайн** — Tailwind CSS, мобильная верстка

## Технологии

- **Backend:** Node.js, Express
- **Database:** SQLite (sql.js) + Drizzle ORM
- **View Engine:** EJS + express-ejs-layouts
- **Auth:** Yandex OAuth (Passport-style, без Passport.js)
- **AI:** OpenRouter API (Llama 3.2 90B Vision)
- **Security:** Helmet, CORS, express-rate-limit, express-session
- **Validation:** Zod
- **Logging:** Winston
- **Frontend:** Tailwind CSS (CDN), vanilla JS

## Установка

### 1. Клонировать репозиторий

```bash
git clone <repo-url>
cd nutritrack
```

### 2. Установить зависимости

```bash
npm install
```

### 3. Настроить переменные окружения

```bash
cp .env.example .env
```

Отредактируйте `.env`, указав:

| Переменная | Описание |
|---|---|
| `PORT` | Порт сервера (по умолчанию 3000) |
| `NODE_ENV` | `development` или `production` |
| `APP_URL` | URL приложения (например, `http://localhost:3000`) |
| `SESSION_SECRET` | Секретная строка для подписи сессий |
| `YANDEX_CLIENT_ID` | Client ID Яндекс OAuth приложения |
| `YANDEX_CLIENT_SECRET` | Client Secret Яндекс OAuth приложения |
| `OPENROUTER_API_KEY` | API ключ OpenRouter |
| `OPENROUTER_MODEL` | Модель для анализа (по умолчанию `meta-llama/llama-3.2-90b-vision-instruct`) |
| `DATABASE_PATH` | Путь к файлу БД (по умолчанию `./data/nutritrack.db`) |

### 4. Запустить миграции

```bash
npm run db:migrate
```

### 5. Запустить приложение

```bash
# Режим разработки (с авто-перезагрузкой)
npm run dev

# Режим production
npm start
```

Приложение будет доступно по адресу: `http://localhost:3000`

## API Endpoints

### Auth

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/auth/yandex` | Редирект на Yandex OAuth |
| `GET` | `/auth/yandex/callback` | Callback от Яндекса |
| `POST` | `/auth/logout` | Выход из системы |

### Profile

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/api/profile` | Получить профиль с нормами |
| `PUT` | `/api/profile` | Обновить профиль |

### Food Log

| Метод | Путь | Описание |
|---|---|---|
| `POST` | `/api/log` | Добавить запись питания |
| `GET` | `/api/log/:date` | Получить записи за дату |
| `PUT` | `/api/log/:id` | Обновить запись |
| `DELETE` | `/api/log/:id` | Удалить запись |

### Food Analysis

| Метод | Путь | Описание |
|---|---|---|
| `POST` | `/api/food/analyze` | Загрузить фото для анализа |

### Friends

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/api/friends` | Список друзей и запросов |
| `GET` | `/api/friends/search?q=...` | Поиск пользователей |
| `POST` | `/api/friends/request` | Отправить запрос |
| `POST` | `/api/friends/respond` | Принять/отклонить запрос |
| `DELETE` | `/api/friends/:id` | Удалить из друзей |

### Account (GDPR)

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/api/account/export` | Экспорт данных (JSON) |
| `DELETE` | `/api/account` | Удалить аккаунт |

## Структура проекта

```
nutritrack/
├── app.js                    # Точка входа
├── drizzle.config.ts         # Конфигурация Drizzle
├── package.json
├── .env.example
├── data/                     # SQLite база данных
├── logs/                     # Логи (Winston)
├── migrations/               # SQL миграции
├── public/
│   ├── css/custom.css
│   ├── images/
│   └── js/
│       ├── api.js            # API клиент (fetch)
│       ├── dashboard.js      # Логика дашборда
│       ├── calendar.js       # Календарь
│       ├── friends.js        # Управление друзьями
│       └── photo-upload.js   # Загрузка фото
├── src/
│   ├── config/
│   │   ├── index.js          # Конфигурация из .env
│   │   ├── database.js       # SQL.js + Drizzle
│   │   └── session.js        # express-session + SqliteSessionStore
│   ├── controllers/          # Route handlers
│   ├── db/
│   │   └── schema.js         # Drizzle schema (users, food_logs, friends, analysis_cache)
│   ├── middleware/
│   │   ├── auth.js           # populateUser
│   │   ├── requireAuth.js    # Защита маршрутов
│   │   ├── rateLimit.js      # Rate limiting
│   │   ├── upload.js         # Multer (загрузка фото)
│   │   └── validate.js       # Zod валидация
│   ├── routes/               # Express роутеры
│   ├── services/             # Бизнес-логика
│   ├── utils/
│   │   ├── errors.js         # Классы ошибок + error handler
│   │   ├── hash.js           # SHA-256
│   │   └── logger.js         # Winston
│   ├── validators/           # Zod схемы
│   └── views/
│       ├── layouts/main.ejs
│       ├── pages/
│       └── partials/
└── uploads/                  # Временные файлы (очищаются cron)
```
