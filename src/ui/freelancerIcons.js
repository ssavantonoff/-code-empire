// Original vector icon set for Freelancer. Icons are presentation-only; IDs match existing
// actions and events, so the economy definitions and subsequent chapters remain unchanged.
const shapes = {
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 9V6l13-3 2 3M21 11h-7a2 2 0 0 0 0 4h7"/><path d="M15 13h.1"/>',
  reputation: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6-5.6-2.9L6.4 20l1.1-6L3 9.6l6.2-.9z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="m16.5 7.5 4-4"/>',
  bug: '<path d="M8 5l2 3m6-3-2 3M5 10h3m8 0h3m-14 5h3m8 0h3M7 20l2-3m8 3-2-3"/><rect x="8" y="8" width="8" height="11" rx="4"/><path d="M12 9v9"/>',
  landing: '<path d="M4 20 9 3c5-1 10 3 11 8z"/><path d="M8 6c4 0 8 3 9 6"/><circle cx="11" cy="11" r="1"/><circle cx="8" cy="15" r="1"/>',
  card: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6 6.5h.2M9 6.5h.2M12 12h6m-6 3h6m-6 3h4"/><circle cx="7.5" cy="13.5" r="1.5"/><path d="M5.5 18c0-3 4-3 4 0"/>',
  corporate: '<path d="M5 21V5h9v16m0-12h5v12M3 21h18M8 8h3m-3 4h3m-3 4h3m5-3h1m-1 4h1"/>',
  shop: '<path d="M3 4h2l2.4 11h10.8l2.1-8H6"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/><path d="M11 7V5m4 2V5"/>',
  laptop2: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="m4 16-2 4h20l-2-4M9 19h6m-4-10-2 2 2 2m2-4 2 2-2 2"/>',
  dev1: '<path d="m9 6-6 6 6 6m6-12 6 6-6 6m-2-14-2 16"/>',
  experience1: '<path d="M3 5h6c2 0 3 1 3 3v12c-1-2-3-2-5-2H3zm18 0h-6c-2 0-3 1-3 3v12c1-2 3-2 5-2h4zM6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-5 0h10M7 8h4m-4 3h6m-6 3h3"/>',
  automation: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M4 9h16M4 15h16m-11-9h.1M9 12h.1M9 18h.1m3-12h5m-5 6h5m-5 6h5"/>',
  'urgent-fix': '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  'referral-job': '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 19v-3a5 5 0 0 1 10 0v3m2-4a4 4 0 0 1 8 1v3m-10-8 2-1"/>',
  'laptop-heat': '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M2 21h20m-10-12v5m0 1.5h.1"/>',
  'premium-client': '<path d="m3 9 4-5h10l4 5-9 12zM3 9h18M7 4l5 17L17 4"/>',
  'bad-review': '<path d="M21 5H3v12h5l4 4v-4h9zM8 9h8m-8 4h5"/>',
  'community-help': '<circle cx="8" cy="7" r="3"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m3-13 4 4-4 4m-2-4h6"/>',
  'license-sale': '<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 12h8m-8 4h5"/><circle cx="16" cy="17" r="2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  unchecked: '<rect x="4" y="4" width="16" height="16" rx="4"/>',
  warning: '<path d="m12 3 10 18H2zM12 9v5m0 3h.1"/>',
  generic: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8"/>'
};
export const freelancerIcon = (name) => `<svg class="ce-vector-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name] ?? shapes.generic}</svg>`;
