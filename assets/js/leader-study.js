(() => {
  const section = document.getElementById('leader-study');
  if (!section) return;
  const boxes = [...section.querySelectorAll('input[type="checkbox"]')];
  const focus = [...section.querySelectorAll('.focus-list input[type="checkbox"]')];
  const total = section.querySelector('.study-progress');
  const weekly = section.querySelector('.focus-count');
  const key = 'messi10:leader-faith:study:v1';
  const ids = new Set(boxes.map(box => box.value));

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved)) return saved;
    } catch { /* Still usable without local storage. */ }
    return [];
  }

  function render() {
    const done = boxes.filter(box => box.checked).map(box => box.value);
    total.textContent = '已完成 ' + done.length + ' / ' + boxes.length;
    if (weekly) {
      const count = focus.filter(box => box.checked).length;
      weekly.textContent = '本周 ' + count + ' / ' + focus.length;
    }
    return done;
  }

  function restore() {
    const saved = new Set(readProgress());
    boxes.forEach(box => { box.checked = saved.has(box.value); });
    render();
  }

  section.addEventListener('change', () => {
    // The two handbooks share a storage key, but their older checklists differ.
    const other = readProgress().filter(id => !ids.has(id));
    const done = render();
    try { localStorage.setItem(key, JSON.stringify([...done, ...other])); } catch { /* Session only. */ }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  restore();
})();
