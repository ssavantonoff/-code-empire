import { missingServerCapacity, staffOffer } from '../game/earlyActions.js';

export const formatAmount = value => Math.round(value).toLocaleString('ru-RU');

export function cashReason(state, price = 0) {
  return state.money < price ? `Недостаточно денег. Требуется ${formatAmount(price)} ₽.` : '';
}

export function serverReason(state, users = 0) {
  const missing = users ? missingServerCapacity(state, users) : 0;
  return missing ? `Для роста на ${formatAmount(users)} пользователей не хватает мест на серверах: ${formatAmount(missing)}.` : '';
}

export function hireReasons(state, role, expectedCount) {
  const offer = staffOffer(state, role);
  if (!offer || offer.count !== expectedCount) return ['Состав команды изменился.'];
  return [
    offer.requiredReputation && `Требуется ${offer.requiredReputation}% репутации.`,
    offer.full && 'Нет свободных мест в команде.',
    cashReason(state, offer.price),
  ];
}

export function setActionAvailability(button, ...requirements) {
  const reason = requirements.filter(Boolean).join(' ');
  button.disabled = Boolean(reason);
  if (button.title !== reason) button.title = reason;
  let note = button.nextElementSibling;
  if (!note?.classList.contains('action-reason')) {
    if (!reason) return;
    note = button.ownerDocument.createElement('small');
    note.className = 'action-reason';
    button.after(note);
  }
  if (note.textContent !== reason) note.textContent = reason;
  note.hidden = !reason;
}
