let lastAnalysisResult = null;

document.addEventListener('DOMContentLoaded', () => {
  const uploadArea = document.getElementById('upload-area');
  const photoInput = document.getElementById('photo-input');
  const uploadPrompt = document.getElementById('upload-prompt');
  const uploadPreview = document.getElementById('upload-preview');
  const previewImage = document.getElementById('preview-image');
  const analysisStatus = document.getElementById('photo-analysis-status');
  const resultDiv = document.getElementById('analysis-result');

  // Click to upload
  uploadArea.addEventListener('click', () => photoInput.click());

  // Handle file selection
  photoInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Пожалуйста, загрузите JPG, PNG или WEBP файл', 'error');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Файл слишком большой. Максимум 5MB.', 'error');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImage.src = e.target.result;
      uploadPrompt.classList.add('hidden');
      uploadPreview.classList.remove('hidden');
      resultDiv.classList.add('hidden');
      analysisStatus.textContent = 'Анализируем... ⏳';
    };
    reader.readAsDataURL(file);

    // Upload and analyze
    try {
      const formData = new FormData();
      formData.append('photo', file);

      const result = await api.post('/api/food/analyze', formData);
      lastAnalysisResult = result;

      // Show result
      resultDiv.classList.remove('hidden');
      analysisStatus.textContent = '✅ Анализ завершён';

      document.getElementById('result-food-name').textContent = result.food_name;
      document.getElementById('result-kcal').textContent = `${result.kcal_per_100g} ккал`;
      document.getElementById('result-protein').textContent = `${result.protein_per_100g}г`;
      document.getElementById('result-fat').textContent = `${result.fat_per_100g}г`;
      document.getElementById('result-carbs').textContent = `${result.carbs_per_100g}г`;

      // Confidence badge
      const confidenceEl = document.getElementById('result-confidence');
      const confColors = { high: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-red-100 text-red-700' };
      const confLabels = { high: 'Высокая', medium: 'Средняя', low: 'Низкая' };
      confidenceEl.className = `text-xs px-2 py-1 rounded ${confColors[result.confidence] || 'bg-gray-100'}`;
      confidenceEl.textContent = confLabels[result.confidence] || result.confidence;

      // Enable add button
      const addBtn = document.getElementById('add-from-analysis');
      addBtn.disabled = false;

      if (result.confidence === 'low') {
        showToast('Точность анализа низкая. Пожалуйста, проверьте данные.', 'warning');
      }
    } catch (err) {
      analysisStatus.textContent = '❌ Ошибка анализа';
      showToast('Ошибка анализа: ' + err.message, 'error');
      // Show manual input fallback
      showToast('Пожалуйста, добавьте продукт вручную', 'info');
    }
  });

  // Add from analysis
  document.getElementById('add-from-analysis')?.addEventListener('click', async () => {
    if (!lastAnalysisResult) return;

    const weightInput = document.getElementById('result-weight');
    const weightG = parseFloat(weightInput.value);

    if (!weightG || weightG <= 0) {
      showToast('Укажите вес порции в граммах', 'error');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const date = window.DAY_DATE || today;

    try {
      await api.post('/api/log', {
        foodName: lastAnalysisResult.food_name,
        weightG,
        kcalPer100g: lastAnalysisResult.kcal_per_100g,
        proteinPer100g: lastAnalysisResult.protein_per_100g,
        carbsPer100g: lastAnalysisResult.carbs_per_100g,
        fatPer100g: lastAnalysisResult.fat_per_100g,
        logDate: date,
        source: 'ai',
      });

      showToast('Продукт добавлен в дневник!', 'success');
      weightInput.value = '';

      // Reload the page data
      if (typeof loadDayData === 'function') {
        loadDayData(date);
      } else {
        location.reload();
      }
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    }
  });
});
