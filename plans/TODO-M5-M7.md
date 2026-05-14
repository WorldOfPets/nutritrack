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
  - ✅ [`public/js/dashboard.js`](nutritrack/public/js/dashboard.js) — загрузка данных, рендер прогресс-баров, добавление/удаление записей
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
  - ⚠️ **Удаление** записей — реализовано через кнопку ✕ в `dashboard.js`
  - ❌ **Редактирование** (вес, название) — кнопка ✎ есть в шаблоне `food-entry.ejs`, но на дашборде записи рендерятся без кнопки редактирования, и JS-обработчик редактирования не реализован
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
  - ❌ **НЕ создан** `src/views/partials/friend-card.ejs` (карточки рендерятся через JS в `friends.js`)
  - ✅ [`public/js/friends.js`](nutritrack/public/js/friends.js) — поиск, отправка запросов, управление

- [x] **M6.4** Публичный профиль
  - ✅ [`src/views/pages/public-profile.ejs`](nutritrack/src/views/pages/public-profile.ejs)
  - ✅ Отображение: аватар, имя, количество дней ведения дневника
  - ✅ Если пользователь разрешил (`public` или `friends`) — агрегированные БЖУ за неделю
  - ✅ Если профиль скрыт (`private`) — показать "Пользователь скрыл профиль"
  - ❌ **Нет кнопки** "Добавить в друзья" (если не друзья)
  - ❌ **Нет кнопки** "Удалить из друзей" (если друзья)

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
  - ❌ **Нет CSRF защиты**
  - ✅ `uploads/` не доступен через `express.static` (статически отдается только `public/`)

- [ ] **M7.3** GDPR Compliance
  - ❌ **Не реализован** экспорт данных пользователя (JSON всех записей)
  - ❌ **Не реализовано** удаление аккаунта (каскадное удаление всех данных пользователя)
  - ❌ **Нет кнопок** экспорта/удаления на странице профиля

- [ ] **M7.4** Cron/очистка
  - ❌ **Не реализована** периодическая очистка `uploads/`
  - ❌ **Не установлен** `node-cron` (нет в зависимостях)
  - ❌ **Не реализована** очистка старых записей `analysis_cache`
  - ⚠️ Очистка только принудительная (после каждого анализа удаляется конкретный файл)

- [x] **M7.5** Мониторинг и логирование
  - ✅ Winston настроен с разными уровнями (debug, info, warn, error)
  - ⚠️ Логирование запросов к OpenRouter — частично (ошибки логируются, но не все успешные запросы с токенами/cost)
  - ✅ Логирование ошибок валидации и авторизации
  - ✅ Ротация лог-файлов (max 5MB, 5 файлов)

- [x] **M7.6** UI/UX улучшения
  - ✅ Анимация загрузки при анализе фото ("Анализируем... ⏳")
  - ✅ Toast-уведомления об успехе/ошибке операций ([`toast.ejs`](nutritrack/src/views/partials/toast.ejs))
  - ✅ Адаптивный дизайн (Tailwind responsive classes)
  - ❌ **Нет** favicon и meta-тегов (кроме viewport и charset)

- [ ] **M7.7** Финальное тестирование
  - ❌ Не проведено end-to-end тестирование
  - ❌ Не проверена обработка ошибок на каждом API-маршруте
  - ❌ Не проверен rate limiting
  - ❌ Не проверена работа без JavaScript

- [ ] **M7.8** Документация
  - ❌ **Нет** `README.md` с описанием проекта, установки, настройки
  - ❌ **Не документированы** API-эндпоинты
  - ✅ `.env.example` с комментариями — есть
