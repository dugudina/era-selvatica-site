(() => {
  const form = document.querySelector('.contact-form');
  const date = form.elements.namedItem('event-date');
  const fields = [
    ['contact-name', 'Nome'],
    ['event-type', 'Tipo de evento'],
    ['event-lineup', 'Formação'],
    ['event-date', 'Data'],
    ['event-venue', 'Local'],
    ['event-city', 'Cidade'],
    ['event-setup', 'Estrutura']
  ];
  const message = form.elements.namedItem('text');
  const greeting = message.value;
  const viewport = window.visualViewport;
  const menu = document.querySelector('.site-menu');
  let visibilityFrame = 0;
  const fieldSelector = 'input:not([type="hidden"]), select';
  let tappedPosition;
  let focusedPosition;

  function keepFocusedFieldVisible() {
    visibilityFrame = 0;
    const field = focusedPosition?.field;
    if (!field || document.activeElement !== field) return;

    const viewportTop = viewport?.offsetTop ?? 0;
    const visibleTop = Math.max(viewportTop, menu.getBoundingClientRect().bottom);
    const visibleBottom = viewportTop + (viewport?.height ?? window.innerHeight);
    const bounds = field.getBoundingClientRect();
    if (visibleBottom - visibleTop < bounds.height) return;

    if (field.matches('input')) {
      inputViewport = { top: viewportTop, visibleTop, bottom: visibleBottom, height: visibleBottom - viewportTop };
    }

    const targetTop = Math.min(visibleBottom - bounds.height,
      Math.max(visibleTop, viewportTop + focusedPosition.top));
    focusedPosition.top = targetTop - viewportTop;
    const distance = bounds.top - targetTop;
    if (Math.abs(distance) >= 1) window.scrollBy({ top: distance, behavior: 'instant' });
  }

  function scheduleFieldVisibility() {
    if (!visibilityFrame) visibilityFrame = requestAnimationFrame(keepFocusedFieldVisible);
  }

  function fieldPosition(field) {
    return { field, top: field.getBoundingClientRect().top - (viewport?.offsetTop ?? 0) };
  }

  form.addEventListener('pointerdown', event => {
    const field = event.target.closest(fieldSelector) ?? event.target.closest('label')?.control;
    // Capture the position before the browser moves the page to focus the field.
    tappedPosition = field?.matches(fieldSelector) ? fieldPosition(field) : null;
    if (field && field === document.activeElement) {
      focusedPosition = tappedPosition;
      scheduleFieldVisibility();
    }
  });
  form.addEventListener('pointercancel', () => { tappedPosition = null; });
  form.addEventListener('keydown', () => { tappedPosition = null; });
  form.addEventListener('focusin', event => {
    const field = event.target;
    focusedPosition = field.matches(fieldSelector)
      ? (tappedPosition?.field === field ? tappedPosition : fieldPosition(field))
      : null;
    tappedPosition = null;
    if (focusedPosition) scheduleFieldVisibility();
  });
  window.addEventListener('resize', scheduleFieldVisibility);
  viewport?.addEventListener('resize', scheduleFieldVisibility);

  date.addEventListener('input', () => {
    date.setCustomValidity('');
    const digits = date.value.replace(/\D/g, '').slice(0, 8);
    const masked = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
    if (date.value !== masked) date.value = masked;
  });

  function validDate(value) {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;
    const [day, month, year] = value.split('/').map(Number);
    const calendarDate = new Date(0);
    calendarDate.setUTCFullYear(year, month - 1, day);
    return year > 0 && calendarDate.getUTCFullYear() === year
      && calendarDate.getUTCMonth() === month - 1 && calendarDate.getUTCDate() === day;
  }

  form.addEventListener('submit', event => {
    if (date.value && !validDate(date.value)) {
      event.preventDefault();
      date.setCustomValidity('Informe uma data válida no formato dd/mm/aaaa.');
      date.reportValidity();
      return;
    }

    const details = fields.flatMap(([id, label]) => {
      const value = form.elements.namedItem(id).value.trim();
      return value ? [label + ': ' + value] : [];
    });
    message.value = details.length ? greeting + '\n\n' + details.join('\n') : greeting;
  });
})();
