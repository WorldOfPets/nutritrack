document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  const date = window.DAY_DATE || today;
  const isDayPage = !!window.DAY_DATE;

  // Load entries and progress
  loadDayData(date);

  // Manual entry modal
  const modal = document.getElementById('manual-entry-modal');
  const manualBtn = document.getElementById('manual-entry-btn');
  const closeBtn = document.getElementById('close-manual-modal');
  const addBtn = document.getElementById('add-entry-btn');

  if (manualBtn) {
    manualBtn.addEventListener('click', () => modal?.classList.remove('hidden'));
  }
  if (addBtn) {
    addBtn.addEventListener('click', () => modal?.classList.remove('hidden'));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal?.classList.add('hidden'));
  }

  // Manual entry form
  const manualForm = document.getElementById('manual-entry-form');
  if (manualForm) {
    manualForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);

      const data = {
        foodName: formData.get('foodName'),
        weightG: parseFloat(formData.get('weightG')),
        kcalPer100g: parseFloat(formData.get('kcalPer100g')),
        proteinPer100g: parseFloat(formData.get('proteinPer100g')),
        carbsPer100g: parseFloat(formData.get('carbsPer100g')),
        fatPer100g: parseFloat(formData.get('fatPer100g')),
        logDate: isDayPage ? date : today,
        source: 'manual',
      };

      try {
        await api.post('/api/log', data);
        showToast('Запись добавлена!', 'success');
        e.target.reset();
        modal?.classList.add('hidden');
        loadDayData(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    });
  }

  // Delete entry handler (delegated)
  document.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.delete-entry-btn');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      if (!confirm('Удалить запись?')) return;
      try {
        await api.del('/api/log/' + id);
        showToast('Запись удалена', 'success');
        loadDayData(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    }
  });
});

async function loadDayData(date) {
  try {
    const data = await api.get('/api/log/' + date);

    // Render progress bars
    const progressContainer = document.getElementById('progress-bars');
    if (progressContainer) {
      // Load user profile to get targets
      const profile = await api.get('/api/profile');

      if (profile.norms) {
        const targetKcal = profile.norms.targetKcal;
        // Approximate targets: 30% protein (4 kcal/g), 50% carbs (4 kcal/g), 20% fat (9 kcal/g)
        const targetProtein = Math.round((targetKcal * 0.3) / 4);
        const targetFat = Math.round((targetKcal * 0.2) / 9);
        const targetCarbs = Math.round((targetKcal * 0.5) / 4);

        const totals = data.totals || { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };

        // Build progress bars with pure JS
        const percent = (current, target) => target > 0 ? Math.min((current / target) * 100, 100) : 0;

        progressContainer.innerHTML = [
          progressBarHtml('Калории', totals.kcal, targetKcal, 'ккал', 'bg-emerald-500', percent),
          progressBarHtml('Белки', totals.proteinG, targetProtein, 'г', 'bg-blue-500', percent),
          progressBarHtml('Жиры', totals.fatG, targetFat, 'г', 'bg-yellow-500', percent),
          progressBarHtml('Углеводы', totals.carbsG, targetCarbs, 'г', 'bg-orange-500', percent),
        ].join('');
      } else {
        progressContainer.innerHTML = '<p class="text-gray-400 text-sm">Заполните параметры в профиле, чтобы увидеть прогресс</p>';
      }
    }

    // Render entries
    const entriesList = document.getElementById('entries-list');
    if (entriesList) {
      if (data.entries && data.entries.length > 0) {
        entriesList.innerHTML = data.entries.map(entry => `
          <div class="bg-white rounded-lg border border-gray-200 p-4 mb-3" data-entry-id="${entry.id}">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h4 class="font-semibold text-gray-800">${escapeHtml(entry.foodName)}</h4>
                <p class="text-sm text-gray-500">${entry.weightG}г — ${Math.round(entry.kcal)} ккал</p>
              </div>
              <div class="flex gap-2">
                <button class="text-red-500 hover:text-red-700 text-sm delete-entry-btn" data-id="${entry.id}">✕</button>
              </div>
            </div>
            <div class="flex gap-4 mt-2 text-xs text-gray-500">
              <span>Б: ${entry.proteinG}г</span>
              <span>Ж: ${entry.fatG}г</span>
              <span>У: ${entry.carbsG}г</span>
              <span class="text-gray-400">${entry.source === 'ai' ? '🤖 AI' : '✏️ Ручной'}</span>
            </div>
          </div>
        `).join('');
      } else {
        entriesList.innerHTML = '<p class="text-gray-400 text-sm">Нет записей за этот день</p>';
      }
    }
  } catch (err) {
    console.error('Failed to load day data:', err);
    const el = document.getElementById('entries-list');
    if (el) el.innerHTML = '<p class="text-red-500 text-sm">Ошибка загрузки данных</p>';
  }
}

function progressBarHtml(label, current, target, unit, color, percentFn) {
  const pct = percentFn(current, target);
  return `
    <div class="mb-3">
      <div class="flex justify-between text-sm mb-1">
        <span class="font-medium">${label}</span>
        <span>${Math.round(current)} / ${Math.round(target)} ${unit}</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div class="h-full rounded-full transition-all duration-500 ${color}" style="width: ${pct}%"></div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
