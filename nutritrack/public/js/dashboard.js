document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  const date = window.DAY_DATE || today;
  const isDayPage = !!window.DAY_DATE;

  // Load entries and progress
  loadDayData(date);
  loadWorkouts(date);
  loadSteps(date);
  loadDeficit(date);

  // Modal helpers
  function showModal(m) {
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('flex');
  }

  function hideModal(m) {
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  // Manual entry modal
  const modal = document.getElementById('manual-entry-modal');
  const manualBtn = document.getElementById('manual-entry-btn');
  const closeBtn = document.getElementById('close-manual-modal');
  const addBtn = document.getElementById('add-entry-btn');

  if (manualBtn) {
    manualBtn.addEventListener('click', () => showModal(modal));
  }
  if (addBtn) {
    addBtn.addEventListener('click', () => showModal(modal));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => hideModal(modal));
  }

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) hideModal(modal);
  });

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
        hideModal(modal);
        loadDayData(date);
        loadDeficit(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    });
  }

  // Edit entry modal
  const editModal = document.getElementById('edit-entry-modal');
  const editCloseBtn = document.getElementById('close-edit-modal');
  const editForm = document.getElementById('edit-entry-form');

  if (editCloseBtn) {
    editCloseBtn.addEventListener('click', () => hideModal(editModal));
  }

  editModal?.addEventListener('click', (e) => {
    if (e.target === editModal) hideModal(editModal);
  });

  if (editForm) {
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const entryId = formData.get('editEntryId');

      const data = {
        foodName: formData.get('editFoodName'),
        weightG: parseFloat(formData.get('editWeightG')),
        kcalPer100g: parseFloat(formData.get('editKcalPer100g')),
        proteinPer100g: parseFloat(formData.get('editProteinPer100g')),
        carbsPer100g: parseFloat(formData.get('editCarbsPer100g')),
        fatPer100g: parseFloat(formData.get('editFatPer100g')),
        logDate: isDayPage ? date : today,
        source: 'manual',
      };

      try {
        await api.put('/api/log/' + entryId, data);
        showToast('Запись обновлена!', 'success');
        hideModal(editModal);
        loadDayData(date);
        loadDeficit(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    });
  }

  // Workout modal
  const workoutModal = document.getElementById('workout-modal');
  const addWorkoutBtn = document.getElementById('add-workout-btn');
  const closeWorkoutBtn = document.getElementById('close-workout-modal');
  const workoutForm = document.getElementById('workout-form');

  if (addWorkoutBtn) {
    addWorkoutBtn.addEventListener('click', () => showModal(workoutModal));
  }
  if (closeWorkoutBtn) {
    closeWorkoutBtn.addEventListener('click', () => hideModal(workoutModal));
  }

  workoutModal?.addEventListener('click', (e) => {
    if (e.target === workoutModal) hideModal(workoutModal);
  });

  if (workoutForm) {
    workoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);

      const data = {
        exerciseType: formData.get('exerciseType'),
        durationMinutes: parseInt(formData.get('durationMinutes')),
        kcalBurned: parseInt(formData.get('kcalBurned')),
        logDate: isDayPage ? date : today,
      };

      try {
        await api.post('/api/exercise/workout', data);
        showToast('Тренировка добавлена!', 'success');
        e.target.reset();
        hideModal(workoutModal);
        loadWorkouts(date);
        loadDeficit(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    });
  }

  // Steps
  const saveStepsBtn = document.getElementById('save-steps-btn');
  const stepsInput = document.getElementById('steps-input');

  if (saveStepsBtn) {
    saveStepsBtn.addEventListener('click', async () => {
      const steps = parseInt(stepsInput.value);
      if (!steps || steps <= 0) {
        showToast('Введите количество шагов', 'error');
        return;
      }

      try {
        await api.post('/api/exercise/steps', {
          steps,
          logDate: isDayPage ? date : today,
        });
        showToast('Шаги сохранены!', 'success');
        loadSteps(date);
        loadDeficit(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    });
  }

  // Delete/Edit handlers (delegated)
  document.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.delete-entry-btn');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      if (!confirm('Удалить запись?')) return;
      try {
        await api.del('/api/log/' + id);
        showToast('Запись удалена', 'success');
        loadDayData(date);
        loadDeficit(date);
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      }
    }

    const editBtn = e.target.closest('.edit-entry-btn');
    if (editBtn) {
      const id = editBtn.dataset.id;
      const card = editBtn.closest('[data-entry-id]');
      if (!card) return;
      const entries = document.querySelectorAll('[data-entry-id]');
      let entryData = null;
      for (const el of entries) {
        if (el.dataset.entryId === id) {
          const nameEl = el.querySelector('h4');
          const infoEl = el.querySelector('.text-sm.text-gray-500');
          const macrosEl = el.querySelector('.flex.gap-4');
          const weightG = infoEl ? parseFloat(infoEl.textContent.split('г')[0]) : 0;
          const kcal = infoEl ? parseFloat(infoEl.textContent.match(/[0-9.]+/)?.[0]) : 0;
          const foodName = nameEl ? nameEl.textContent : '';

          let proteinG = 0, fatG = 0, carbsG = 0;
          if (macrosEl) {
            const spans = macrosEl.querySelectorAll('span');
            spans.forEach(span => {
              const txt = span.textContent.trim();
              if (txt.startsWith('Б:')) proteinG = parseFloat(txt.replace('Б:', '').replace('г', '')) || 0;
              if (txt.startsWith('Ж:')) fatG = parseFloat(txt.replace('Ж:', '').replace('г', '')) || 0;
              if (txt.startsWith('У:')) carbsG = parseFloat(txt.replace('У:', '').replace('г', '')) || 0;
            });
          }

          const factor = weightG > 0 ? 100 / weightG : 1;
          entryData = {
            id,
            foodName,
            weightG,
            kcalPer100g: Math.round(kcal * factor * 10) / 10,
            proteinPer100g: Math.round(proteinG * factor * 10) / 10,
            carbsPer100g: Math.round(carbsG * factor * 10) / 10,
            fatPer100g: Math.round(fatG * factor * 10) / 10,
          };
          break;
        }
      }

      if (entryData && editModal) {
        document.getElementById('editEntryId').value = entryData.id;
        document.getElementById('editFoodName').value = entryData.foodName;
        document.getElementById('editWeightG').value = entryData.weightG;
        document.getElementById('editKcalPer100g').value = entryData.kcalPer100g;
        document.getElementById('editProteinPer100g').value = entryData.proteinPer100g;
        document.getElementById('editCarbsPer100g').value = entryData.carbsPer100g;
        document.getElementById('editFatPer100g').value = entryData.fatPer100g;
        showModal(editModal);
      }
    }

    // Delete workout
    const delWorkoutBtn = e.target.closest('.delete-workout-btn');
    if (delWorkoutBtn) {
      const id = delWorkoutBtn.dataset.id;
      if (!confirm('Удалить тренировку?')) return;
      try {
        await api.del('/api/exercise/workout/' + id);
        showToast('Тренировка удалена', 'success');
        loadWorkouts(date);
        loadDeficit(date);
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
      const profile = await api.get('/api/profile');

      if (profile.norms) {
        const targetKcal = profile.norms.targetKcal;
        const targetProtein = Math.round((targetKcal * 0.3) / 4);
        const targetFat = Math.round((targetKcal * 0.2) / 9);
        const targetCarbs = Math.round((targetKcal * 0.5) / 4);

        const totals = data.totals || { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };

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
              <div class="flex-1 min-w-0">
                <h4 class="font-semibold text-gray-800 truncate">${escapeHtml(entry.foodName)}</h4>
                <p class="text-sm text-gray-500">${entry.weightG}г — ${Math.round(entry.kcal)} ккал</p>
              </div>
              <div class="flex gap-2 flex-shrink-0">
                <button class="text-blue-500 hover:text-blue-700 text-sm edit-entry-btn" data-id="${entry.id}">✎</button>
                <button class="text-red-500 hover:text-red-700 text-sm delete-entry-btn" data-id="${entry.id}">✕</button>
              </div>
            </div>
            <div class="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
              <span>Б: ${entry.proteinG}г</span>
              <span>Ж: ${entry.fatG}г</span>
              <span>У: ${entry.carbsG}г</span>
              <span class="text-gray-400">${entry.source === 'ai' ? '🤖 AI' : '✏️'}</span>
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

async function loadWorkouts(date) {
  try {
    const data = await api.get('/api/exercise/workout/' + date);
    const list = document.getElementById('workout-list');
    const totalDiv = document.getElementById('workout-total');
    const totalKcal = document.getElementById('total-workout-kcal');

    if (data.entries && data.entries.length > 0) {
      list.innerHTML = data.entries.map(w => `
        <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
          <div>
            <span class="font-medium text-gray-800">${escapeHtml(w.exerciseType)}</span>
            <span class="text-sm text-gray-500 ml-2">${w.durationMinutes} мин</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-orange-500">-${w.kcalBurned} ккал</span>
            <button class="text-red-400 hover:text-red-600 text-xs delete-workout-btn" data-id="${w.id}">✕</button>
          </div>
        </div>
      `).join('');
      totalDiv.classList.remove('hidden');
      totalKcal.textContent = Math.round(data.totals.kcalBurned);
    } else {
      list.innerHTML = '<p class="text-gray-400 text-sm py-2">Нет тренировок за этот день</p>';
      totalDiv.classList.add('hidden');
    }
  } catch (err) {
    console.error('Failed to load workouts:', err);
  }
}

async function loadSteps(date) {
  try {
    const data = await api.get('/api/exercise/steps/' + date);
    const stepsInput = document.getElementById('steps-input');
    const stepsInfo = document.getElementById('steps-info');
    const stepsKcal = document.getElementById('steps-kcal');

    if (data.entry) {
      stepsInput.value = data.entry.steps;
      stepsInfo.classList.remove('hidden');
      stepsKcal.textContent = Math.round(data.entry.kcalBurned);
    } else {
      stepsInput.value = '';
      stepsInfo.classList.add('hidden');
    }
  } catch (err) {
    console.error('Failed to load steps:', err);
  }
}

async function loadDeficit(date) {
  try {
    const data = await api.get('/api/exercise/deficit/' + date);
    const card = document.getElementById('deficit-card');
    if (card) {
      card.classList.remove('hidden');
      document.getElementById('deficit-consumed').textContent = Math.round(data.kcalConsumed);
      document.getElementById('deficit-burned').textContent = Math.round(data.totalBurned);
      const net = data.netKcal;
      const netEl = document.getElementById('deficit-net');
      netEl.textContent = Math.round(net);
      netEl.className = 'text-xl sm:text-2xl font-bold ' + (net <= 0 ? 'text-emerald-600' : 'text-red-500');
      // Add subtitle with breakdown
      const subtitle = card.querySelector('.deficit-subtitle') || (() => {
        const s = document.createElement('p');
        s.className = 'deficit-subtitle text-xs text-gray-400 text-center mt-2';
        card.querySelector('.grid')?.after(s);
        return s;
      })();
      subtitle.textContent = `Покой: ${Math.round(data.restingBurn)} ккал · Активность: ${Math.round(data.activityBurn)} ккал`;
    }
  } catch (err) {
    console.error('Failed to load deficit:', err);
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
