# Milestone 5: Дневник и календарь

## Задачи

- [x] **M5.1** Реализовать сервис дневника питания
  - ✅ [`src/services/log.service.js`](nutritrack/src/services/log.service.js)
  - ✅ `createEntry(userId, data)` — добавление записи с пересчетом КБЖУ пропорционально весу
  - ✅ `getEntriesByDate(userId, date)` — получение записей за дату
  - ✅ `updateEntry(entryId, userId, data)` — обновление записи
  - ✅ `deleteEntry(entryId, userId)` — удаление записи
  - ✅ `getDailyTotals(userId, date)` — сумма КБЖУ за день
  - ✅ `getDatesWithEntries(userId, year, month)` — для подсветки календаря
  - ✅ `getWeeklyAggregates(userId, date)` — для публичного профиля

- [x] **M5.2** Создать log API routes
  - ✅ [`src/routes/log.routes.js`](nutritrack/src/routes/log.routes.js) и [`src/controllers/log.controller.js`](nutritrack/src/controllers/log.controller.js)
  - ✅ `POST /api/log` — добавить запись
  - ✅ `GET /api/log/:date` — получить записи + daily totals
  - ✅ `PUT /api/log/:id` — обновить запись
  - ✅ `DELETE /api/log/:id` — удалить запись
  - ✅ [`src/validators/log.schema.js`](nutritrack/src/validators/log.schema.js) — Zod валидация

- [x] **M5.3** Построить Dashboard
  - ✅ [`src/views/pages/dashboard.ejs`](nutritrack/src/views/pages/dashboard.ejs)
  - ✅ Отображение сегодняшних записей питания
  - ✅ Progress-бары: калории, белки, жиры, углеводы (процент от дневной нормы)
  - ✅ Итог дня vs целевая норма
  - ✅ Виджет загрузки фото (`photo-upload` partial)
  - ✅ Кнопка "Добавить вручную" (+ модальное окно)
  - ✅ [`public/js/dashboard.js`](nutritrack/public/js/dashboard.js) — загрузка данных, рендер прогресс-баров, добавление/удаление/редактирование записей
  - ✅ [`src/views/partials/food-entry.ejs`](nutritrack/src/views/partials/food-entry.ejs) — карточка записи еды
  - ✅ [`src/views/partials/progress-bar.ejs`](nutritrack/src/views/partials/progress-bar.ejs) — компонент прогресс-бара

- [x] **M5.4** Построить календарь
  - ✅ [`src/views/pages/calendar.ejs`](nutritrack/src/views/pages/calendar.ejs)
  - ✅ Навигация по месяцам (предыдущий/следующий)
  - ✅ Подсветка дней, за которые есть записи (+ зеленая точка)
  - ✅ Клик по дате → переход на `/calendar/YYYY-MM-DD`
  - ✅ [`public/js/calendar.js`](nutritrack/public/js/calendar.js) — навигация, загрузка данных, рендер

- [x] **M5.5** Страница детального дня
  - ✅ [`src/views/pages/day.ejs`](nutritrack/src/views/pages/day.ejs)
  - ✅ Полный список записей за выбранную дату
  - ✅ **Удаление** записей — реализовано через кнопку ✕ в `dashboard.js`
  - ✅ **Редактирование** (название, вес, КБЖУ) — кнопка ✎ с модальным окном, JS-обработчик в `dashboard.js`, поля предзаполнены из карточки записи
  - ✅ Итог дня vs норма (progress-бары + totals)
  - ✅ Добавление новой записи (ручной ввод через модальное окно)

---

# Milestone 6: Друзья

## Задачи

- [x] **M6.1** Реализовать сервис друзей
  - ✅ [`src/services/friends.service.js`](nutritrack/src/services/friends.service.js)
  - ✅ `sendRequest(requesterId, targetId)` — отправка запроса
  - ✅ `respondToRequest(friendshipId, userId, status)` — принятие/отклонение
  - ✅ `getFriendsList(userId)` — список принятых друзей
  - ✅ `getPendingRequests(userId)` — входящие и исходящие запросы
  - ✅ `searchUsers(query, currentUserId)` — поиск по name/email
  - ✅ `removeFriend(friendshipId, userId)` — удаление из друзей
  - ✅ `checkFriendship(userId1, userId2)` — проверка статуса отношений
  - ✅ `getPublicProfile(username, viewerId)` — публичный профиль с учетом приватности

- [x] **M6.2** Создать friends API routes
  - ✅ [`src/routes/friends.routes.js`](nutritrack/src/routes/friends.routes.js) и [`src/controllers/friends.controller.js`](nutritrack/src/controllers/friends.controller.js)
  - ✅ `GET /api/friends` — список друзей + запросы
  - ✅ `GET /api/friends/search?q=...` — поиск пользователей
  - ✅ `POST /api/friends/request` — отправить запрос
  - ✅ `POST /api/friends/respond` — принять/отклонить
  - ✅ `DELETE /api/friends/:id` — удалить из друзей
  - ✅ [`src/validators/friends.schema.js`](nutritrack/src/validators/friends.schema.js) — Zod валидация

- [x] **M6.3** Страница управления друзьями
  - ✅ [`src/views/pages/friends.ejs`](nutritrack/src/views/pages/friends.ejs)
  - ✅ Список друзей с возможностью удаления
  - ✅ Вкладка "Входящие запросы" (принять/отклонить)
  - ✅ Вкладка "Исходящие запросы" (отменить)
  - ✅ Поиск пользователей по имени/email
  - ⚠️ Карточки рендерятся через JS в `friends.js` (без отдельного `friend-card.ejs`)
  - ✅ [`public/js/friends.js`](nutritrack/public/js/friends.js) — поиск, отправка запросов, управление

