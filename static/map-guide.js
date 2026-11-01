(() => {
  const map = document.getElementById('mapContainer');
  const markers = [...map.querySelectorAll('.hotspot')];
  const closeAll = () => {
    markers.forEach(marker => {
      marker.classList.remove('active');
      marker.querySelector('.marker').setAttribute('aria-expanded', 'false');
    });
  };
  const positionPopup = () => {
    markers.forEach(marker => {
      const active = marker.classList.contains('active');
      marker.querySelector('.marker').setAttribute('aria-expanded', String(active));
      if (!active) return;
      const popup = marker.querySelector('.popup');
      Object.assign(popup.style, { marginLeft: '0px', marginTop: '0px', top: '-10px', transform: 'translate(-50%, -100%)' });
      const bounds = map.getBoundingClientRect();
      let rect = popup.getBoundingClientRect();
      if (rect.top < bounds.top + 8) {
        popup.style.top = 'calc(100% + 8px)';
        popup.style.transform = 'translate(-50%, 0)';
        rect = popup.getBoundingClientRect();
      }
      const shiftX = Math.max(bounds.left + 8 - rect.left, Math.min(0, bounds.right - 8 - rect.right));
      const shiftY = Math.max(bounds.top + 8 - rect.top, Math.min(0, bounds.bottom - 8 - rect.bottom));
      popup.style.marginLeft = `${shiftX}px`;
      popup.style.marginTop = `${shiftY}px`;
    });
  };
  map.addEventListener('click', event => {
    if (event.target.closest('.popup-close') || !event.target.closest('.hotspot')) closeAll();
    requestAnimationFrame(positionPopup);
  });
  map.addEventListener('load', positionPopup, true);
  map.addEventListener('maptransform', positionPopup);
  new ResizeObserver(() => initializeMap()).observe(map);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeAll(); });
  const categoryButtons = [...map.querySelectorAll('[data-filter]')];
  const weatherButtons = [...map.querySelectorAll('.weather-filters [data-weather]')];
  let selectedWeather = 'all';
  const matchesWeather = marker => {
    const weather = (marker.dataset.weather || '').split('/').map(value => value.trim()).filter(Boolean);
    return selectedWeather === 'all' || weather.length === 0 || weather.includes(selectedWeather);
  };
  const applyFilters = () => {
    const categories = new Set(categoryButtons.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.dataset.filter));
    markers.forEach(marker => {
      marker.hidden = !categories.has(marker.dataset.type) || !matchesWeather(marker);
      if (marker.hidden) {
        marker.classList.remove('active');
        marker.querySelector('.marker').setAttribute('aria-expanded', 'false');
      }
    });
    categoryButtons.forEach(button => {
      button.querySelector('span').textContent = markers.filter(marker => marker.dataset.type === button.dataset.filter && matchesWeather(marker)).length;
    });
  };
  categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
      const visible = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(visible));
      applyFilters();
    });
  });
  weatherButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedWeather = button.dataset.weather;
      weatherButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      applyFilters();
    });
  });
  applyFilters();
  const filters = map.querySelector('.map-filters');
  ['mousedown', 'touchstart', 'touchmove', 'wheel', 'click'].forEach(type => {
    filters.addEventListener(type, event => event.stopPropagation(), { passive: true });
  });
  Promise.all(['navbar', 'footer'].map(async name => {
    const response = await fetch(`./${name}.html`);
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    document.getElementById(`${name}-container`).innerHTML = await response.text();
  })).then(() => {
    document.getElementById(document.body.dataset.page)?.classList.add('active');
  }).catch(error => console.error('页面导航加载失败:', error));
})();
