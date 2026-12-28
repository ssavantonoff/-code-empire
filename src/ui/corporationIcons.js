// The Corporation UI uses the same original 24px line art as earlier chapters.
// Rule data and old saves may supply pictographs. Treat them as keys, never
// HTML, and never write SVG or a translated icon name back into GameState.
import { freelancerIcon } from './freelancerIcons.js';
import { companyIconKey } from './companyVisualIcons.js';

const symbols = new Map(Object.entries({
  '🌍': 'globe', '🌎': 'globe', '🌏': 'globe', '🇪🇺': 'europe',
  '📍': 'pin', '🗺': 'map', '🏆': 'deal', '🏢': 'corporate', '🏠': 'home',
  '⭐': 'reputation', '☁': 'studio-cloud', '🚀': 'launch', '👤': 'junior',
  '🏪': 'small-business', '💡': 'idea', '💬': 'chat', '✓': 'check', '✕': 'close',
  '◔': 'clock', '●': 'status-dot', '📄': 'license-sale', '📜': 'license-sale',
  '📉': 'decline', '📱': 'phone', '📺': 'monitor', '🏭': 'factory',
  '🚚': 'truck', '🚛': 'truck', '📡': 'signal', '⚖': 'balance', '🔌': 'api-integration',
  '🏷': 'tag', '🏦': 'bank', '⚙': 'gear', '🔓': 'unlock', '🔗': 'link',
  '🔥': 'warning', '🧯': 'security-hole', '📢': 'marketing', '🗣': 'chat',
  '📰': 'tech-blog', '🔬': 'startup-audit', '🏋': 'office-equipment', '🧪': 'test'
}));

const paths = new Map(Object.entries({
  pin: '<path d="M19.5 10c0 5.2-7.5 11-7.5 11S4.5 15.2 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  europe: '<circle cx="12" cy="12" r="9"/><path d="m12 4 2 3-2 3-3 1 2 3 3-1 2 4m-10-6 2 1m7-5 3 1"/>',
  deal: '<path d="M8 3h7l4 4v13H5V3h3Zm6 0v5h5M8 11h7m-6 5 2 2 4-5"/>',
  home: '<path d="m2 11 10-8 10 8M5 10v11h14V10m-9 11v-7h4v7"/>',
  launch: '<path d="M8.5 12.5c2-6 6.5-9 12-9 0 5.5-3 10-9 12l-3-3ZM8 10l-3 1-2 4 5-1m6 2-1 4-4 1 1-5M6 17l-3 4"/><circle cx="16" cy="8" r="1.5"/>',
  idea: '<path d="M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7l-.5 1h-7zM9 20h6m-5 2h4"/>',
  chat: '<path d="M4 4h16v13H9l-5 4zm4 5h8m-8 4h5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  decline: '<path d="M3 19h18M4 6l6 6 3-3 7 7m-5 0h5v-5"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 5h4m-3 13h2"/>',
  factory: '<path d="M3 20V4h3l1 9 5-4v4l8-5v12zM7 17h1m4 0h1m4 0h1"/>',
  truck: '<path d="M2 5h12v10h-4m-5 0H2zm12 3h4l4 5v3h-2m-5 0h-2"/><circle cx="7" cy="16" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  signal: '<path d="M10 21h4l-2-9zM8 6a5.5 5.5 0 0 0 0 8m8-8a5.5 5.5 0 0 1 0 8M5 3a10 10 0 0 0 0 14M19 3a10 10 0 0 1 0 14"/><circle cx="12" cy="10" r="1"/>',
  balance: '<path d="M12 3v17m-4 1h8M3 7h18M6 7l-4 8h8zm12 0-4 8h8z"/>',
  bank: '<path d="m2 8 10-5 10 5zm2 12h16M6 10v7m4-7v7m4-7v7m4-7v7"/>',
  tag: '<path d="M3 4h9l9 9-8 8-10-10z"/><circle cx="8" cy="8" r="1.3"/>',
  gear: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 3v3m6.4-.4-2.1 2.1M21 12h-3m.4 6.4-2.1-2.1M12 21v-3m-6.4.4 2.1-2.1M3 12h3m-.4-6.4 2.1 2.1"/>',
  unlock: '<rect x="4" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2M11.5 14v3"/>',
  link: '<path d="m9 15 6-6m-8 4-1.6 1.6a3 3 0 0 0 4.2 4.2l3.8-3.8a3.1 3.1 0 0 0 0-4.2m3.6.2 1.6-1.6a3 3 0 0 0-4.2-4.2l-3.8 3.8a3.1 3.1 0 0 0 0 4.2"/>',
  test: '<path d="M8 3h8m-6 0v6L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3M8 15h8"/>'
}));

// Set dimensions explicitly, including for standalone overlays outside the
// illustrated stage shell. Decorative nested paths must not intercept clicks.
const base = '<svg class="ce-vector-icon corp-vector-icon" width="1em" height="1em" pointer-events="none" style="vertical-align:-.14em;flex-shrink:0"';
// Finite names and constant markup: even old/corrupt save data cannot create
// unbounded cache entries or inject markup into a label.
const cache = new Map();
const keys = new Set([...paths.keys(), ...symbols.values(),
  'wallet', 'income', 'lock', 'check', 'unchecked', 'warning', 'target',
  'team', 'generic', 'product', 'agency-partner', 'license-sale', 'automation',
  'dev1', 'laptop2', 'pm', 'servers', 'studio-cloud', 'marketing', 'industry-award',
  'security-hole', 'urgent-fix', 'big-client', 'studio-processes', 'status-dot',
  'studio-crm', 'return', 'monitor', 'repeat-client', 'coffee', 'headset']);
export function corpIcon(value) {
  const name = typeof value === 'string' ? value.replace(/\uFE0F/g, '') : '';
  const fallback = companyIconKey(name);
  const key = symbols.get(name) || (keys.has(name) ? name : keys.has(fallback) ? fallback : 'generic');
  if (cache.has(key)) return cache.get(key);
  const local = paths.get(key);
  const icon = local
    ? `${base} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${local}</svg>`
    : freelancerIcon(key).replace('<svg class="ce-vector-icon"', base);
  cache.set(key, icon);
  return icon;
}

const destinations = new Map([
  ['office', ['globe', 'Мир']], ['work', ['pin', 'Рынки']],
  ['growth', ['deal', 'Сделки']], ['team', ['corporate', 'Активы']]
]);

// Both the overview and section renderer use the same accessible, visible label.
export function setCorporationNav(button, pending = 0) {
  const tab = button.dataset.tab, destination = destinations.get(tab);
  if (!destination) return;
  const [icon, name] = destination;
  const label = tab === 'growth' && pending ? `${name} · ${pending}` : name;
  if (button.dataset.corpTab !== tab || !button.querySelector('.corp-vector-icon') || !button.querySelector('span')) {
    button.innerHTML = corpIcon(icon) + '<span></span>';
    button.dataset.corpTab = tab;
  }
  const span = button.querySelector('span');
  if (span.textContent !== label) span.textContent = label;
  if (tab === 'growth') button.dataset.dealsLabel = label;
}