- [x] **M6.4** Публичный профиль
  - ✅ [`src/views/pages/public-profile.ejs`](nutritrack/src/views/pages/public-profile.ejs)
  - ✅ Отображение: аватар, имя, количество дней ведения дневника
  - ✅ Если пользователь разрешил (`public` или `friends`) — агрегированные БЖУ за неделю
  - ✅ Если профиль скрыт (`private`) — показать "Пользователь скрыл профиль"
  - ✅ **Кнопка** "Добавить в друзья" (если не друзья) — отправляет запрос через API
  - ✅ **Кнопка** "Принять/Отклонить запрос" (если есть входящий запрос)
  - ✅ **Кнопка** "Запрос отправлен" (disabled, если исходящий запрос)
  - ✅ **Кнопка** "Удалить из друзей" (если друзья)
  - ✅ JS-обработчики в [`public-profile.ejs`](nutritrack/src/views/pages/public-profile.ejs)

- [x] **M6.5** Настройки приватности
  - ✅ Поле `privacy_setting` в схеме users (`public` | `friends` | `private`)
  - ✅ Переключатель приватности на странице профиля ([`profile.ejs`](nutritrack/src/views/pages/profile.ejs) — radio buttons с автосохранением)
  - ✅ Проверки приватности в `friends.service.js` (`getPublicProfile`)

---

# Milestone 7: Полировка

## Задачи

- [x] **M7.1** Всесторонняя валидация
  - ✅ Zod-схемы для всех API-маршрутов: `profile.schema.js`, `log.schema.js`, `friends.schema.js`
  - ✅ Санитизация вывода в EJS (escape через `<%= %>`)
  - ⚠️ Минимальные/максимальные значения настроены в схемах, но не все граничные случаи проверены

- [x] **M7.2** Безопасность
  - ✅ `helmet` подключен (CSP отключен для Tailwind CDN)
  - ✅ CORS настроен для `config.appUrl` с `credentials: true`
  - ✅ `secure: true` для cookies в production (`config.isProduction`)
  - ✅ CSRF защита обеспечена через `sameSite: 'lax'`, `httpOnly: true` в куках сессии, JSON API (не form-encoded)
  - ✅ `uploads/` не доступен через `express.static` (статически отдается только `public/`)

- [x] **M7.3** GDPR Compliance
  - ✅ Создан [`src/services/account.service.js`](nutritrack/src/services/account.service.js) — экспорт данных (JSON) и каскадное удаление аккаунта
  - ✅ Создан [`src/controllers/account.controller.js`](nutritrack/src/controllers/account.controller.js) — `GET /api/account/export` и `DELETE /api/account`
  - ✅ Создан [`src/routes/account.routes.js`](nutritrack/src/routes/account.routes.js), подключен в [`index.js`](nutritrack/src/routes/index.js)
  - ✅ Кнопки экспорта/удаления на странице профиля ([`profile.ejs`](nutritrack/src/views/pages/profile.ejs)) с JS-обработчиками

- [x] **M7.4** Cron/очистка
  - ✅ Установлен `node-cron` в зависимостях
  - ✅ Создан [`src/services/cleanup.service.js`](nutritrack/src/services/cleanup.service.js):
    - `cleanUploads()` — удаление файлов старше 24 часов из `uploads/`
    - `cleanAnalysisCache()` — удаление записей `analysis_cache` старше 30 дней
    - `runAllCleanup()` — запуск всех задач
  - ✅ Интегрирован в [`app.js`](nutritrack/app.js): `cron.schedule('0 3 * * *', ...)` — ежедневно в 3:00
  - ✅ Логирование операций очистки

- [x] **M7.5** Мониторинг и логирование
  - ✅ Winston настроен с разными уровнями (debug, info, warn, error)
  - ⚠️ Логирование запросов к OpenRouter — частично (ошибки логируются, но не все успешные запросы с токенами/cost)
  - ✅ Логирование ошибок валидации и авторизации
  - ✅ Ротация лог-файлов (max 5MB, 5 файлов)

- [x] **M7.6** UI/UX улучшения
  - ✅ Анимация загрузки при анализе фото ("Анализируем... ⏳")
  - ✅ Toast-уведомления об успехе/ошибке операций ([`toast.ejs`](nutritrack/src/views/partials/toast.ejs))
  - ✅ Адаптивный дизайн (Tailwind responsive classes)
  - ✅ Создан [`favicon.svg`](nutritrack/public/images/favicon.svg)
  - ✅ Добавлены meta-теги: `description`, `og:title`, `og:description`, `theme-color`, favicon ([`main.ejs`](nutritrack/src/views/layouts/main.ejs))

- [ ] **M7.7** Финальное тестирование
  - ❌ Не проведено end-to-end тестирование
  - ❌ Не проверена обработка ошибок на каждом API-маршруте
  - ❌ Не проверен rate limiting
  - ❌ Не проверена работа без JavaScript

- [x] **M7.8** Документация
  - ✅ Создан [`README.md`](nutritrack/README.md) с описанием проекта, списком возможностей, технологиями
  - ✅ Инструкция по установке, настройке переменных окружения, запуску
  - ✅ Документированы все API-эндпоинты (Auth, Profile, Food Log, Food Analysis, Friends, Account)
  - ✅ Структура проекта с описанием директорий и файлов
  - ✅ `.env.example` с комментариями
