import {
  DEFAULT_EUROPE_ALLOCATION,
  EUROPE_CAMPAIGN_OBJECTIVES,
  EUROPE_CAMPAIGN_STRATEGIES,
  getEuropeCampaignForecast,
  resolveEuropeCampaign
} from '../game/corporationCampaignRules.js';

const EUROPE_ENTRY_PRICE=5_000_000;
const CAMPAIGN_DURATION=90_000;
const CHECKPOINT_WINDOWS=[[12_000,20_000],[28_000,40_000],[48_000,62_000],[70_000,83_000]];

const CAMPAIGN_EVENTS=[
  [
    {id:'press',icon:'📰',title:'Местная пресса заметила Code Empire',text:'Несколько крупных изданий готовы рассказать о выходе компании в Европу.',choices:[{label:'📣 Запустить PR · 700 000 ₽',cost:700_000,bonus:1.5,note:'PR усилил интерес к Code Empire.'},{label:'Пропустить',bonus:0,note:'Компания решила не тратиться на PR.'}]},
    {id:'reviews',icon:'⭐',title:'Первые покупатели оставляют хорошие отзывы',text:'Можно быстро использовать удачный момент и усилить эффект.',choices:[{label:'📣 Продвинуть отзывы · 500 000 ₽',cost:500_000,bonus:1.2,note:'Отзывы получили дополнительный охват.'},{label:'Пусть растёт само',bonus:.4,note:'Хорошие отзывы помогли без дополнительных затрат.'}]},
    {id:'local_ads',icon:'📺',title:'Освободилась крупная рекламная площадка',text:'Местная площадка предлагает короткое окно для большой кампании.',choices:[{label:'Купить размещение · 900 000 ₽',cost:900_000,bonus:1.8,note:'Реклама заметно усилила выход на рынок.'},{label:'Отказаться',bonus:0,note:'Code Empire сохранила деньги.'}]},
    {id:'demand',icon:'📈',title:'В регионе вырос спрос',text:'Покупатели активнее ищут новые предложения. Можно вложиться и забрать часть спроса.',choices:[{label:'⚡ Усилить запуск · 600 000 ₽',cost:600_000,bonus:1.4,note:'Компания воспользовалась ростом спроса.'},{label:'Работать по плану',bonus:.3,note:'Часть дополнительного спроса пришла сама.'}]}
  ],
  [
    {id:'nexora_price',icon:'⚔️',title:'Nexora снижает цены',text:'Главный конкурент пытается остановить рост Code Empire.',choices:[{label:'📣 Усилить рекламу · 1 500 000 ₽',cost:1_500_000,bonus:2.5,note:'Реклама помогла выдержать ценовую атаку.'},{label:'💰 Тоже снизить цены',bonus:1.5,income:.9,note:'Доля выросла быстрее, но доходность снизилась.'},{label:'Не реагировать',bonus:-1.5,note:'Nexora удержала часть покупателей.'}]},
    {id:'nexora_ads',icon:'📣',title:'Nexora запускает большую рекламу',text:'Конкурент резко увеличил своё присутствие в регионе.',choices:[{label:'Ответить кампанией · 1 200 000 ₽',cost:1_200_000,bonus:2,note:'Code Empire не уступила информационное поле.'},{label:'Сделать ставку на товар',bonus:.7,note:'Компания не вступила в рекламную гонку.'},{label:'Игнорировать',bonus:-1,note:'Реклама Nexora немного замедлила рост.'}]},
    {id:'nexora_offer',icon:'🎁',title:'Nexora запускает акцию для покупателей',text:'Скидки конкурента начали перетягивать внимание рынка.',choices:[{label:'Запустить свою акцию',bonus:1.6,income:.92,note:'Акция принесла долю ценой части доходности.'},{label:'Усилить качество · 800 000 ₽',cost:800_000,bonus:1.5,note:'Code Empire ответила качеством товара.'},{label:'Не менять план',bonus:-.7,note:'Часть покупателей выбрала предложение Nexora.'}]},
    {id:'nexora_client',icon:'🤝',title:'Nexora борется за крупного клиента',text:'Обе компании претендуют на заметного регионального покупателя.',choices:[{label:'Сделать сильное предложение · 1 000 000 ₽',cost:1_000_000,bonus:2.1,note:'Крупный клиент выбрал Code Empire.'},{label:'Не переплачивать',bonus:-.4,note:'Клиент достался конкуренту, но деньги сохранены.'}]}
  ],
  [
    {id:'partner',icon:'🤝',title:'Появился крупный местный партнёр',text:'Партнёр готов помочь Code Empire быстрее расширить присутствие.',choices:[{label:'Заключить соглашение · 1 300 000 ₽',cost:1_300_000,bonus:2.2,note:'Партнёрство заметно усилило финал кампании.'},{label:'Отказаться',bonus:0,note:'Компания продолжила выход самостоятельно.'}]},
    {id:'retailer',icon:'🏪',title:'Крупная сеть заинтересовалась Code Empire',text:'Сеть готова разместить предложение компании сразу в нескольких странах.',choices:[{label:'Подписать контракт · 1 600 000 ₽',cost:1_600_000,bonus:2.6,note:'Сеть дала Code Empire сильный рывок.'},{label:'Пока отказаться',bonus:0,note:'Компания решила не брать на себя дополнительные расходы.'}]},
    {id:'influencer',icon:'📱',title:'О компании начали говорить в соцсетях',text:'Внимание можно превратить в дополнительный рост прямо сейчас.',choices:[{label:'Поддержать волну · 650 000 ₽',cost:650_000,bonus:1.5,note:'Соцсети усилили узнаваемость Code Empire.'},{label:'Не вмешиваться',bonus:.4,note:'Органический интерес дал небольшой бонус.'}]},
    {id:'distribution',icon:'🚚',title:'Предложили выгодное расширение поставок',text:'Новый партнёр обещает быстрее охватить покупателей, но требует вложений.',choices:[{label:'Расширить охват · 1 100 000 ₽',cost:1_100_000,bonus:2,income:1.03,note:'Охват и будущая доходность немного выросли.'},{label:'Оставить всё как есть',bonus:0,note:'Кампания завершится по исходному плану.'}]}
  ],
  [
    {id:'final_push',icon:'🏁',title:'Финальный рывок кампании',text:'Команда предлагает вложить остаток ресурсов в последний рывок.',choices:[{label:'Усилить финал · 900 000 ₽',cost:900_000,bonus:1.8,note:'Финальный рывок заметно укрепил результат.'},{label:'Закрепить позиции',bonus:.5,note:'Команда осторожно закрепила полученные позиции.'},{label:'Рискнуть без вложений',bonus:-.8,note:'Рискованный финал ослабил итог кампании.'}]},
    {id:'final_capacity',icon:'🏭',title:'Мощностей не хватает перед запуском',text:'Спрос оказался выше прогноза, и нужно решить, как завершать кампанию.',choices:[{label:'Арендовать мощности · 1 100 000 ₽',cost:1_100_000,bonus:2,note:'Дополнительные мощности помогли выполнить обещания.'},{label:'Ограничить продажи',bonus:.2,income:1.04,note:'Продажи ограничены, зато доходность сохранена.'},{label:'Продолжить без изменений',bonus:-1.2,note:'Нехватка мощностей испортила часть результата.'}]},
    {id:'final_message',icon:'🎯',title:'Рынок ждёт финальное сообщение',text:'Последнее публичное решение определит, как покупатели запомнят кампанию.',choices:[{label:'Говорить о качестве',bonus:1.2,note:'Финальное сообщение усилило доверие к продукту.'},{label:'Объявить скидку',bonus:1.6,income:.94,note:'Скидка дала рост, но снизила доходность.'},{label:'Сохранить текущий курс',bonus:.3,note:'Компания завершила кампанию без резких шагов.'}]}
  ]
];

