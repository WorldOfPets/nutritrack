const express = require('express');
const fs = require('fs');
const path = require('path');
const config = require('../config/index');
const logger = require('../utils/logger');

/**
 * Admin dashboard for NutriTrack.
 * Provides a web UI to view and manage database records.
 * Uses Express + EJS + Drizzle ORM.
 */

const ADMIN_USER = config.admin.email;
const ADMIN_PASS = config.admin.password;

const TABLE_LABELS = {
  users: 'Пользователи',
  foodLogs: 'Записи питания',
  friends: 'Друзья',
  analysisCache: 'Кэш анализа',
  workouts: 'Тренировки',
  stepsLogs: 'Шаги',
};

/**
 * Render a view inside the admin layout HTML wrapper.
 */
function renderAdmin(req, res, bodyHtml) {
  const email = req.adminUser ? req.adminUser.email : 'admin';
  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin — NutriTrack</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    .admin-table th { background:#f3f4f6; text-align:left; padding:8px 16px; font-size:14px; font-weight:600; color:#374151; border-bottom:1px solid #e5e7eb; }
    .admin-table td { padding:8px 16px; font-size:14px; color:#4b5563; border-bottom:1px solid #f3f4f6; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .admin-table tr:hover td { background:#f9fafb; }
  </style>
</head>
<body class="bg-gray-50 min-h-screen" style="margin:0;font-family:system-ui,-apple-system,sans-serif;">
  <nav style="background:white;border-bottom:1px solid #e5e7eb;box-shadow:0 1px 2px rgba(0,0,0,0.05);">
    <div style="max-width:1280px;margin:0 auto;padding:0 16px;height:56px;display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:12px;">
        <a href="/admin" style="font-size:18px;font-weight:700;color:#059669;text-decoration:none;">NutriTrack Admin</a>
        <span style="font-size:12px;color:#9ca3af;background:#f3f4f6;padding:2px 8px;border-radius:4px;">v1</span>
      </div>
      <span style="font-size:14px;color:#6b7280;">${email}</span>
    </div>
  </nav>
  <main style="max-width:1280px;margin:0 auto;padding:24px 16px;">
    ${bodyHtml}
  </main>
</body>
</html>`;
  res.type('html').send(html);
}

function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const base64 = authHeader.split(' ')[1];
    const decoded = Buffer.from(base64, 'base64').toString('utf-8');
    const [email, password] = decoded.split(':');
    if (email === ADMIN_USER && password === ADMIN_PASS) {
      req.adminUser = { email, role: 'admin' };
      return next();
    }
  }
  res.setHeader('WWW-Authenticate', 'Basic realm="NutriTrack Admin"');
  renderAdmin(req, res, `
    <div style="max-width:400px;margin:60px auto;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">🔐</div>
      <h1 style="font-size:20px;font-weight:700;margin-bottom:8px;">NutriTrack Admin</h1>
      <p style="color:#6b7280;font-size:14px;margin-bottom:24px;">Для доступа нужна авторизация</p>
      <p style="color:#9ca3af;font-size:13px;">Введите логин и пароль администратора</p>
    </div>
  `);
}

function createAdminRouter() {
  const router = express.Router();
  const schema = require('../db/schema');
  const { getDb, persistDatabase } = require('../config/database');
  const { eq, sql } = require('drizzle-orm');

  router.use(adminAuth);

  // Dashboard
  router.get('/', async (req, res, next) => {
    try {
      const db = getDb();
      const labels = { users:'Пользователи', foodLogs:'Записи питания', friends:'Друзья', analysisCache:'Кэш анализа', workouts:'Тренировки', stepsLogs:'Шаги' };
      const icons = { users:'👤', foodLogs:'🍽', friends:'🤝', analysisCache:'⚡', workouts:'💪', stepsLogs:'👣' };
      let cards = '';
      for (const [name, table] of Object.entries(schema)) {
        const result = await db.select({ count: sql`COUNT(*)` }).from(table);
        const count = Number(result[0]?.count || 0);
        cards += `<a href="/admin/${name}" style="background:white;border-radius:12px;border:1px solid #e5e7eb;padding:16px;text-align:center;text-decoration:none;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
          <div style="font-size:32px;font-weight:700;color:#059669;margin-bottom:4px;">${count}</div>
          <div style="font-size:14px;color:#6b7280;">${labels[name]||name}</div>
        </a>`;
      }
      renderAdmin(req, res, `
        <div style="margin-bottom:24px;">
          <h1 style="font-size:22px;font-weight:700;margin-bottom:8px;">Дашборд</h1>
          <p style="color:#6b7280;font-size:14px;">Общая статистика по базе данных</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;margin-bottom:32px;">${cards}</div>
        <div style="background:white;border-radius:12px;border:1px solid #e5e7eb;padding:24px;">
          <h2 style="font-size:18px;font-weight:600;margin-bottom:16px;">Таблицы</h2>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${Object.entries(icons).map(([key, icon]) => `
              <a href="/admin/${key}" style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:8px;text-decoration:none;color:inherit;">
                <span style="font-size:24px;">${icon}</span>
                <div><div style="font-weight:500;">${icon} ${labels[key]}</div>
                <div style="font-size:12px;color:#9ca3af;">... записей</div></div>
              </a>
            `).join('')}
          </div>
        </div>
      `);
    } catch (err) { next(err); }
  });

  // Table listing
  router.get('/:table', async (req, res, next) => {
    try {
      const db = getDb();
      const tableName = req.params.table;
      const table = schema[tableName];
      if (!table) return res.status(404).send('Table not found');

      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = parseInt(req.query.offset) || 0;
      const rows = await db.select().from(table).limit(limit).offset(offset);
      const countResult = await db.select({ count: sql`COUNT(*)` }).from(table);
      const total = Number(countResult[0]?.count || 0);
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

      let tableHtml = '';
      for (const row of rows) {
        tableHtml += '<tr>';
        for (const col of columns) {
          let val = row[col];
          if (col === 'id') val = `<a href="/admin/${tableName}/${val}" style="color:#059669;">${val}</a>`;
          else if (val === null || val === undefined) val = '<span style="color:#d1d5db;">—</span>';
          else if (typeof val === 'object') val = JSON.stringify(val).substring(0, 50) + '…';
          tableHtml += `<td>${val}</td>`;
        }
        tableHtml += `<td><a href="/admin/${tableName}/${row.id}" style="color:#2563eb;">Просмотр</a></td></tr>`;
      }

      const from = rows.length > 0 ? offset + 1 : 0;
      const to = Math.min(offset + limit, total);
      const prevLink = offset > 0 ? `<a href="/admin/${tableName}?limit=${limit}&offset=${Math.max(0,offset-limit)}" style="padding:4px 12px;border:1px solid #d1d5db;border-radius:6px;text-decoration:none;color:#374151;">← Пред.</a>` : '';
      const nextLink = offset + limit < total ? `<a href="/admin/${tableName}?limit=${limit}&offset=${offset+limit}" style="padding:4px 12px;border:1px solid #d1d5db;border-radius:6px;text-decoration:none;color:#374151;">След. →</a>` : '';

      renderAdmin(req, res, `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;">
          <div><a href="/admin" style="color:#059669;font-size:14px;">&larr; Назад</a>
          <h1 style="font-size:22px;font-weight:700;margin-top:4px;">${TABLE_LABELS[tableName]||tableName}</h1>
          <p style="color:#6b7280;font-size:14px;">Всего: ${total} записей</p></div>
          <div style="display:flex;gap:8px;">${prevLink}${nextLink}</div>
        </div>
        <div style="background:white;border-radius:12px;border:1px solid #e5e7eb;overflow-x:auto;">
          <table class="admin-table" style="width:100%;border-collapse:collapse;">
            <thead><tr>${columns.map(c => `<th>${c}</th>`).join('')}<th style="padding:8px 16px;font-size:14px;font-weight:600;color:#374151;border-bottom:1px solid #e5e7eb;">Действия</th></tr></thead>
            <tbody>${tableHtml || '<tr><td colspan="'+(columns.length+1)+'" style="padding:32px;text-align:center;color:#9ca3af;">Нет записей</td></tr>'}</tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:14px;color:#6b7280;">
          <span>Показаны ${from}–${to} из ${total}</span>
          <div style="display:flex;gap:8px;">${prevLink}${nextLink}</div>
        </div>
      `);
    } catch (err) { next(err); }
  });

  // Record detail
  router.get('/:table/:id', async (req, res, next) => {
    try {
      const db = getDb();
      const tableName = req.params.table;
      const table = schema[tableName];
      if (!table) return res.status(404).send('Table not found');

      const id = parseInt(req.params.id);
      const result = await db.select().from(table).where(eq(table.id, id)).limit(1);
      if (result.length === 0) return res.status(404).send('Record not found');

      const record = result[0];
      let fields = '';
      for (const [key, value] of Object.entries(record)) {
        let val = value === null || value === undefined ? '<span style="color:#9ca3af;">null</span>' : String(value);
        if (typeof value === 'object' && value !== null) val = `<pre style="font-size:12px;background:#f9fafb;padding:8px;border-radius:4px;">${JSON.stringify(value, null, 2)}</pre>`;
        fields += `<div style="${key === 'id' ? 'grid-column:1/-1;background:#f9fafb;border-radius:8px;padding:12px;' : ''}">
          <div style="font-size:11px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;">${key}</div>
          <div style="margin-top:4px;font-size:14px;color:#111827;word-break:break-all;">${val}</div>
        </div>`;
      }

      renderAdmin(req, res, `
        <div style="margin-bottom:24px;">
          <a href="/admin/${tableName}" style="color:#059669;font-size:14px;">&larr; Назад к списку</a>
          <h1 style="font-size:22px;font-weight:700;margin-top:4px;">${TABLE_LABELS[tableName]||tableName} — запись #${id}</h1>
        </div>
        <div style="background:white;border-radius:12px;border:1px solid #e5e7eb;padding:24px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">${fields}</div>
        </div>
        <div style="margin-top:24px;display:flex;gap:12px;">
          <a href="/admin/${tableName}" style="background:#f3f4f6;color:#4b5563;padding:8px 16px;border-radius:8px;text-decoration:none;font-size:14px;">&larr; Назад к списку</a>
          <form action="/admin/${tableName}/${id}/delete" method="POST" onsubmit="return confirm('Удалить запись #${id}?')">
            <button type="submit" style="background:#fee2e2;color:#dc2626;padding:8px 16px;border-radius:8px;border:none;font-size:14px;cursor:pointer;">🗑 Удалить</button>
          </form>
        </div>
      `);
    } catch (err) { next(err); }
  });

  // Delete
  router.post('/:table/:id/delete', async (req, res, next) => {
    try {
      const db = getDb();
      const tableName = req.params.table;
      const table = schema[tableName];
      if (!table) return res.status(404).send('Table not found');

      const id = parseInt(req.params.id);
      await db.delete(table).where(eq(table.id, id));
      persistDatabase();
      res.redirect(`/admin/${tableName}`);
    } catch (err) { next(err); }
  });

  logger.info(`Admin dashboard ready at ${config.admin.path}`);
  return router;
}

module.exports = { createAdminRouter };
