let currentDate = new Date();
const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                     'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

document.addEventListener('DOMContentLoaded', () => {
  renderCalendar();
  document.getElementById('prev-month').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('next-month').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
  });

  // Close popup
  document.getElementById('close-popup')?.addEventListener('click', () => {
    document.getElementById('day-popup')?.classList.add('hidden');
  });
  document.getElementById('day-popup')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.add('hidden');
    }
  });
});

async function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  document.getElementById('month-label').textContent = `${monthNames[month]} ${year}`;

  // Get first day of month (0 = Monday, 6 = Sunday)
  const firstDay = new Date(year, month, 1);
  const startDay = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Fetch monthly summary data
  let monthData = [];
  try {
    const data = await api.get(`/api/exercise/monthly/${year}/${month + 1}`);
    monthData = data.days || [];
  } catch (err) {
    console.error('Failed to load monthly data:', err);
  }

  const grid = document.getElementById('calendar-grid');
  grid.innerHTML = '';

  // Empty cells before first day
  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement('div');
    empty.className = '';
    grid.appendChild(empty);
  }

  // Day cells
  const todayStr = new Date().toISOString().split('T')[0];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const dayInfo = monthData.find(d => d.date === dateStr);

    const cell = createDayCell(day, dateStr, isToday, dayInfo);
    grid.appendChild(cell);
  }
}

function createDayCell(day, dateStr, isToday, dayInfo) {
  const cell = document.createElement('div');
  cell.className = 'relative text-center py-2 sm:py-3 rounded-lg transition cursor-pointer border';

  const hasFood = dayInfo?.food?.entryCount > 0;
  const hasWorkout = dayInfo?.workout?.count > 0;
  const hasSteps = dayInfo?.steps?.steps > 0;

  // Color coding based on data
  if (isToday) {
    cell.className += ' bg-emerald-50 border-emerald-300 font-bold text-emerald-700';
  } else if (hasFood && hasWorkout && hasSteps) {
    cell.className += ' bg-indigo-50 border-indigo-200 text-gray-700';
  } else if (hasFood && hasWorkout) {
    cell.className += ' bg-orange-50 border-orange-200 text-gray-700';
  } else if (hasFood) {
    cell.className += ' bg-emerald-50 border-emerald-200 text-gray-700';
  } else if (hasWorkout) {
    cell.className += ' bg-orange-50 border-orange-200 text-gray-600';
  } else if (hasSteps) {
    cell.className += ' bg-blue-50 border-blue-200 text-gray-600';
  } else {
    cell.className += ' border-gray-100 text-gray-400 hover:border-gray-300 hover:bg-gray-50';
  }

  // Day number
  const dayNum = document.createElement('div');
  dayNum.className = 'text-sm sm:text-base leading-tight';
  dayNum.textContent = day;
  cell.appendChild(dayNum);

  // Mini indicators
  if (hasFood || hasWorkout || hasSteps) {
    const indicators = document.createElement('div');
    indicators.className = 'flex items-center justify-center gap-0.5 mt-1';

    if (hasFood) {
      const dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500';
      dot.title = dayInfo.food.entryCount > 0 ? `${dayInfo.food.kcal} ккал` : 'Еда';
      indicators.appendChild(dot);
    }
    if (hasWorkout) {
      const dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-orange-500';
      dot.title = `${dayInfo.workout.kcal} ккал`;
      indicators.appendChild(dot);
    }
    if (hasSteps) {
      const dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-blue-500';
      dot.title = `${dayInfo.steps.steps} шагов`;
      indicators.appendChild(dot);
    }

    cell.appendChild(indicators);

    // Mini kcal text
    if (dayInfo?.food?.kcal) {
      const kcalText = document.createElement('div');
      kcalText.className = 'text-[10px] sm:text-xs text-gray-400 leading-none mt-0.5';
      kcalText.textContent = `${dayInfo.food.kcal}`;
      cell.appendChild(kcalText);
    }
  }

  // Click handlers
  if (dateStr) {
    cell.addEventListener('click', (e) => {
      // On mobile, show popup first; on desktop, go directly
      if (window.innerWidth < 640 && dayInfo) {
        showDayPopup(dateStr, dayInfo);
      } else if (dayInfo) {
        showDayPopup(dateStr, dayInfo);
      } else {
        window.location.href = `/calendar/${dateStr}`;
      }
    });

    // Double click goes directly
    cell.addEventListener('dblclick', () => {
      window.location.href = `/calendar/${dateStr}`;
    });
  }

  return cell;
}

function showDayPopup(dateStr, dayInfo) {
  const popup = document.getElementById('day-popup');
  const popupDate = document.getElementById('popup-date');
  const popupContent = document.getElementById('popup-content');
  const goBtn = document.getElementById('popup-go-day');

  // Format date
  const d = new Date(dateStr + 'T12:00:00');
  popupDate.textContent = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

  let html = '';

  if (dayInfo?.food) {
    const f = dayInfo.food;
    html += `
      <div class="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
        <div class="text-xs text-emerald-600 font-medium mb-1">🍽 Питание</div>
        <div class="flex justify-between text-sm">
          <span>${f.entryCount} записей</span>
          <span class="font-bold">${f.kcal} ккал</span>
        </div>
        <div class="flex gap-3 text-xs text-gray-500 mt-1">
          <span>Б: ${f.proteinG}г</span>
          <span>Ж: ${f.fatG}г</span>
          <span>У: ${f.carbsG}г</span>
        </div>
      </div>
    `;
  }

  if (dayInfo?.workout) {
    const w = dayInfo.workout;
    html += `
      <div class="bg-orange-50 rounded-lg p-3 border border-orange-100">
        <div class="text-xs text-orange-600 font-medium mb-1">💪 Тренировки</div>
        <div class="flex justify-between text-sm">
          <span>${w.count} тренировок</span>
          <span class="font-bold text-orange-600">-${w.kcal} ккал</span>
        </div>
      </div>
    `;
  }

  if (dayInfo?.steps) {
    const s = dayInfo.steps;
    html += `
      <div class="bg-blue-50 rounded-lg p-3 border border-blue-100">
        <div class="text-xs text-blue-600 font-medium mb-1">👣 Шаги</div>
        <div class="flex justify-between text-sm">
          <span>${s.steps.toLocaleString()} шагов</span>
          <span class="font-bold text-blue-600">-${s.kcal} ккал</span>
        </div>
      </div>
    `;
  }

  if (!html) {
    html = '<p class="text-gray-400 text-sm text-center py-4">Нет данных за этот день</p>';
  }

  popupContent.innerHTML = html;
  goBtn.onclick = () => { window.location.href = `/calendar/${dateStr}`; };
  popup.classList.remove('hidden');
  popup.classList.add('flex');
}
