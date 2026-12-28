import { corpIcon } from './corporationIcons.js';
const CORPORATION_STARTING_CAPITAL = 5_000_000;

export function bindCorporationTransitionUI(state) {
  const shell = document.querySelector('.game-shell');
  if (!shell) return;

  const style = document.createElement('style');
  style.textContent = `
    .corp-transition-overlay{position:absolute;z-index:90;inset:0;display:grid;place-items:center;overflow:hidden;padding:24px;color:#f2f8ff;background:rgba(2,9,16,0);transition:background .45s ease,opacity .36s ease;isolation:isolate}
    .corp-transition-overlay:before{content:'';position:absolute;inset:0;z-index:-2;background:radial-gradient(circle at 50% 40%,rgba(50,130,193,.25),rgba(2,9,16,.83) 68%);opacity:0;transition:opacity .7s ease}
    .corp-transition-overlay.company-fade{background:rgba(2,9,16,.38)}.corp-transition-overlay.corporation-visible:before,.corp-transition-overlay.final-stage:before{opacity:1}
    .game-shell.corp-transition-company-fade>#game,.game-shell.corp-transition-company-fade>#panel{filter:brightness(.48) saturate(.62);transform:scale(.985);transition:filter .5s ease,transform .5s ease}
    .corp-transition-cloud{position:absolute;z-index:2;top:-18%;bottom:-18%;width:72%;filter:blur(3px);opacity:0;background:radial-gradient(ellipse at 52% 46%,rgba(235,245,252,.96) 0 21%,rgba(190,214,229,.84) 38%,rgba(116,151,177,.48) 58%,transparent 73%);transition:transform .62s cubic-bezier(.56,.02,.28,1),opacity .35s ease;will-change:transform,opacity}
    .corp-transition-cloud.left{left:-13%;transform:translateX(-105%)}.corp-transition-cloud.right{right:-13%;transform:translateX(105%) scaleX(-1)}
    .corp-transition-overlay.clouds-covered .corp-transition-cloud{opacity:1}.corp-transition-overlay.clouds-covered .corp-transition-cloud.left{transform:translateX(12%)}.corp-transition-overlay.clouds-covered .corp-transition-cloud.right{transform:translateX(-12%) scaleX(-1)}
    .corp-transition-overlay.clouds-open .corp-transition-cloud.left{transform:translateX(-112%)}.corp-transition-overlay.clouds-open .corp-transition-cloud.right{transform:translateX(112%) scaleX(-1)}.corp-transition-overlay.clouds-open .corp-transition-cloud{opacity:.18}
    .corp-transition-content{position:relative;z-index:4;width:min(680px,100%);text-align:center;text-shadow:0 3px 18px rgba(0,0,0,.55)}
    .corp-transition-title,.corp-transition-subtitle,.corp-transition-capital,.corp-transition-features,.corp-transition-note,.corp-transition-button{opacity:0;transform:translateY(12px);transition:opacity .42s ease,transform .42s ease}
    .corp-transition-title{margin:0;font-size:clamp(36px,7vw,72px);letter-spacing:.16em;line-height:1;font-weight:950;transform:scale(.9);background:linear-gradient(180deg,#fff,#87caff);-webkit-background-clip:text;background-clip:text;color:transparent}
    .corp-transition-subtitle{margin:13px 0 0;font-size:clamp(16px,2.5vw,22px);font-weight:800;color:#dbefff}
    .corp-transition-overlay.show-title .corp-transition-title{opacity:1;transform:scale(1);animation:corp-transition-title .52s ease-out}.corp-transition-overlay.show-title .corp-transition-subtitle{opacity:1;transform:none;transition-delay:.1s}
    .corp-transition-capital{width:min(360px,100%);margin:24px auto 0;padding:14px 18px;border:1px solid rgba(111,220,161,.28);border-radius:16px;background:rgba(30,112,77,.14);box-shadow:0 12px 34px rgba(0,0,0,.18)}.corp-transition-capital small,.corp-transition-capital b{display:block}.corp-transition-capital small{color:#a9c9bb;font-weight:800}.corp-transition-capital b{margin-top:4px;color:#79e0a2;font-size:clamp(25px,4vw,34px)}
    .corp-transition-overlay.show-capital .corp-transition-capital{opacity:1;transform:none}.corp-transition-capital.counted b{animation:corp-transition-capital .34s ease-out}
    .corp-transition-features{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px auto 0}.corp-transition-feature{padding:12px 8px;border:1px solid rgba(120,185,232,.18);border-radius:13px;background:rgba(17,49,74,.4);font-weight:850}.corp-transition-feature span{display:block;margin-bottom:4px;font-size:26px;color:#a6d8ca}.corp-transition-button{background:#78bbaf;color:#132b2d;border:1px solid #a2dacb}.corp-transition-title{filter:drop-shadow(0 6px 12px #05232e)}.corp-transition-note{margin:15px 0 0;color:#b1c5d6;font-size:13px}
    .corp-transition-overlay.show-features .corp-transition-features,.corp-transition-overlay.show-features .corp-transition-note{opacity:1;transform:none}.corp-transition-overlay.show-features .corp-transition-note{transition-delay:.13s}
    .corp-transition-button{margin-top:22px;padding:13px 22px;font-size:15px;font-weight:900}.corp-transition-overlay.ready .corp-transition-button{opacity:1;transform:none;pointer-events:auto}.corp-transition-button{pointer-events:none}
    .corp-transition-overlay.final-stage{background:rgba(2,9,16,.48)}.corp-transition-overlay.final-stage .corp-transition-title,.corp-transition-overlay.final-stage .corp-transition-subtitle,.corp-transition-overlay.final-stage .corp-transition-capital,.corp-transition-overlay.final-stage .corp-transition-features,.corp-transition-overlay.final-stage .corp-transition-note,.corp-transition-overlay.final-stage .corp-transition-button{opacity:1;transform:none}.corp-transition-overlay.final-stage .corp-transition-button{pointer-events:auto}
    .corp-transition-overlay.dismissing{opacity:0;pointer-events:none}
    @keyframes corp-transition-title{55%{transform:scale(1.04)}100%{transform:scale(1)}}@keyframes corp-transition-capital{50%{transform:scale(1.04);text-shadow:0 0 18px rgba(121,224,162,.55)}100%{transform:scale(1)}}
    @media(max-width:620px){.corp-transition-features{grid-template-columns:1fr}.corp-transition-feature{display:flex;align-items:center;justify-content:center;gap:8px;padding:9px}.corp-transition-feature span{margin:0;font-size:18px}.corp-transition-content{max-height:100%;overflow:auto}.corp-transition-capital{margin-top:16px}.corp-transition-button{margin-top:16px}}
    @media(prefers-reduced-motion:reduce){.corp-transition-overlay,.corp-transition-overlay:before,.corp-transition-cloud,.corp-transition-title,.corp-transition-subtitle,.corp-transition-capital,.corp-transition-features,.corp-transition-note,.corp-transition-button,.game-shell.corp-transition-company-fade>#game,.game-shell.corp-transition-company-fade>#panel{transition-duration:.08s!important;animation:none!important}.corp-transition-cloud{filter:none}}
  `;
  document.head.appendChild(style);

  let overlay = null;
  let timers = [];
  let countFrame = 0;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const formatMoney = value => Math.round(value).toLocaleString('ru-RU');

  function clearTimeline() {
    timers.forEach(timer => clearTimeout(timer));
    timers = [];
    if (countFrame) cancelAnimationFrame(countFrame);
    countFrame = 0;
  }

  function createOverlay() {
    const element = document.createElement('div');
    element.className = 'corp-transition-overlay';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-label', 'Переход к Corporation');
    element.innerHTML = `<div class="corp-transition-cloud left"></div><div class="corp-transition-cloud right"></div><div class="corp-transition-content"><h1 class="corp-transition-title">CORPORATION</h1><p class="corp-transition-subtitle">Code Empire вышла на новый уровень</p><div class="corp-transition-capital"><small>Стартовый капитал</small><b data-corp-transition-capital>+0 ₽</b></div><div class="corp-transition-features"><div class="corp-transition-feature"><span>${corpIcon('globe')}</span>Международные рынки</div><div class="corp-transition-feature"><span>${corpIcon('deal')}</span>Сделки</div><div class="corp-transition-feature"><span>${corpIcon('corporate')}</span>Активы</div></div><p class="corp-transition-note">Теперь Code Empire может развиваться за пределами одного рынка.</p><button class="corp-transition-button" type="button" disabled>Начать управление корпорацией</button></div>`;
    element.querySelector('.corp-transition-button').addEventListener('click', dismiss, { once: true });
    shell.appendChild(element);
    return element;
  }

  function countCapital() {
    const target = overlay?.querySelector('[data-corp-transition-capital]');
    const box = overlay?.querySelector('.corp-transition-capital');
    if (!target) return;
    if (reducedMotion) {
      target.textContent = `+${formatMoney(CORPORATION_STARTING_CAPITAL)} ₽`;
      box?.classList.add('counted');
      return;
    }
    const startedAt = performance.now();
    const duration = 620;
    const update = now => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      target.textContent = `+${formatMoney(CORPORATION_STARTING_CAPITAL * eased)} ₽`;
      if (progress < 1) countFrame = requestAnimationFrame(update);
      else { countFrame = 0; box?.classList.add('counted'); }
    };
    countFrame = requestAnimationFrame(update);
  }

  function dismiss() {
    if (!overlay) return;
    if (!state.corporationOnboardingShown && !state.markCorporationOnboardingShown()) return;
    clearTimeline();
    overlay.classList.add('dismissing');
    shell.classList.remove('corp-transition-company-fade');
    const closing = overlay;
    overlay = null;
    setTimeout(() => closing.remove(), reducedMotion ? 80 : 360);
  }

  function showFinalStage() {
    if (overlay || state.stage !== 'corporation') return;
    overlay = createOverlay();
    const capital = overlay.querySelector('[data-corp-transition-capital]');
    if (capital) capital.textContent = `+${formatMoney(CORPORATION_STARTING_CAPITAL)} ₽`;
    overlay.querySelector('.corp-transition-capital')?.classList.add('counted');
    overlay.querySelector('.corp-transition-button').disabled = false;
    overlay.classList.add('corporation-visible', 'clouds-open', 'final-stage', 'ready');
  }

  function runTransition({ replay = false } = {}) {
    if (overlay || state.stage !== 'corporation') return;
    overlay = createOverlay();
    shell.classList.add('corp-transition-company-fade');
    requestAnimationFrame(() => overlay?.classList.add('company-fade'));
    const timing = reducedMotion
      ? { cover: 80, switch: 150, open: 210, title: 270, capital: 335, features: 405, ready: 500 }
      : { cover: 500, switch: 1050, open: 1250, title: 1750, capital: 2450, features: 3350, ready: 4300 };
    const schedule = (delay, action) => timers.push(setTimeout(() => overlay && action(), delay));
    schedule(timing.cover, () => overlay.classList.add('clouds-covered'));
    schedule(timing.switch, () => {
      if (!replay) window.dispatchEvent(new CustomEvent('stage-change', { detail: 'corporation' }));
      overlay.classList.add('corporation-visible');
    });
    schedule(timing.open, () => overlay.classList.add('clouds-open'));
    schedule(timing.title, () => overlay.classList.add('show-title'));
    schedule(timing.capital, () => { overlay.classList.add('show-capital'); countCapital(); });
    schedule(timing.features, () => overlay.classList.add('show-features'));
    schedule(timing.ready, () => { overlay.classList.add('ready'); overlay.querySelector('.corp-transition-button').disabled = false; });
  }

  window.addEventListener('corporation-transition-start', event => runTransition(event.detail || {}));
  if(import.meta.env.DEV)window.addEventListener('corporation-transition-replay', () => runTransition({ replay: true }));
  if (state.stage === 'corporation' && !state.corporationOnboardingShown) queueMicrotask(showFinalStage);
}
