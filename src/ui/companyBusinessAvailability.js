export function bindCompanyBusinessAvailability(state) {
  const panel = document.querySelector('#panel');
  const content = document.querySelector('#panel-content');
  if (!panel || !content) return;

  function priceFromButton(button) {
    const text = button.textContent || '';
    const match = text.match(/([\d\s\u00A0]+)\s*₽/);
    if (!match) return null;
    const digits = match[1].replace(/[^\d]/g, '');
    return digits ? Number(digits) : null;
  }

  function refreshBusinessAvailability() {
    if (state.stage !== 'company' || panel.classList.contains('hidden')) return;
    if (!document.querySelector('[data-company-business-nav]')?.classList.contains('active')) return;

    content.querySelectorAll('[data-play-stage]').forEach(button => {
      const price = priceFromButton(button);
      if (price == null) return;
      button.disabled = state.money < price;
    });
  }

  state.addEventListener('change', refreshBusinessAvailability);
  window.addEventListener('company-business-center-unlocked', refreshBusinessAvailability);
}