const VELTRIX_EVENTS=[
  {id:'veltrix_prices',icon:'🟣',title:'Veltrix обрушивает цены',text:'Новый конкурент пытается забрать массового покупателя короткой ценовой атакой.',choices:[{label:'Удержать цену качеством · 900 000 ₽',cost:900_000,bonus:1.7,note:'Code Empire удержала покупателей сильным товаром.'},{label:'Ответить скидкой',bonus:1.3,income:.93,note:'Скидка остановила Veltrix, но снизила доходность.'},{label:'Не реагировать',bonus:-1.2,note:'Veltrix забрала часть массового спроса.'}]},
  {id:'veltrix_influencers',icon:'🟣',title:'Veltrix захватывает соцсети',text:'Сеть местных авторов быстро наращивает узнаваемость конкурента.',choices:[{label:'Запустить точечную рекламу · 1 100 000 ₽',cost:1_100_000,bonus:2,note:'Точная реклама перехватила внимание аудитории.'},{label:'Уйти в бизнес-сегмент',bonus:.7,note:'Code Empire нашла менее шумную аудиторию.'},{label:'Сохранить план',bonus:-.8,note:'Veltrix получила дополнительный охват.'}]},
  {id:'veltrix_retail',icon:'🟣',title:'Veltrix договаривается с сетями',text:'Конкурент предлагает магазинам эксклюзивные условия.',choices:[{label:'Расширить дистрибуцию · 1 300 000 ₽',cost:1_300_000,bonus:2.2,note:'Code Empire сохранила доступ к крупным сетям.'},{label:'Сделать ставку на онлайн',bonus:1,note:'Онлайн-канал компенсировал давление сетей.'},{label:'Не вмешиваться',bonus:-1,note:'Veltrix усилила физическое присутствие.'}]},
  {id:'veltrix_copy',icon:'🟣',title:'Veltrix копирует популярную функцию',text:'Рынок сравнивает почти одинаковые предложения двух компаний.',choices:[{label:'Ускорить новую версию · 800 000 ₽',cost:800_000,bonus:1.8,note:'Новая версия снова выделила Code Empire.'},{label:'Подчеркнуть надёжность',bonus:.8,note:'Репутация товара помогла сохранить темп.'},{label:'Игнорировать',bonus:-.6,note:'Сходство предложений замедлило рост.'}]}
];

