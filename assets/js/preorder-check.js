(() => {
  const form = document.querySelector('[data-preorder-check]');
  if (!form) return;
  const checks = [...form.querySelectorAll('input[type="checkbox"]')];
  const status = form.querySelector('[data-preorder-status]');
  const prompts = checks.map((check, index) => {
    const question = check.closest('label')?.querySelector('strong');
    if (!question) return '第' + (index + 1) + '问';
    if (!question.id) question.id = 'preorder-prompt-' + check.name;
    check.setAttribute('aria-describedby', question.id);
    return question.textContent.split('：')[0];
  });
  const countText = document.createElement('span');
  const feedback = document.createElement('span');
  status.setAttribute('aria-atomic', 'true');
  status.replaceChildren(countText, feedback);
  const update = () => {
    const pending = prompts.filter((_, index) => !checks[index].checked);
    const count = checks.length - pending.length;
    countText.textContent = `本次核对 ${count} / ${checks.length}`;
    feedback.textContent = pending.length
      ? '待核：' + pending.join('、')
      : '四问已核对，不代表符合条件。周风险、失效条件与整户最大风险仍须单独核实。';
  };
  const clear = () => { checks.forEach((check) => { check.checked = false; }); update(); };
  form.addEventListener('change', update);
  form.addEventListener('reset', () => requestAnimationFrame(clear));
  form.addEventListener('submit', (event) => event.preventDefault());
  window.addEventListener('pageshow', clear);
  clear();
})();
