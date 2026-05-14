document.addEventListener('DOMContentLoaded', async () => {
  await loadFriends();
  await loadRequests();

  // Search
  let searchTimeout;
  document.getElementById('friend-search').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => searchUsers(e.target.value), 300);
  });
});

function makeProfileUrl(name) {
  return '/profile/' + encodeURIComponent(name);
}

async function loadFriends() {
  try {
    const data = await api.get('/api/friends');
    const container = document.getElementById('friends-list');

    if (data.friends && data.friends.length > 0) {
      container.innerHTML = data.friends.map(f => `
        <div class="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
          <a href="${makeProfileUrl(f.name)}" class="flex items-center gap-3 flex-1 min-w-0 hover:bg-gray-50 rounded-lg px-2 py-1 -mx-2 transition">
            ${f.avatarUrl
              ? `<img src="${f.avatarUrl}" class="w-10 h-10 rounded-full flex-shrink-0">`
              : `<div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 flex-shrink-0">${(f.name || '?')[0]}</div>`
            }
            <div class="min-w-0">
              <div class="font-medium text-gray-800 truncate">${f.name}</div>
              <div class="text-xs text-gray-400">В друзьях с ${new Date(f.since).toLocaleDateString('ru-RU')}</div>
            </div>
          </a>
          <button class="text-red-500 hover:text-red-700 text-sm remove-friend-btn flex-shrink-0" data-id="${f.friendshipId}">Удалить</button>
        </div>
      `).join('');
    } else {
      container.innerHTML = '<p class="text-gray-400 text-sm">У вас пока нет друзей</p>';
    }
  } catch (err) {
    console.error('Failed to load friends:', err);
  }
}

async function loadRequests() {
  try {
    const data = await api.get('/api/friends');
    const incomingContainer = document.getElementById('incoming-requests');
    const outgoingContainer = document.getElementById('outgoing-requests');

    // Incoming
    if (data.pendingRequests?.incoming?.length > 0) {
      incomingContainer.innerHTML = `
        <h3 class="text-sm font-medium text-gray-500 mb-2">Входящие</h3>
        ${data.pendingRequests.incoming.map(r => `
          <div class="flex items-center justify-between py-2 border-b border-gray-100">
            <span>${r.requester?.name || 'Пользователь'}</span>
            <div class="flex gap-2">
              <button class="text-green-500 hover:text-green-700 text-sm accept-btn" data-id="${r.friendshipId}">✓ Принять</button>
              <button class="text-red-500 hover:text-red-700 text-sm decline-btn" data-id="${r.friendshipId}">✕ Отклонить</button>
            </div>
          </div>
        `).join('')}
      `;
    } else {
      incomingContainer.innerHTML = '<h3 class="text-sm font-medium text-gray-500 mb-2">Входящие</h3><div class="text-gray-400 text-sm">Нет входящих запросов</div>';
    }

    // Outgoing
    if (data.pendingRequests?.outgoing?.length > 0) {
      outgoingContainer.innerHTML = `
        <h3 class="text-sm font-medium text-gray-500 mb-2">Исходящие</h3>
        ${data.pendingRequests.outgoing.map(r => `
          <div class="flex items-center justify-between py-2 border-b border-gray-100">
            <span>Пользователь #${r.targetId}</span>
            <button class="text-red-500 hover:text-red-700 text-sm cancel-btn" data-id="${r.friendshipId}">Отменить</button>
          </div>
        `).join('')}
      `;
    } else {
      outgoingContainer.innerHTML = '<h3 class="text-sm font-medium text-gray-500 mb-2">Исходящие</h3><div class="text-gray-400 text-sm">Нет исходящих запросов</div>';
    }
  } catch (err) {
    console.error('Failed to load requests:', err);
  }
}

async function searchUsers(query) {
  const resultsContainer = document.getElementById('search-results');

  if (query.length < 2) {
    resultsContainer.classList.add('hidden');
    return;
  }

  try {
    const data = await api.get(`/api/friends/search?q=${encodeURIComponent(query)}`);
    resultsContainer.classList.remove('hidden');

    if (data.users && data.users.length > 0) {
      resultsContainer.innerHTML = data.users.map(u => `
        <div class="flex items-center justify-between py-2 border-b border-gray-100">
          <a href="${makeProfileUrl(u.name)}" class="flex items-center gap-2 flex-1 min-w-0 hover:bg-gray-50 rounded-lg px-1 -ml-1 transition">
            ${u.avatarUrl
              ? `<img src="${u.avatarUrl}" class="w-8 h-8 rounded-full flex-shrink-0">`
              : `<div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm flex-shrink-0">${(u.name || '?')[0]}</div>`
            }
            <span class="text-gray-800 truncate">${u.name}</span>
          </a>
          <button class="text-emerald-500 hover:text-emerald-700 text-sm send-request-btn flex-shrink-0" data-id="${u.id}">
            + В друзья
          </button>
        </div>
      `).join('');
    } else {
      resultsContainer.innerHTML = '<div class="text-gray-400 text-sm py-2">Пользователи не найдены</div>';
    }
  } catch (err) {
    console.error('Search failed:', err);
  }
}

// Event delegation for friend actions
document.addEventListener('click', async (e) => {
  // Send request
  const sendBtn = e.target.closest('.send-request-btn');
  if (sendBtn) {
    const targetId = parseInt(sendBtn.dataset.id);
    try {
      await api.post('/api/friends/request', { targetId });
      showToast('Запрос отправлен!', 'success');
      sendBtn.textContent = '✓ Отправлено';
      sendBtn.disabled = true;
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  }

  // Accept request
  const acceptBtn = e.target.closest('.accept-btn');
  if (acceptBtn) {
    const friendshipId = parseInt(acceptBtn.dataset.id);
    try {
      await api.post('/api/friends/respond', { friendshipId, status: 'accepted' });
      showToast('Запрос принят!', 'success');
      await loadFriends();
      await loadRequests();
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  }

  // Decline request
  const declineBtn = e.target.closest('.decline-btn');
  if (declineBtn) {
    const friendshipId = parseInt(declineBtn.dataset.id);
    try {
      await api.post('/api/friends/respond', { friendshipId, status: 'declined' });
      showToast('Запрос отклонён', 'info');
      await loadRequests();
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  }

  // Remove friend
  const removeBtn = e.target.closest('.remove-friend-btn');
  if (removeBtn) {
    if (!confirm('Удалить из друзей?')) return;
    try {
      await api.del(`/api/friends/${removeBtn.dataset.id}`);
      showToast('Пользователь удалён из друзей', 'info');
      await loadFriends();
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  }

  // Cancel outgoing request
  const cancelBtn = e.target.closest('.cancel-btn');
  if (cancelBtn) {
    try {
      await api.del(`/api/friends/${cancelBtn.dataset.id}`);
      showToast('Запрос отменён', 'info');
      await loadRequests();
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  }
});