export function bindCorporationUI(state){
  const shell=document.querySelector('.game-shell'),game=document.querySelector('#game'),panel=document.querySelector('#panel'),goalsButton=document.querySelector('#goals-button'),projectCard=document.querySelector('#project-card'),idleBadge=document.querySelector('#idle-badge'),income=document.querySelector('#income'),goalsShort=document.querySelector('#goals-short');
  if(!shell||!panel)return;
  const fmt=v=>Math.round(v).toLocaleString('ru-RU');
  const randomBetween=(a,b)=>a+Math.random()*(b-a);
  const prospectsLabel=()=>state.corporationEuropeProspectsLabel||(state.corporationEuropeProspects>=75?'Высокие':state.corporationEuropeProspects>=50?'Средние':'Низкие');
  const competitionLabel=()=>state.corporationEuropeCompetitionLabel||(state.corporationEuropeCompetition>=85?'Очень высокая':state.corporationEuropeCompetition>=65?'Высокая':state.corporationEuropeCompetition>=45?'Средняя':'Низкая');
  const europeStatus=()=>state.corporationEuropeStatus||'Первые позиции';
  const campaignFactor=()=>Math.max(.35,Math.min(1.15,1+(Number(state.corporationEuropeProspects||80)-80)*.015-(Number(state.corporationEuropeCompetition||70)-70)*.015-Math.max(0,Number(state.corporationEuropeSetback||0))*.15));
  let campaign=null,timer=null,passiveCarry=0,lastPassive=performance.now(),introSeen=false,panelMode='europe';
  let campaignPlan={strategyId:'quality',objectiveId:'expansion',allocation:{...DEFAULT_EUROPE_ALLOCATION}};
  const lastEventIds=[null,null,null,null];

  const screen=document.createElement('section');screen.id='corporation-screen';screen.className='corporation-screen hidden';shell.appendChild(screen);
  const style=document.createElement('style');style.textContent=`
    .corporation-screen{position:absolute;inset:0;z-index:18;overflow:hidden;background:#071321;color:#edf5ff}.corporation-screen.hidden{display:none}
    .corp-world{position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 48% 42%,rgba(33,79,115,.35),transparent 30%),linear-gradient(180deg,#071522,#06101a 68%,#08131f)}.corp-world:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at center,transparent 38%,rgba(1,6,12,.34) 100%),linear-gradient(180deg,rgba(255,255,255,.02),transparent 18%)}
    .corp-map-svg{position:absolute;inset:0;width:100%;height:100%;opacity:.98;filter:drop-shadow(0 18px 30px rgba(0,0,0,.45))}.corp-ocean-grid{position:absolute;inset:0;opacity:.12;background-image:linear-gradient(rgba(111,172,215,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(111,172,215,.18) 1px,transparent 1px);background-size:72px 72px;mask-image:linear-gradient(to bottom,transparent 4%,#000 18%,#000 80%,transparent)}
    .corp-map-label{position:absolute;color:#447aa8;font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase;opacity:.75;text-shadow:0 2px 8px #04101d}.corp-map-label.atlantic{left:22%;top:50%}.corp-map-label.indian{left:64%;top:64%}
    .corp-fog{position:absolute;border-radius:45%;pointer-events:none;background:radial-gradient(ellipse at center,rgba(178,194,207,.48),rgba(97,121,142,.34) 38%,rgba(20,37,52,.14) 65%,transparent 75%);filter:blur(9px);opacity:.88;mix-blend-mode:screen}.corp-fog.america{left:-7%;top:15%;width:40%;height:65%;transform:rotate(-10deg)}.corp-fog.asia{right:-6%;top:12%;width:47%;height:62%;transform:rotate(5deg)}.corp-fog.south{left:25%;bottom:-12%;width:60%;height:43%}
    .corp-world-top{position:absolute;z-index:4;left:24px;top:22px;max-width:360px;pointer-events:none}.corp-world-top small{font-weight:900;letter-spacing:.12em;color:#6f91b2}.corp-world-top h1{margin:3px 0 7px;font-size:25px}.corp-world-top p{margin:0;color:#8fa6bd;font-size:13px;line-height:1.45}
    .corp-marker{position:absolute;z-index:6;transform:translate(-50%,-50%);border:0;background:transparent;color:#fff;padding:0;min-width:0;cursor:pointer;box-shadow:none;text-align:left}.corp-marker:hover:not(:disabled){transform:translate(-50%,-50%) scale(1.04)}.corp-marker:disabled{cursor:not-allowed}.corp-marker.campaign-locked{opacity:.38;filter:grayscale(.65)}.corp-marker.campaign-locked .corp-marker-card{border-color:rgba(160,176,190,.18);box-shadow:none}.corp-marker-card{display:flex;align-items:center;gap:10px;padding:10px 13px;border:1px solid rgba(113,170,222,.32);border-radius:14px;background:rgba(5,18,31,.88);box-shadow:0 12px 30px rgba(0,0,0,.34);backdrop-filter:blur(7px)}.corp-marker-card .icon{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;font-size:18px;background:rgba(80,148,219,.14);border:1px solid rgba(114,180,243,.45)}.corp-marker-card b{display:block;font-size:14px}.corp-marker-card small{display:block;margin-top:2px;color:#90aac2;font-size:11px}.corp-marker.home{left:58%;top:30%}.corp-marker.europe{left:42%;top:38%}.corp-marker.north-america{left:17%;top:38%}.corp-marker.north-america .corp-marker-card{border-color:rgba(111,212,156,.65)}.corp-marker.europe .corp-marker-card{border-color:rgba(67,156,255,.85);box-shadow:0 0 0 1px rgba(61,145,255,.2),0 0 34px rgba(46,132,255,.33)}.corp-marker.europe .icon{background:#0e4f91;border-color:#50a8ff;box-shadow:0 0 18px rgba(61,157,255,.5)}
    .corp-lock{position:absolute;z-index:5;transform:translate(-50%,-50%);text-align:center;color:#9ab0c4;text-shadow:0 3px 12px #02070c;pointer-events:none}.corp-lock b{display:grid;place-items:center;margin:auto;width:42px;height:42px;border-radius:50%;font-size:21px;background:rgba(5,14,24,.78);border:1px solid rgba(183,207,229,.25)}.corp-lock small{display:block;margin-top:7px;font-weight:800}.corp-lock.na{left:17%;top:38%}.corp-lock.asia{left:76%;top:43%}.corp-lock.south{left:57%;top:76%}
    .corp-side{position:absolute;z-index:20;right:18px;top:18px;bottom:18px;width:min(420px,calc(100% - 36px));overflow:auto;padding:20px;border:1px solid rgba(132,180,220,.2);border-radius:20px;background:linear-gradient(180deg,rgba(8,22,38,.96),rgba(6,16,28,.97));box-shadow:0 22px 55px rgba(0,0,0,.48);backdrop-filter:blur(14px)}.corp-side.hidden{display:none}.corp-side-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:16px}.corp-side-head h2{margin:3px 0 2px;font-size:27px}.corp-side-head small{color:#93a9bf}.corp-close{width:38px;height:38px;min-width:38px;border-radius:11px;padding:0;background:#132940}
    .corp-region-hero,.corp-share-box{padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:15px;background:rgba(255,255,255,.025);margin-bottom:12px}.corp-region-hero{background:linear-gradient(135deg,rgba(35,87,132,.25),rgba(10,30,48,.35))}.corp-region-hero p{margin:6px 0 0;color:#99afc4;font-size:12px;line-height:1.45}.corp-share-row{display:grid;grid-template-columns:105px 1fr 44px;align-items:center;gap:8px;margin:8px 0;font-size:12px}.corp-share-row b{text-align:right}.corp-bar{height:8px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden}.corp-bar i{display:block;height:100%;background:#4e9cff}.corp-share-row.nexora .corp-bar i{background:#df5960}.corp-share-row.veltrix .corp-bar i{background:#a267e8}.corp-share-row.other .corp-bar i{background:#64788d}
    .corp-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0}.corp-info{padding:12px;border:1px solid rgba(255,255,255,.07);border-radius:13px;background:rgba(255,255,255,.025)}.corp-info small{display:block;color:#91a6ba;font-size:11px}.corp-info b{display:block;margin-top:5px;font-size:14px}.corp-info .good{color:#70db95}.corp-info .bad{color:#ff7676}.corp-primary{width:100%;margin-top:12px;padding:14px;font-weight:900;font-size:15px}.corp-note{color:#94abc0;font-size:12px;line-height:1.5}.corp-kicker{font-size:11px;font-weight:900;letter-spacing:.12em;color:#7897b4;text-transform:uppercase}
    .corp-strategies{display:grid;gap:9px}.corp-strategy{width:100%;text-align:left;padding:13px 14px}.corp-strategy small{color:#91a5ba}.corp-plan-section{margin-top:15px}.corp-plan-section>small{display:block;margin-bottom:7px;color:#7f98ae;font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase}.corp-plan-options{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.corp-plan-option{min-width:0;padding:9px 7px;text-align:center;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);color:#b5c5d4}.corp-plan-option b{display:block;margin-top:4px;font-size:11px}.corp-plan-option.selected{border-color:#60aff5;background:rgba(63,145,217,.18);color:#fff;box-shadow:0 0 0 1px rgba(96,175,245,.12)}.corp-allocation{display:grid;gap:7px}.corp-allocation-row{display:grid;grid-template-columns:1fr 32px 42px 32px;gap:6px;align-items:center;padding:7px 9px;border-radius:11px;background:rgba(255,255,255,.03)}.corp-allocation-row span{font-size:12px}.corp-allocation-row button{height:30px;min-width:30px;padding:0}.corp-allocation-row b{text-align:center;color:#7fc1ff}.corp-plan-forecast{margin-top:14px;padding:12px;border-radius:13px;border:1px solid rgba(102,188,255,.22);background:rgba(43,111,168,.12)}.corp-plan-forecast-head{display:flex;justify-content:space-between;gap:10px}.corp-plan-forecast strong{font-size:13px}.corp-plan-forecast b{color:#70db95}.corp-plan-forecast p{margin:7px 0 0;color:#9db1c4;font-size:11px;line-height:1.45}.corp-campaign-planline{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.corp-campaign-planline span{padding:5px 7px;border-radius:8px;background:rgba(81,155,220,.1);border:1px solid rgba(81,155,220,.16);color:#a9c5db;font-size:10px}.corp-campaign-progress{height:10px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden;margin:16px 0}.corp-campaign-progress i{display:block;height:100%;background:#61d08c;transition:width .2s linear}.corp-event{margin-top:14px;padding:13px;border:1px solid rgba(255,192,79,.25);border-radius:14px;background:rgba(255,192,79,.06)}.corp-event p{color:#b7c5d4;font-size:12px}.corp-checkpoints{display:flex;gap:7px;margin:10px 0 15px}.corp-checkpoint{flex:1;height:5px;border-radius:8px;background:rgba(255,255,255,.08)}.corp-checkpoint.done{background:#61d08c}.corp-checkpoint.active{background:#ffc45e;box-shadow:0 0 12px rgba(255,196,94,.35)}.corp-result{text-align:center}.corp-result .big{font-size:35px;font-weight:900;margin:12px 0}.corp-result .big.loss{color:#ff8585}.corp-result-log{text-align:left;margin:14px 0;padding:12px;border-radius:13px;background:rgba(255,255,255,.03)}.corp-result-log div{margin:6px 0;color:#a9bbcc;font-size:12px}.corp-abort{width:100%;margin-top:14px;background:rgba(255,111,111,.08);border:1px solid rgba(255,111,111,.26);color:#ff9b9b}.corp-abort:hover{background:rgba(255,111,111,.14)}.corp-abort-confirm{margin-top:16px;padding:14px;border-radius:14px;border:1px solid rgba(255,111,111,.22);background:rgba(255,111,111,.05)}.corp-abort-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
    .corp-intro{position:absolute;z-index:30;left:50%;top:48%;transform:translate(-50%,-50%);width:min(620px,calc(100% - 40px));padding:28px;text-align:center;border:1px solid rgba(102,163,224,.28);border-radius:22px;background:radial-gradient(circle at top,rgba(48,109,171,.28),rgba(5,17,29,.97) 63%);box-shadow:0 30px 80px rgba(0,0,0,.55)}.corp-intro .corp-globe{font-size:58px}.corp-intro h1{font-size:32px;margin:7px 0 10px}.corp-intro p{color:#a3b5c6;line-height:1.5}.corp-intro-bonus{margin:18px auto;padding:12px 16px;max-width:370px;border-radius:14px;background:rgba(92,211,137,.07);border:1px solid rgba(92,211,137,.2)}.corp-intro-bonus b{display:block;font-size:21px;color:#78dea0}.corp-intro-bonus small{color:#a5b9ca}.corp-locked-panel{text-align:center;padding-top:14px}.corp-locked-panel .lock{font-size:44px}.corp-locked-panel p{color:#91a6bb;line-height:1.5}
    @media(max-width:820px){.corp-side{right:10px;top:10px;bottom:10px}.corp-world-top{left:14px;top:14px;max-width:260px}.corp-world-top p{display:none}.corp-marker.home{left:64%;top:29%}.corp-marker.europe{left:43%;top:40%}.corp-marker-card{padding:8px 10px}.corp-marker-card small{display:none}.corp-lock small{display:none}}
  `;document.head.appendChild(style);
  style.sheet?.insertRule('.corp-result-icon{font-size:48px}');

  function setNavigation(){const labels={office:['🌍','Мир'],work:['📍','Рынки'],growth:['🏆','Сделки'],team:['🏢','Активы']};document.querySelectorAll('.bottom-nav button').forEach(button=>{const x=labels[button.dataset.tab];if(!x)return;button.innerHTML=`${x[0]}<span>${x[1]}</span>`;button.classList.toggle('active',button.dataset.tab==='office');});}
  function enterCorporationView(){game?.classList.add('hidden');goalsButton?.classList.add('hidden');projectCard?.classList.add('hidden');idleBadge?.classList.add('hidden');panel.classList.add('hidden');screen.classList.remove('hidden');}
  function syncEuropeMarker(){
    const card=screen.querySelector('.corp-marker.europe .corp-marker-card');if(!card)return;
    const share=Number(state.corporationEuropeShare||0),title=card.querySelector('b'),details=card.querySelector('small');
    if(title)title.textContent=`Европа · ${share.toFixed(1)}%`;
    if(details)details.textContent=share>0?`${europeStatus()} · ${fmt(state.corporationEuropeReputation)}/100 ⭐`:`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`;
  }
  function setCampaignRegionLock(){screen.querySelectorAll('[data-corp-region]').forEach(button=>{const locked=Boolean(campaign)&&button.dataset.corpRegion!=='europe';button.disabled=locked;button.classList.toggle('campaign-locked',locked);button.title=locked?'Недоступно во время кампании':'';});}
  function updateHud(){if(state.stage!=='corporation')return;if(income){income.classList.remove('hidden');income.textContent=`💵 +${fmt(state.corporationIncomePerSecond)} ₽/сек`;}if(goalsShort)goalsShort.textContent='🌍';const start=screen.querySelector('#corp-start-europe');if(start)start.disabled=state.money<EUROPE_ENTRY_PRICE||Boolean(campaign)||Number(state.corporationEuropeShare||0)>=60;screen.querySelectorAll('[data-corp-choice-cost]').forEach(b=>b.disabled=state.money<Number(b.dataset.corpChoiceCost));syncEuropeMarker();setCampaignRegionLock();}
  function notifyRegionOpened(region){window.dispatchEvent(new CustomEvent('corporation-region-opened',{detail:region}));}

  function worldMarkup(){return `<div class="corp-world"><div class="corp-ocean-grid"></div><svg class="corp-map-svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#294b53"/><stop offset="1" stop-color="#17323d"/></linearGradient><linearGradient id="home" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#335d3f"/><stop offset="1" stop-color="#1b3e31"/></linearGradient><linearGradient id="eu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d79bb"/><stop offset="1" stop-color="#174b73"/></linearGradient></defs><path fill="url(#land)" stroke="#355867" stroke-width="2" d="M76 150l78-54 101 2 66 38 53 67-30 50-71 20-28 57-71-4-43-55-65-28zM197 338l65 24 48 57-9 80-37 90-29-20-10-73-39-74z"/><path fill="url(#land)" stroke="#355867" stroke-width="2" d="M510 230l55-43 71-8 42 22 34-18 74 9 52 40-18 45-69 20-57 58-42 8-20 84-38 85-44-13-11-70-48-72-28-53 22-51z"/><path fill="url(#home)" stroke="#4d785d" stroke-width="2" d="M646 172l101-58 160 5 110 42 81 70-29 53-108 14-90-31-88 25-78-19-63-43z"/><path fill="url(#eu)" stroke="#57b7ff" stroke-width="3" d="M503 213l42-35 62-9 36 28-10 39-29 10-14 43-38 4-19-34-35-12z"/><path fill="url(#land)" stroke="#355867" stroke-width="2" d="M950 514l82-22 59 27 25 57-54 35-85-17z"/><g fill="#d99e55" opacity=".65">${Array.from({length:54},(_,i)=>{const x=90+(i*83)%1000,y=130+(i*47)%430,r=1+(i%3)*.45;return `<circle cx="${x}" cy="${y}" r="${r}"/>`;}).join('')}</g></svg><div class="corp-map-label atlantic">Атлантический океан</div><div class="corp-map-label indian">Индийский океан</div><div class="corp-fog america"></div><div class="corp-fog asia"></div><div class="corp-fog south"></div><div class="corp-world-top"><small>CODE EMPIRE · CORPORATION</small><h1>Мировой рынок</h1><p>Выбирай регионы на карте и постепенно превращай Code Empire в глобальную компанию.</p></div><button class="corp-marker home" data-corp-region="home"><span class="corp-marker-card"><span class="icon">🏠</span><span><b>Code Empire · 100%</b><small>+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</small></span></span></button><button class="corp-marker europe" data-corp-region="europe"><span class="corp-marker-card"><span class="icon">🇪🇺</span><span><b>Европа · ${state.corporationEuropeShare.toFixed(1)}%</b><small>${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐</small></span></span></button><div class="corp-lock na"><b>🔒</b><small>Северная Америка</small></div><div class="corp-lock asia"><b>🔒</b><small>Азия</small></div><div class="corp-lock south"><b>🔒</b><small>Новые рынки</small></div><aside id="corp-side" class="corp-side hidden"></aside></div>`;}

  function renderWorld(open=null){
    if(state.stage!=='corporation')return;
    enterCorporationView();setNavigation();screen.innerHTML=worldMarkup();
    screen.querySelectorAll('[data-corp-region]').forEach(button=>button.addEventListener('click',()=>openRegion(button.dataset.corpRegion)));
    panelMode=open;window.dispatchEvent(new CustomEvent('corporation-world-rendered'));
    if(open)requestAnimationFrame(()=>openRegion(open));updateHud();
  }

  function side(){return screen.querySelector('#corp-side');}
  function resetSideScroll(host){if(!host)return;host.scrollTop=0;requestAnimationFrame(()=>{host.scrollTop=0;});}
  function closeSide(){side()?.classList.add('hidden');panelMode=null;}
  function bindClose(){side()?.querySelector('.corp-close')?.addEventListener('click',closeSide);}

  function openRegion(region){
    if(campaign){if(region==='europe'){renderCampaign();notifyRegionOpened('europe');}return;}
    if(region==='home')openHome();
    if(region==='europe')openEurope();
    if(region==='north-america'&&state.corporationNorthAmericaUnlocked)openNorthAmerica();
  }

  function openHome(){
    panelMode='home';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Основа корпорации</div><h2>🏠 Code Empire</h2><small>Полностью освоен</small></div><button class="corp-close">✕</button></div><div class="corp-region-hero"><strong>Code Empire · 100%</strong><p>Вся инфраструктура и бизнес, построенные в IT Company, продолжают работать и финансируют мировой рост.</p></div><div class="corp-info-grid"><div class="corp-info"><small>Доля рынка</small><b>100%</b></div><div class="corp-info"><small>Доход</small><b class="good">+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</b></div></div>`;
    bindClose();notifyRegionOpened('home');
  }

  function openNorthAmerica(){
    panelMode='north-america';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Следующий международный рынок</div><h2>🌎 Северная Америка</h2><small>Регион открыт</small></div><button class="corp-close">✕</button></div><div class="corp-region-hero"><strong>Новый рынок доступен</strong><p>Северная Америка готова к развитию. Механика её кампаний станет следующим этапом разработки.</p></div><div class="corp-info-grid"><div class="corp-info"><small>Статус</small><b class="good">Доступна</b></div></div>`;
    bindClose();notifyRegionOpened('north-america');
  }

  function openEurope(){
    panelMode='europe';const host=side();if(!host)return;host.classList.remove('hidden');
    const share=Number(state.corporationEuropeShare||0),nexora=Number(state.corporationEuropeNexoraShare||0),veltrix=Number(state.corporationEuropeVeltrixShare||0),other=Number(state.corporationEuropeOtherShare||0),revealed=Number(state.corporationEuropeCampaignsWon||0)>0,factor=campaignFactor(),setback=Math.max(0,Number(state.corporationEuropeSetback||0));
    const visibleOther=revealed?other:veltrix+other,unlockShare=share>=30,unlockRep=Number(state.corporationEuropeReputation||0)>=50,unlockDev=Number(state.corporationEuropeDevelopmentTotal||0)>=3;
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Первый международный рынок</div><h2>🇪🇺 Европа</h2><small>${europeStatus()} · ${fmt(state.corporationEuropeReputation)}/100 ⭐</small></div><button class="corp-close">✕</button></div><div class="corp-region-hero"><strong>${share>0?'Code Empire закрепилась в регионе':'Новый рынок для Code Empire'}</strong><p>${revealed?'Nexora защищает премиум-сегмент, а Veltrix давит ценой и массовым продвижением.':'Пока известен только лидер Nexora. Остальная структура рынка раскроется после первой успешной кампании.'}</p></div><div class="corp-share-box"><b>Доля рынка</b><div class="corp-share-row nexora"><span>Nexora</span><div class="corp-bar"><i style="width:${nexora}%"></i></div><b>${nexora.toFixed(1)}%</b></div>${revealed?`<div class="corp-share-row veltrix"><span>Veltrix</span><div class="corp-bar"><i style="width:${veltrix}%"></i></div><b>${veltrix.toFixed(1)}%</b></div>`:''}<div class="corp-share-row other"><span>Другие</span><div class="corp-bar"><i style="width:${visibleOther}%"></i></div><b>${visibleOther.toFixed(1)}%</b></div><div class="corp-share-row"><span>Code Empire</span><div class="corp-bar"><i style="width:${share}%"></i></div><b>${share.toFixed(1)}%</b></div></div><div class="corp-info-grid"><div class="corp-info"><small>Статус</small><b>${europeStatus()}</b></div><div class="corp-info"><small>Конкуренция</small><b>${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100</b></div><div class="corp-info"><small>${share>0?'Доход региона':'Стоимость входа'}</small><b>${share>0?`+${fmt(state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond)} ₽/сек`:`${fmt(EUROPE_ENTRY_PRICE)} ₽`}</b></div><div class="corp-info"><small>Эффективность кампании</small><b>${Math.round(factor*100)}%</b></div></div>${setback?`<p class="corp-note">⚠️ Последствия ${setback}/3 снижают эффективность следующей кампании.</p>`:''}<div class="corp-region-hero"><strong>${state.corporationNorthAmericaUnlocked?'✅ Северная Америка открыта':'Цель: Северная Америка'}</strong><p>${unlockShare?'✅':'⬜'} Доля Европы 30% · ${unlockRep?'✅':'⬜'} Репутация 50 · ${unlockDev?'✅':'⬜'} Три уровня развития</p></div><button class="corp-primary" id="corp-start-europe" ${state.money<EUROPE_ENTRY_PRICE||share>=60?'disabled':''}>🚀 ${share>=60?'Достигнут предел 60%':share>0?'Укрепить позиции':'Выйти на рынок'}${share<60?` · ${fmt(EUROPE_ENTRY_PRICE)} ₽`:''}</button>`;
    host.querySelector('#corp-start-europe')?.addEventListener('click',showStrategies);bindClose();updateHud();notifyRegionOpened('europe');
  }

  function showStrategies(){
    if(campaign||state.money<EUROPE_ENTRY_PRICE||Number(state.corporationEuropeShare||0)>=60)return;
    campaignPlan={strategyId:'quality',objectiveId:'expansion',allocation:{...DEFAULT_EUROPE_ALLOCATION}};
    renderCampaignPlanning();
  }

  function adjustCampaignAllocation(key,delta){
    const current=campaignPlan.allocation;
    if(delta>0&&current[key]<8){
      const donor=Object.keys(current).filter(id=>id!==key&&current[id]>1).sort((a,b)=>current[b]-current[a])[0];
      if(donor){current[key]++;current[donor]--;}
    }else if(delta<0&&current[key]>1){
      const receiver=Object.keys(current).filter(id=>id!==key&&current[id]<8).sort((a,b)=>current[a]-current[b])[0];
      if(receiver){current[key]--;current[receiver]++;}
    }
    renderCampaignPlanning(true);
  }

  function renderCampaign(){
    panelMode='campaign';const host=side();if(!host||!campaign)return;host.classList.remove('hidden');setCampaignRegionLock();
    const elapsed=performance.now()-campaign.start,remaining=Math.max(0,CAMPAIGN_DURATION-elapsed),progress=Math.min(1,elapsed/CAMPAIGN_DURATION),sec=Math.ceil(remaining/1000);
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">🇪🇺 Активная кампания</div><h2>${campaign.objectiveConfig.icon} ${campaign.objectiveConfig.name}</h2><small>${campaign.name} · обычная навигация заблокирована</small></div></div><div class="corp-campaign-planline"><span>📦 ${campaign.allocation.product}</span><span>📣 ${campaign.allocation.promotion}</span><span>💰 ${campaign.allocation.pricing}</span><span>Риск: ${campaign.forecast.risk.toLowerCase()}</span></div><div class="corp-campaign-progress"><i id="corp-campaign-bar" style="width:${progress*100}%"></i></div><div class="corp-checkpoints">${campaign.checkpoints.map((_,i)=>`<i class="corp-checkpoint ${i<campaign.nextCheckpoint?'done':''} ${campaign.activeEvent&&i===campaign.nextCheckpoint-1?'active':''}"></i>`).join('')}</div><div class="corp-info-grid"><div class="corp-info"><small>До результата</small><b id="corp-campaign-time">${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</b></div><div class="corp-info"><small>Решения</small><b>${campaign.log.length}/${campaign.checkpoints.length}</b></div></div><div id="corp-campaign-event"></div><button id="corp-abort-campaign" class="corp-abort">Прервать кампанию</button>`;
    host.querySelector('#corp-abort-campaign')?.addEventListener('click',showAbortConfirm);
    if(campaign.activeEvent)showCampaignEvent();else{const e=host.querySelector('#corp-campaign-event');if(e)e.innerHTML='<p class="corp-note">Кампания продолжается. Следи за событиями и заданиями внутри Европы.</p>';}
    resetSideScroll(host);
  }

  function renderCampaignPlanning(keepScroll=false){
    panelMode='strategy';const host=side();if(!host)return;host.classList.remove('hidden');
    const previousScroll=keepScroll?host.scrollTop:0;
    const revealed=Number(state.corporationEuropeCampaignsWon||0)>0;
    const forecast=getEuropeCampaignForecast({strategyId:campaignPlan.strategyId,objectiveId:campaignPlan.objectiveId,allocation:campaignPlan.allocation,marketFactor:campaignFactor(),development:state.corporationEuropeDevelopment,veltrixRevealed:revealed});
    const allocationLabels={product:'📦 Продукт',promotion:'📣 Продвижение',pricing:'💰 Цена'};
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">🇪🇺 План кампании</div><h2>Подготовка</h2><small>Решения до запуска определяют риск</small></div><button class="corp-close">✕</button></div><div class="corp-plan-section"><small>1 · Подход</small><div class="corp-plan-options">${Object.entries(EUROPE_CAMPAIGN_STRATEGIES).map(([id,item])=>`<button class="corp-plan-option ${campaignPlan.strategyId===id?'selected':''}" data-corp-plan-strategy="${id}">${item.icon}<b>${item.name}</b></button>`).join('')}</div></div><div class="corp-plan-section"><small>2 · Цель</small><div class="corp-plan-options">${Object.entries(EUROPE_CAMPAIGN_OBJECTIVES).map(([id,item])=>`<button class="corp-plan-option ${campaignPlan.objectiveId===id?'selected':''}" data-corp-plan-objective="${id}">${item.icon}<b>${item.name}</b></button>`).join('')}</div></div><div class="corp-plan-section"><small>3 · Ресурсы · 10 пунктов</small><div class="corp-allocation">${Object.entries(allocationLabels).map(([id,label])=>`<div class="corp-allocation-row"><span>${label}</span><button data-corp-alloc="${id}" data-delta="-1" ${campaignPlan.allocation[id]<=1?'disabled':''}>−</button><b>${campaignPlan.allocation[id]}</b><button data-corp-alloc="${id}" data-delta="1" ${campaignPlan.allocation[id]>=8?'disabled':''}>+</button></div>`).join('')}</div></div><div class="corp-plan-forecast"><div class="corp-plan-forecast-head"><strong>Риск: ${forecast.risk.toLowerCase()}</strong><b>${forecast.chanceMin}–${forecast.chanceMax}%</b></div><p>${EUROPE_CAMPAIGN_STRATEGIES[campaignPlan.strategyId].description}<br>Цель: ${EUROPE_CAMPAIGN_OBJECTIVES[campaignPlan.objectiveId].description}<br>Возможный рост до корректировки рынка: около +${forecast.potentialGain.toFixed(1)}%.</p></div><button class="corp-primary" id="corp-launch-europe">Запустить кампанию · ${fmt(EUROPE_ENTRY_PRICE)} ₽</button><p class="corp-note">Кампания длится 90 секунд, содержит четыре рыночных решения и задания на карте. После запуска обычная навигация блокируется, но кампанию можно осознанно прервать с последствиями.</p>`;
    host.querySelectorAll('[data-corp-plan-strategy]').forEach(button=>button.addEventListener('click',()=>{campaignPlan.strategyId=button.dataset.corpPlanStrategy;renderCampaignPlanning(true);}));
    host.querySelectorAll('[data-corp-plan-objective]').forEach(button=>button.addEventListener('click',()=>{campaignPlan.objectiveId=button.dataset.corpPlanObjective;renderCampaignPlanning(true);}));
    host.querySelectorAll('[data-corp-alloc]').forEach(button=>button.addEventListener('click',()=>adjustCampaignAllocation(button.dataset.corpAlloc,Number(button.dataset.delta))));
    host.querySelector('#corp-launch-europe')?.addEventListener('click',()=>startCampaign(campaignPlan));
    bindClose();host.scrollTop=previousScroll;requestAnimationFrame(()=>{host.scrollTop=previousScroll;});
  }

  function pickEvent(index){const used=new Set(campaign?.usedEventIds||[]),base=Number(state.corporationEuropeCampaignsWon||0)>0&&index===1?VELTRIX_EVENTS:(CAMPAIGN_EVENTS[index]||CAMPAIGN_EVENTS.flat());let pool=base.filter(e=>!used.has(e.id)&&e.id!==lastEventIds[index]);if(!pool.length)pool=base.filter(e=>!used.has(e.id));const event=pool[Math.floor(Math.random()*pool.length)]||base[0];lastEventIds[index]=event.id;campaign?.usedEventIds.push(event.id);return event;}

  function startCampaign(plan){
    const strategy=EUROPE_CAMPAIGN_STRATEGIES[plan?.strategyId],objective=EUROPE_CAMPAIGN_OBJECTIVES[plan?.objectiveId];
    if(!strategy||!objective||campaign||Number(state.corporationEuropeShare||0)>=60||!state.spendMoney(EUROPE_ENTRY_PRICE))return;
    const allocation={...plan.allocation};
    const forecast=getEuropeCampaignForecast({strategyId:plan.strategyId,objectiveId:plan.objectiveId,allocation,marketFactor:campaignFactor(),development:state.corporationEuropeDevelopment,veltrixRevealed:Number(state.corporationEuropeCampaignsWon||0)>0});
    const development=state.corporationEuropeDevelopment||{},promotionMultiplier=1+Number(development.promotion||0)*.06;
    const checkpoints=CHECKPOINT_WINDOWS.map(([from,to])=>Math.round(randomBetween(from,to)));
    campaign={strategy:plan.strategyId,strategyConfig:strategy,objective:plan.objectiveId,objectiveConfig:objective,allocation,forecast,name:`${strategy.icon} ${strategy.name}`,base:forecast.potentialGain,income:forecast.incomeMultiplier,reputationBonus:forecast.reputationBonus,successChance:forecast.chance,promotionMultiplier,start:performance.now(),bonus:0,nextCheckpoint:0,activeEvent:null,log:[],checkpoints,usedEventIds:[]};
    setCampaignRegionLock();renderCampaign();timer=setInterval(tickCampaign,200);
  }

  function showAbortConfirm(){
    if(!campaign)return;
    panelMode='campaign-abort';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">🇪🇺 Активная кампания</div><h2>Прервать кампанию?</h2><small>Таймер продолжает идти</small></div></div><div class="corp-abort-confirm"><strong>Это решение повлияет на Европу.</strong><p class="corp-note">Стоимость кампании и расходы на решения не возвращаются. Репутация и перспективы снизятся, конкуренция и последствия вырастут.</p><div class="corp-abort-actions"><button id="corp-abort-back">Продолжить кампанию</button><button id="corp-abort-confirm" class="corp-abort">Подтвердить прерывание</button></div></div>`;
    host.querySelector('#corp-abort-back')?.addEventListener('click',renderCampaign);
    host.querySelector('#corp-abort-confirm')?.addEventListener('click',abortCampaign);
  }

  function abortCampaign(){
    if(!campaign)return;
    const beforeReputation=Number(state.corporationInternationalReputation||0),resultLog=[...campaign.log];
    clearInterval(timer);timer=null;campaign=null;
    state.applyCorporationEuropeOutcome?.('abort');
    const reputationDelta=Number(state.corporationInternationalReputation||0)-beforeReputation;
    setCampaignRegionLock();panelMode='result';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Кампания завершена досрочно</div><h2>🇪🇺 Европа</h2></div></div><div class="corp-result"><div class="corp-result-icon">↩️</div><h3>Кампания прервана</h3><p>Вложения в эту попытку потеряны, а конкуренты воспользовались уходом Code Empire.</p><p>Доля рынка: <b>${Number(state.corporationEuropeShare||0).toFixed(1)}%</b></p><p>Репутация Европы: <b>${fmt(state.corporationEuropeReputation)}/100 ⭐</b></p><p>Международная репутация: <b>${reputationDelta<0?reputationDelta:'без изменений'} ⭐</b></p>${resultLog.length?`<div class="corp-result-log"><b>Принятые решения</b>${resultLog.map(x=>`<div>• ${x}</div>`).join('')}</div>`:''}<button id="corp-abort-ok">Вернуться в Европу</button></div>`;
    resetSideScroll(host);
    host.querySelector('#corp-abort-ok')?.addEventListener('click',openEurope);
    window.dispatchEvent(new CustomEvent('corporation-campaign-state-changed'));
  }

  function tickCampaign(){if(!campaign||state.stage!=='corporation'){clearInterval(timer);timer=null;return;}const elapsed=performance.now()-campaign.start,remaining=Math.max(0,CAMPAIGN_DURATION-elapsed),progress=Math.min(1,elapsed/CAMPAIGN_DURATION);const bar=screen.querySelector('#corp-campaign-bar');if(bar)bar.style.width=`${progress*100}%`;const clock=screen.querySelector('#corp-campaign-time');if(clock){const sec=Math.ceil(remaining/1000);clock.textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}if(!campaign.activeEvent&&campaign.nextCheckpoint<campaign.checkpoints.length&&elapsed>=campaign.checkpoints[campaign.nextCheckpoint]){const index=campaign.nextCheckpoint;campaign.activeEvent=pickEvent(index);campaign.nextCheckpoint++;showCampaignEvent();}if(remaining<=0)finishCampaign();}

  function showCampaignEvent(){const host=screen.querySelector('#corp-campaign-event');if(!host||!campaign?.activeEvent)return;const event=campaign.activeEvent;host.innerHTML=`<div class="corp-event"><strong>${event.icon} ${event.title}</strong><p>${event.text}</p><div class="corp-strategies">${event.choices.map((choice,i)=>`<button data-corp-event-choice="${i}" ${choice.cost?`data-corp-choice-cost="${choice.cost}"`:''}>${choice.label}</button>`).join('')}</div></div>`;host.querySelectorAll('[data-corp-event-choice]').forEach(b=>b.addEventListener('click',()=>resolveCampaignEvent(Number(b.dataset.corpEventChoice))));updateHud();}

  function resolveCampaignEvent(index){if(!campaign?.activeEvent)return;const event=campaign.activeEvent,choice=event.choices[index];if(!choice)return;if(choice.cost&&!state.spendMoney(choice.cost))return;const bonus=Number(choice.bonus||0);campaign.bonus+=bonus>0?bonus*campaign.promotionMultiplier:bonus;if(choice.income)campaign.income*=choice.income;campaign.log.push(`${event.icon} ${choice.note}`);campaign.activeEvent=null;const host=screen.querySelector('#corp-campaign-event');if(host)host.innerHTML='<p class="corp-note">✓ Решение принято. Кампания продолжается.</p>';}

  function returnLostShareToMarket(loss,strategyId){
    if(loss<=0)return;
    const pressure=EUROPE_CAMPAIGN_STRATEGIES[strategyId]?.pressure||EUROPE_CAMPAIGN_STRATEGIES.ads.pressure;
    state.corporationEuropeNexoraShare=Math.round((Number(state.corporationEuropeNexoraShare||0)+loss*pressure.nexora)*10)/10;
    state.corporationEuropeVeltrixShare=Math.round((Number(state.corporationEuropeVeltrixShare||0)+loss*pressure.veltrix)*10)/10;
    state.corporationEuropeOtherShare=Math.round((100-Number(state.corporationEuropeShare||0)-state.corporationEuropeNexoraShare-state.corporationEuropeVeltrixShare)*10)/10;
  }

  function finishCampaign(forcedOutcome=null){
    clearInterval(timer);timer=null;if(!campaign)return;
    if(campaign.activeEvent){campaign.bonus-=2;campaign.log.push(`${campaign.activeEvent.icon} Решение не принято вовремя — рынок воспользовался паузой.`);campaign.activeEvent=null;}
    const activeCampaign=campaign;
    const outcome=resolveEuropeCampaign({chance:activeCampaign.successChance,decisionBonus:activeCampaign.bonus,forcedType:forcedOutcome});
    const beforeShare=Number(state.corporationEuropeShare||0),beforeInternationalReputation=Number(state.corporationInternationalReputation||0);
    let reputationGain=0;
    state.corporationEuropeLastCampaignStrategy=activeCampaign.strategy;
    if(outcome.type==='failure'){
      const loss=Math.min(beforeShare,Math.max(.5,Math.round(activeCampaign.base*.18*10)/10));
      const incomePerShare=beforeShare>0?Number(state.corporationEuropeIncomePerSecond||0)/beforeShare:0;
      state.corporationEuropeShare=Math.max(0,Math.round((beforeShare-loss)*10)/10);
      state.corporationEuropeIncomePerSecond=Math.round(state.corporationEuropeShare*incomePerShare);
      returnLostShareToMarket(loss,activeCampaign.strategy);
      state.applyCorporationEuropeOutcome?.('failure');
    }else{
      const rawGain=Math.max(.5,Math.min(18,(activeCampaign.base+activeCampaign.bonus*activeCampaign.promotionMultiplier)*outcome.gainMultiplier));
      state.corporationEuropePendingCampaignOutcome=outcome.type;
      state.corporationEuropeShare=Math.min(60,Math.round((beforeShare+rawGain)*10)/10);
      state.corporationEuropeIncomePerSecond=Math.round(state.corporationEuropeShare*1400*activeCampaign.income);
      reputationGain=(outcome.type==='major'?12:outcome.type==='success'?10:4)+activeCampaign.reputationBonus;
      state.corporationInternationalReputation+=reputationGain;
      state.emitChange();
    }
    const resultGain=Math.round((Number(state.corporationEuropeShare||0)-beforeShare)*10)/10;
    const resultLog=[...activeCampaign.log];
    campaign=null;setCampaignRegionLock();panelMode='result';
    const host=side();if(!host)return;host.classList.remove('hidden');
    const gainText=`${resultGain>0?'+':''}${resultGain.toFixed(1)}%`;
    const reputationDelta=Number(state.corporationInternationalReputation||0)-beforeInternationalReputation;
    const reputationText=reputationDelta>0?`+${reputationDelta}`:reputationDelta<0?`${reputationDelta}`:'без изменений';
    const summary=outcome.type==='failure'?(beforeShare>0?'Конкуренты вернули часть рынка. Следующая попытка будет сложнее.':'Первый выход на рынок не удался. Подготовь более надёжный план следующей кампании.'):outcome.type==='partial'?'План сработал не полностью, но компания сохранила часть результата.':outcome.type==='major'?'Подготовка и решения дали результат выше ожиданий.':'Кампания достигла поставленной цели.';
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Результат кампании</div><h2>🇪🇺 Европа</h2></div></div><div class="corp-result"><div class="corp-result-icon">${outcome.icon}</div><h3>${outcome.title}</h3><div class="big ${resultGain<0?'loss':''}">${gainText}</div><p>${summary}</p><p>Доля рынка: <b>${state.corporationEuropeShare.toFixed(1)}%</b></p><p>Доход Европы: <b>+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек</b></p><p>Международная репутация: <b>${reputationText} ⭐</b></p>${resultLog.length?`<div class="corp-result-log"><b>Решения кампании</b>${resultLog.map(x=>`<div>• ${x}</div>`).join('')}</div>`:''}<button id="corp-result-ok">Продолжить</button></div>`;
    resetSideScroll(host);
    host.querySelector('#corp-result-ok')?.addEventListener('click',()=>{openEurope();const europeSide=side();if(europeSide)europeSide.scrollTop=0;});
    window.dispatchEvent(new CustomEvent('corporation-campaign-state-changed'));
  }

  function renderIntro(){enterCorporationView();screen.innerHTML=worldMarkup()+`<div class="corp-intro"><div class="corp-globe">🌍</div><div class="corp-kicker">Глава 5 · Corporation</div><h1>Code Empire стала корпорацией</h1><p>Теперь перед тобой не офис, а весь мировой рынок. Выбирай регионы на карте и шаг за шагом расширяй присутствие компании.</p><div class="corp-intro-bonus"><small>Стартовый капитал корпорации</small><b>+5 000 000 ₽</b><small>Для первого выхода на новый рынок.</small></div><button id="corp-enter-world">Открыть карту</button></div>`;screen.querySelector('#corp-side')?.classList.add('hidden');screen.querySelector('#corp-enter-world')?.addEventListener('click',()=>{introSeen=true;renderWorld(null);});}

  function renderLocked(titleText,icon){renderWorld(null);const host=side();if(!host)return;host.classList.remove('hidden');host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Corporation</div><h2>${icon} ${titleText}</h2></div><button class="corp-close">✕</button></div><div class="corp-locked-panel"><div class="lock">🔒</div><p>Этот раздел откроется позже. Сейчас проверяем основу Corporation — карту мира и выход в Европу.</p></div>`;bindClose();}

  window.addEventListener('corporation-request-region',event=>{
    if(state.stage!=='corporation'||!['home','europe','north-america'].includes(event.detail)||event.detail==='north-america'&&!state.corporationNorthAmericaUnlocked)return;
    if(screen.querySelector('.corp-world')){openRegion(event.detail);return;}
    renderWorld(event.detail);
  });
  window.addEventListener('corporation-dev-open-world',()=>{if(state.stage==='corporation'){introSeen=true;renderWorld(null);}});
  window.addEventListener('corporation-dev-campaign-event',()=>{if(!campaign||campaign.activeEvent||campaign.nextCheckpoint>=campaign.checkpoints.length)return;const index=campaign.nextCheckpoint;campaign.activeEvent=pickEvent(index);campaign.nextCheckpoint++;showCampaignEvent();});
  window.addEventListener('corporation-dev-campaign-finish',event=>{if(!campaign)return;campaign.activeEvent=null;campaign.nextCheckpoint=campaign.checkpoints.length;finishCampaign(event.detail);});

  document.addEventListener('click',event=>{if(state.stage!=='corporation')return;const nav=event.target.closest?.('.bottom-nav button');if(!nav)return;event.preventDefault();event.stopImmediatePropagation();document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b===nav));if(campaign){renderCampaign();return;}if(nav.dataset.tab==='office')renderWorld(null);else if(nav.dataset.tab==='work')renderWorld('europe');else if(nav.dataset.tab==='growth')renderLocked('Мегасделки','🏆');else renderLocked('Активы','🏢');},true);

  window.addEventListener('stage-change',event=>{if(event.detail!=='corporation')return;setNavigation();enterCorporationView();updateHud();setTimeout(()=>{setNavigation();introSeen?renderWorld(null):renderIntro();},0);});
  state.addEventListener('change',updateHud);
  setInterval(()=>{const now=performance.now(),dt=(now-lastPassive)/1000;lastPassive=now;if(state.stage!=='corporation')return;passiveCarry+=state.corporationIncomePerSecond*dt;const whole=Math.floor(passiveCarry);if(whole>0){passiveCarry-=whole;state.money+=whole;state.emitChange();}},250);
  if(state.stage==='corporation'){setNavigation();enterCorporationView();introSeen=true;renderWorld(null);updateHud();}
}
