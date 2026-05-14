# Milestone 2: Авторизация (Yandex OAuth)

## Задачи

- [x] **M2.1** Реализовать сервис Yandex OAuth
  - ✅ [`src/services/auth.service.js`](nutritrack/src/services/auth.service.js)
  - ✅ `getAuthorizationUrl()` — формирование URL для редиректа на Yandex
  - ✅ `exchangeCode(code)` — POST запрос на получение `access_token`
  - ✅ `getUserInfo(accessToken)` — GET запрос к `https://login.yandex.ru/info`
  - ✅ `findOrCreateUser(yandexProfile)` — UPSERT в таблицу `users`

- [x] **M2.2** Создать auth routes
  - ✅ `GET /auth/yandex` — редирект на Yandex OAuth ([`auth.routes.js`](nutritrack/src/routes/auth.routes.js))
  - ✅ `GET /auth/yandex/callback` — обработка callback, создание сессии
  - ✅ `POST /auth/logout` — уничтожение сессии
  - ✅ [`src/routes/auth.routes.js`](nutritrack/src/routes/auth.routes.js) и [`src/controllers/auth.controller.js`](nutritrack/src/controllers/auth.controller.js)

- [x] **M2.3** Реализовать auth middleware
  - ✅ [`src/middleware/auth.js`](nutritrack/src/middleware/auth.js) — `populateUser` middleware (читает `req.session.userId`, подставляет `req.user`)
  - ✅ [`src/middleware/requireAuth.js`](nutritrack/src/middleware/requireAuth.js) — проверка авторизации, редирект на `/login` для страниц, 401 JSON для API

- [x] **M2.4** Настроить session store
  - ✅ Кастомный `SqliteSessionStore` (вместо `connect-sqlite3`) — хранение сессий в SQLite ([`session.js`](nutritrack/src/config/session.js))
  - ✅ `secure: false` для dev (`config.isProduction`)
  - ✅ `httpOnly: true`, `sameSite: 'lax'`

- [ ] **M2.5** Протестировать OAuth flow
  - ❌ Требуется проверка с реальными Yandex OAuth credentials (в `.env` указаны заглушки)
  - ⚠️ Код написан корректно: логин → редирект на Яндекс → callback → создание пользователя → редирект на dashboard
  - ⚠️ Logout и сохранение сессии реализованы

---

# Milestone 3: Расчет нормы + профиль

## Задачи

- [x] **M3.1** Реализовать сервис расчета нормы
  - ✅ [`src/services/nutrition.service.js`](nutritrack/src/services/nutrition.service.js)
  - ✅ `calculateBMR(gender, weight, height, age)` — Mifflin-St Jeor
  - ✅ `calculateTDEE(bmr, activityFactor)` — умножение на коэффициент
  - ✅ `calculateTargetCalories(tdee, deficitPercent)` — вычет дефицита
  - ✅ `calculateAge(birthYear)` — вычисление возраста

- [x] **M3.2** Создать profile API
  - ✅ [`src/routes/profile.routes.js`](nutritrack/src/routes/profile.routes.js) и [`src/controllers/profile.controller.js`](nutritrack/src/controllers/profile.controller.js)
  - ✅ `GET /api/profile` — возвращает профиль + рассчитанные нормы (BMR, TDEE, target)
  - ✅ `PUT /api/profile` — обновление параметров пользователя
  - ✅ [`src/validators/profile.schema.js`](nutritrack/src/validators/profile.schema.js) — Zod схема
  - ✅ [`src/services/profile.service.js`](nutritrack/src/services/profile.service.js) — бизнес-логика профиля

- [x] **M3.3** Создать страницу профиля/настроек
  - ✅ [`src/views/pages/profile.ejs`](nutritrack/src/views/pages/profile.ejs) — форма (пол, вес, рост, год рождения, активность, дефицит)
  - ✅ Отображение BMR, TDEE, целевой нормы калорий

- [x] **M3.4** Связать фронтенд с бекендом
  - ✅ JS загрузка профиля при открытии страницы (inline в `profile.ejs`)
  - ✅ JS отправка формы сохранения через `api.put('/api/profile', data)`
  - ✅ Toast-уведомление об успешном сохранении

---

# Milestone 4: Анализ фото (OpenRouter)

## Задачи

- [x] **M4.1** Настроить multer
  - ✅ [`src/middleware/upload.js`](nutritrack/src/middleware/upload.js)
  - ✅ max 5MB, только JPG/PNG/WEBP
  - ✅ Хранение во временную папку `uploads/` (добавлено в `.gitignore`)

- [x] **M4.2** Реализовать сервис OpenRouter
  - ✅ [`src/services/openrouter.service.js`](nutritrack/src/services/openrouter.service.js)
  - ✅ `analyzeImage(imagePath)` — чтение файла, конвертация в Base64
  - ✅ POST запрос к `https://openrouter.ai/api/v1/chat/completions`
  - ✅ Системный промпт (строгий JSON)
  - ✅ Парсинг и валидация JSON-ответа (`parseResponse`)
  - ✅ Обработка ошибок: таймауты, невалидный JSON, ошибки API (429, 5xx)

- [x] **M4.3** Реализовать кеширование изображений
  - ✅ [`src/utils/hash.js`](nutritrack/src/utils/hash.js) — SHA-256 хеш файла
  - ✅ Таблица `analysis_cache` в schema
  - ✅ Перед запросом к OpenRouter проверка кеша по хешу ([`food.controller.js`](nutritrack/src/controllers/food.controller.js))
  - ✅ При успешном ответе сохранение в кеш

- [x] **M4.4** Создать API endpoint для анализа
  - ✅ `POST /api/food/analyze` — загрузка фото → анализ → возврат результата
  - ✅ [`src/routes/food.routes.js`](nutritrack/src/routes/food.routes.js) и [`src/controllers/food.controller.js`](nutritrack/src/controllers/food.controller.js)
  - ✅ При ошибке — проброс в error handler (возвращает JSON с `{ error: "..." }`)
  - ⚠️ Флаг `manualInput: true` явно не возвращается, но на фронтенде (`photo-upload.js`) при ошибке/низкой точности показывается toast с предложением ручного ввода

- [x] **M4.5** Создать виджет загрузки фото
  - ✅ [`src/views/partials/photo-upload.ejs`](nutritrack/src/views/partials/photo-upload.ejs)
  - ✅ Click-to-upload (кнопка выбора файла)
  - ✅ Preview изображения
  - ✅ Отображение результата (название продукта, КБЖУ на 100г, уровень confidence)
  - ✅ Поле для ввода веса порции
  - ✅ Кнопка "Добавить в дневник" (+ добавление записи через API)
  - ✅ [`public/js/photo-upload.js`](nutritrack/public/js/photo-upload.js) — логика загрузки, отправки, обработки ответа

- [x] **M4.6** Rate limiting
  - ✅ [`src/middleware/rateLimit.js`](nutritrack/src/middleware/rateLimit.js)
  - ✅ `express-rate-limit` для `/api/food/analyze` — 10 запросов/час на пользователя (или по IP)
  - ✅ Глобальный лимит: 100 запросов/час
  - ✅ Подключен к маршруту анализа

- [x] **M4.7** Очистка временных файлов
  - ✅ Удаление временного файла из `uploads/` после анализа (в блоке `finally` через `fs.unlink`)
  - ✅ Очистка также при ошибках
