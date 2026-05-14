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
});

async function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  document.getElementById('month-label').textContent = `${monthNames[month]} ${year}`;

  // Get first day of month (0 = Monday, 6 = Sunday)
  const firstDay = new Date(year, month, 1);
  const startDay = (firstDay.getDay() + 6) % 7; // Convert to Monday-based (0 = Mon)
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Fetch days with entries
  let datesWithEntries = [];
  try {
    const today = new Date().toISOString().split('T')[0];
    const firstDayStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    // Get entries for month via API
    const data = await api.get(`/api/log/${firstDayStr}`);
    if (data.entries) {
      datesWithEntries = [...new Set(data.entries.map(e => e.logDate))];
    }
  } catch (err) {
    // Fall back — fetch each day (simplified: just highlight today)
    const today = new Date().toISOString().split('T')[0];
    datesWithEntries = [today];
  }

  const grid = document.getElementById('calendar-grid');
  grid.innerHTML = '';

  // Empty cells before first day
  for (let i = 0; i < startDay; i++) {
    grid.appendChild(createDayCell(''));
  }

  // Day cells
  const todayStr = new Date().toISOString().split('T')[0];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const hasEntries = datesWithEntries.includes(dateStr);

    const cell = createDayCell(day, dateStr, isToday, hasEntries);
    grid.appendChild(cell);
  }
}

function createDayCell(day, dateStr, isToday, hasEntries) {
  const cell = document.createElement('div');
  cell.className = 'text-center py-3 rounded-lg transition';

  if (day === '') {
    cell.className = '';
    return cell;
  }

  cell.className += ' cursor-pointer';

  if (isToday) {
    cell.classList.add('bg-emerald-100', 'font-bold', 'text-emerald-700');
  } else if (hasEntries) {
    cell.classList.add('bg-green-50', 'hover:bg-green-100', 'text-gray-700');
  } else {
    cell.classList.add('hover:bg-gray-100', 'text-gray-500');
  }

  cell.textContent = day;

  if (dateStr) {
    cell.addEventListener('click', () => {
      window.location.href = `/calendar/${dateStr}`;
    });
  }

  // Dot indicator for days with entries
  if (hasEntries && !isToday) {
    const dot = document.createElement('div');
    dot.className = 'w-1.5 h-1.5 bg-emerald-500 rounded-full mx-auto mt-1';
    cell.appendChild(dot);
  }

  return cell;
}
