# Corporation: North America — Beta 0.1

Второй международный рынок использует пятираундовые Market Quarters без таймера.
Правила и исходные числа зафиксированы согласованным ТЗ North America от 2026-10-02.

## Владельцы состояния и интерфейса

- `GameState.corporationNorthAmerica` — единственное каноническое состояние региона.
- `northAmericaRules.js` — unlock, income, progression, snapshot, generation и расчёт решений.
- `corporationNorthAmericaUI.js` — панель, вызываемая владельцем регионов `corporationUI.js`.
- Существующие Markets navigation, arrows, dots, порядок регионов и transition не изменены.
- UI получает готовые preview из GameState; не рассчитывает rewards и не вызывает RNG.

## Постоянная экономика

Unlock: Reputation ≥40 и существующий `corporationEuropeCampaignsWon` ≥2.
Флаг открытия записывается навсегда; старые подходящие saves автоматически мигрируют.
Этот же флаг включает существующий Deals Tier II. Цена opportunities не масштабируется Tier.

Enterprise и Consumer: Position ×170/сек; Ecosystem: Position ×120/сек.
Предел каждого сегмента 100, суммарно 300 и 46 000/сек. Источник
`corporationIncomeBreakdown.northAmericaTotal` включён в существующий общий passive income;
на него не применяются Europe/Home/Deals множители.

Статусы: Market Entry <40, Foothold <90, Established до Major Player.
Major Player требует одновременно ≥160 и минимум два сегмента ≥50; milestone необратим.
Market Leader: ≥220 после Major Player; 300 блокирует новые quarters.

До Major Player actual gain 0–19/20–29/30–39/40–49/50+ даёт Reputation −1/0/+1/+2/+3.
Первый Major Player quarter получает обычную награду. Все следующие дают ноль.

## Quarter и сохранения

На Start GameState фиксирует Strategy, завершённую Code Cloud specialization/stage,
число приобретённых и полностью развитых SaaS, исходный Ecosystem Position.
Все пять rounds, их templates/variants и weighted Nexora Targets генерируются один раз.
Eligibility карточек и quotas определяются permanent positions на Start; дальнейшее
заполнение сегментов внутри квартала учитывается capacity clipping готовых карточек.

Генератор выбирает из допустимых комбинаций с проверкой общей fairness: минимум 4
представительства каждого из трёх сегментов или 6 каждого из двух. Mixed cards
считаются для обоих сегментов. Counteroffer не используется для выполнения quotas.
Нет дублей template в раунде; Major Opportunity и Counteroffer максимум по одному.
При одном незаполненном сегменте остаются две разные карточки.

Normal rewards: `(base + Asset bonus) × matching Strategy × pre-round pressure`,
затем Math.round и clipping с учётом permanent Position + temporary gains.
Counteroffer: фиксированные +3 в single-segment Target и Momentum −20, только clipping.
Target −5; ignored/Skip — точный штраф template; Momentum всегда 0–100.
Pressure 0–29/30–59/60–79/80–100: ×1.10/×1.00/×0.85/×0.70.

Каждый Confirm получает quarter ID и ожидаемый round index. Устаревшее действие
отклоняется. Стоимость, gains, Momentum и history записываются в одном Corporation save.
При ошибке записи транзакция откатывается, решение можно повторить.

На пятом раунде одновременно применяются permanent positions, Reputation и milestones;
activeQuarter очищается, сохраняется `lastResult` как квитанция завершения и pending UI.
Повторное завершение невозможно. После просмотра результата/первого milestone квитанция
закрывается отдельным action. Reload не вызывает generation, не меняет snapshot и
не выполняет offline progression. Cancel/restart отсутствуют; бесплатно доступен Skip.

## Проверки и ручной smoke-test

Автоматические проверки: `npm test`, `npm run build`, `git diff --check`.
Новые rules/state/UI tests проверяют пороги, все templates, generation, snapshot,
capacity, cash, storage failure, duplicate actions, save/load и milestones.

1. Запустить `npm run dev`, открыть показанный localhost URL.
2. Через существующую DEV-панель перейти в Corporation и подготовить условия
   «Северная Америка». Открыть регион, подтвердить одноэкранное знакомство.
3. Начать квартал, выбрать Strategy. Выбор карточки должен только выделить её;
   деньги списываются после Confirm. Проверить badge Target и конечный reward.
4. Пройти два раунда, перезагрузить страницу, выбрать Continue Quarter:
   Round 3, карточки, Target, Momentum, snapshot и gains сохраняются.
5. Завершить остальные раунды; проверить result, рост постоянного дохода и Reputation.
   Продолжить к overview; после повторного reload результат не начисляется снова.
6. При нехватке денег карточки остаются видимыми; каждый раунд доступен через
   подтверждённый Skip. Через Assets можно проверить, что текущий квартал
   сохраняет старые бонусы, а следующий использует завершённое развитие.

Поздние состояния capacity/Major Player/Market Leader/300 покрыты автоматическими
тестами; полный баланс и длительное ручное прохождение оценивает пользователь.

## North America UX / Localization Fix

Отображаемые направления: «Компании», «Аудитория», «Партнёрства»; статусы:
«Старт», «Закрепление», «Сильные позиции», «Крупный игрок», «Лидер рынка».
Общий модуль `src/ui/northAmericaPresentation.js` локализует панель, маркер карты
и карточку Markets. Внутренние IDs, игровой content и математические тесты не изменены.

Help v2 — один экран в существующей региональной панели, с объяснением дохода,
партнёрств, пяти Round, стратегии +20% и последствий выбора цели Nexora.
Кнопка «?» доступна повторно, в том числе при активном квартале или результате;
возврат сохраняет выбор и не подтверждает решения/квитанцию результата.

`CURRENT_NORTH_AMERICA_INTRO_VERSION = 2`. В том же Corporation save сохраняется
`introSeenVersion`. Legacy `introSeen = true` без версии трактуется как v1,
false/отсутствие — v0. Закрытие Help записывает v2 существующей атомарной операцией
GameState; при ошибке записи Help остаётся доступным для повторной попытки.
Версии выше текущей сохраняются. Нового storage нет, квартал/RNG не меняются.

Layout использует существующий game-shell между HUD и bottom navigation
(основа приложения уже использует `100dvh`). Для North America резервируется
верхняя полоса переключателя регионов; панель прокручивается внутри,
заголовок и закрытие sticky. При открытии панели/Help scroll сбрасывается.
У открытой North America `corp-world` использует `overflow: clip`: это устраняет
скрытую прокрутку карты браузером при фокусировке нижней кнопки, из-за которой
верх панели уходил за viewport. Стиль ограничен этим регионом, навигация не меняется.

Overview стал компактнее; пустой блок бонусов скрыт. Партнёрства имеют раскрываемую
подсказку. Следующий статус показывает оставшиеся позиции, а при total ≥160
и недостатке двух направлений ≥50 — недостающее условие. В результате видна
фактическая Reputation, включая 0 после достижения «Крупного игрока».

Ручная QA: 1440×900, 1280×720 и 390×844. Проверять overview, Help, стратегию,
активный квартал, результат, «Крупный игрок» и 300/300; прокрутить панель до конца,
проверить видимость закрытия и доступность CTA. Закрыть/открыть регион и Help:
верх должен быть виден, карта не должна сдвигаться. Reload после закрытия Help
не должен показывать его автоматически; «?» должен открывать тот же экран.
