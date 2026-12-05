/* ============================================================
   ПИЦЦА-СЛОТЫ v3.6 — Мини-игры
   ============================================================ */

const INGREDIENTS = {
  dough:   { name: 'Тесто',    icon: '🫓', type: 'base',      rarity: 'common',   color: '#b0b0b0', dropWeight: 0,  price: 0,  sellPrice: 0,  topBonus: 0 },
  sauce_tomato:  { name: 'Кетчуп',   img: 'img/sauce_tomato.png', type: 'ingredient', rarity: 'common',   color: '#e74c3c', dropWeight: 15, price: 3,  sellPrice: 1,  topBonus: 2 },
  sauce_mayo:    { name: 'Майонез',  img: 'img/sauce_mayo.png',   type: 'ingredient', rarity: 'common',   color: '#ecf0f1', dropWeight: 15, price: 3,  sellPrice: 1,  topBonus: 2 },
  sauce_sour:    { name: 'Сметана',  img: 'img/sauce_sour.png',   type: 'ingredient', rarity: 'common',   color: '#ecf0f1', dropWeight: 10, price: 4,  sellPrice: 2,  topBonus: 3 },
  sauce_mush:    { name: 'Грибной',  img: 'img/sauce_mush.png',   type: 'ingredient', rarity: 'uncommon', color: '#d35400', dropWeight: 8,  price: 6,  sellPrice: 4,  topBonus: 4 },
  sauce_cheese:  { name: 'Сырный',   img: 'img/sauce_cheese.png', type: 'ingredient', rarity: 'rare',     color: '#f1c40f', dropWeight: 5,  price: 10, sellPrice: 8,  topBonus: 6 },
  sausage: { name: 'Салями',   img: 'img/sausage.png',  type: 'ingredient', rarity: 'common',   color: '#c0392b', dropWeight: 15, price: 5,  sellPrice: 3,  topBonus: 3 },
  cheese:  { name: 'Сыр',      img: 'img/cheese.png',   type: 'ingredient', rarity: 'common',   color: '#f1c40f', dropWeight: 15, price: 8,  sellPrice: 6,  topBonus: 4 },
  tomato:  { name: 'Томат',    img: 'img/tomato.png',   type: 'ingredient', rarity: 'common',   color: '#e74c3c', dropWeight: 15, price: 8,  sellPrice: 6,  topBonus: 4 },
  mushroom:{ name: 'Грибы',    img: 'img/mushroom.png', type: 'ingredient', rarity: 'common',   color: '#a67c52', dropWeight: 12, price: 10, sellPrice: 8,  topBonus: 5 },
  pepperoni:{name: 'Пепперони',img: 'img/pepperoni.png',type: 'ingredient', rarity: 'uncommon', color: '#e74c3c', dropWeight: 8,  price: 15, sellPrice: 13, topBonus: 7 },
  pepper:  { name: 'Перец',    img: 'img/pepper.png',   type: 'ingredient', rarity: 'uncommon', color: '#2ecc71', dropWeight: 8,  price: 15, sellPrice: 13, topBonus: 7 },
  olive:   { name: 'Оливки',   img: 'img/olive.png',    type: 'ingredient', rarity: 'rare',     color: '#2c3e50', dropWeight: 4,  price: 30, sellPrice: 28, topBonus: 12 },
  pineapple:{name: 'Ананас',   img: 'img/pineapple.png',type: 'ingredient', rarity: 'legendary',color: '#f1c40f', dropWeight: 2,  price: 80, sellPrice: 78, topBonus: 25 },
};

const RARITY_LABELS = { common: 'Обычный', uncommon: 'Необычный', rare: 'Редкий', legendary: 'Легендарный' };

const CASES = [
  { id: 'c1', name: 'Бомж-кейс', price: 5, color: '#8b949e', image: 'img/box1.png', desc: 'Самое дешевое', drops: ['sauce_tomato', 'sauce_mayo', 'sausage', 'cheese'] },
  { id: 'c2', name: 'Овощной', price: 20, color: '#5cd65c', image: 'img/box2.png', desc: 'Много травы', drops: ['tomato', 'mushroom', 'pepper', 'sauce_sour'] },
  { id: 'c3', name: 'Мясной', price: 40, color: '#ff5e3a', image: 'img/box3.png', desc: 'Для хищников', drops: ['sausage', 'pepperoni', 'sauce_mayo', 'cheese'] },
  { id: 'c4', name: 'Грибной', price: 80, color: '#b96dff', image: 'img/box4.png', desc: 'Оливки и грибы', drops: ['mushroom', 'olive', 'sauce_mush', 'sauce_cheese'] },
  { id: 'c5', name: 'Золотой', price: 200, color: '#ffd700', image: 'img/box5.png', desc: 'Ананасы и сыр', drops: ['pineapple', 'olive', 'sauce_cheese', 'pepperoni'] }
];

const FREE_SPIN_COOLDOWN = 30 * 60 * 1000;
const FREE_SPIN_COUNT = 3;
const CASE_ANIM_ITEMS = 40;
const STORAGE_KEY = 'pizzaSlots_v3_6';

const defaultState = {
  coins: 50, jackpots: 0, freeSpinsLeft: 0, lastFreeSpinClaim: 0, inventory: {}, pizzas: [],
  records: { maxCoins: 50, totalJackpots: 0, totalPizzas: 0, totalSpins: 0, totalEarned: 0 },
  craftSelection: {},
};

let state = loadState();
let activeCase = CASES[0];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = structuredClone(defaultState);
      s.inventory['dough'] = Infinity;
      return s;
    }
    const saved = JSON.parse(raw);
    const inv = {};
    Object.keys(INGREDIENTS).forEach(id => { inv[id] = (saved.inventory && saved.inventory[id]) || 0; });
    inv['dough'] = Infinity;

    return {
      ...structuredClone(defaultState),
      ...saved,
      inventory: inv,
      records: { ...defaultState.records, ...(saved.records || {}) },
      craftSelection: saved.craftSelection || {},
    };
  } catch (e) {
    const s = structuredClone(defaultState);
    s.inventory['dough'] = Infinity;
    return s;
  }
}

function saveState() {
  try {
    const stateToSave = structuredClone(state);
    if (stateToSave.inventory) stateToSave.inventory['dough'] = 0; 
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave)); 
  } catch (e) {}
}

const $ = id => document.getElementById(id);

const coinsTop = $('coinsTop');
const pizzasTop = $('pizzasTop');
const jackpotsTop = $('jackpotsTop');
const casesGrid = $('casesGrid');
const currentCaseName = $('currentCaseName');
const caseTrack = $('caseTrack');
const caseWindow = document.querySelector('.case-window');
const messageEl = $('message');
const spinBtn = $('spinBtn');
const freeSpinBtn = $('freeSpinBtn');
const soundBtn = $('soundBtn');
const freeTimer = $('freeTimer');
const prizesListEl = $('prizesList');
const backToCasesBtn = $('backToCasesBtn');

const recipeToppingsEl = $('recipeToppings');
const craftBtn = $('craftBtn');
const craftResultEl = $('craftResult');
const craftPriceEl = $('craftPrice');
const craftBreakdownEl = $('craftBreakdown');
const pizzaGalleryEl = $('pizzaGallery');
const pizzasMadeCountEl = $('pizzasMadeCount');

const shopGridEl = $('shopGrid');
const sellPizzasBtn = $('sellPizzasBtn');
const invGridEl = $('invGrid');
const sellAllBtn = $('sellAllBtn');
const sellAllHint = $('sellAllHint');
const recordsEl = $('records');
const resetRecordsBtn = $('resetRecordsBtn');

// МИНИ-ИГРЫ
const tapGrid = $('tapGrid');
const startTapGameBtn = $('startTapGameBtn');
const tapTimeEl = $('tapTime');
const tapScoreEl = $('tapScore');
const barPointer = $('barPointer');
const throwBarBtn = $('throwBarBtn');
const barResult = $('barResult');

let spinning = false;
let soundOn = true;
let audioCtx = null;

function rollFrom(table) {
  const total = table.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * total;
  for (const item of table) {
    r -= item.weight;
    if (r <= 0) return item.id;
  }
  return table[0].id;
}

function getActiveDropTable() { return activeCase.drops.map(id => ({ id, weight: INGREDIENTS[id].dropWeight })); }
function getActiveBestTable() { return getActiveDropTable().filter(({ id }) => ['rare', 'legendary'].includes(INGREDIENTS[id].rarity)); }
const rollIngredient = () => rollFrom(getActiveDropTable());
const rollBestIngredient = () => { const best = getActiveBestTable(); return best.length ? rollFrom(best) : rollIngredient(); };

function initAudio() { if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } }
function beep(freq, duration = 0.08, type = 'square', volume = 0.05) {
  if (!soundOn || !audioCtx) return;
  const ctx = audioCtx; const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
}
const playTick = () => beep(700 + Math.random() * 300, 0.025, 'square', 0.025);
const playWin = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.15, 'triangle', 0.07), i * 90));
const playLose = () => { beep(300, 0.15, 'sawtooth', 0.04); setTimeout(() => beep(200, 0.25, 'sawtooth', 0.04), 120); };
const playJackpot = () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'sine', 0.08), i * 80));
const playCoin = () => beep(1300, 0.05, 'square', 0.05);

function spawnConfetti(count = 25) {
  const emojis = ['🍕','🧀','🍅','🌶️','⭐','🎉','🥓'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div'); el.className = 'confetti';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + 'vw'; el.style.top = '-50px';
    el.style.animationDuration = (1.5 + Math.random() * 1.5) + 's'; el.style.animationDelay = (Math.random() * 0.5) + 's';
    document.body.appendChild(el); setTimeout(() => el.remove(), 3500);
  }
}

let toastTimer = null;
function showToast(text) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = text; requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function updateStats(bump = false) {
  coinsTop.textContent = state.coins;
  pizzasTop.textContent = state.pizzas.length;
  jackpotsTop.textContent = state.jackpots;
  if (bump) {
    [coinsTop, pizzasTop].forEach(el => { el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 250); });
  }
}
function setMessage(text, type = '') { messageEl.textContent = text; messageEl.className = 'message' + (type ? ' ' + type : ''); }
function trackMaxCoins() { if (state.coins > state.records.maxCoins) state.records.maxCoins = state.coins; }

/* РЕНДЕР КЕЙСОВ */
function renderCases() {
  casesGrid.innerHTML = '';
  CASES.forEach(c => {
    const el = document.createElement('div'); el.className = 'case-card'; el.style.borderColor = c.color;
    el.innerHTML = `<div class="case-img" style="background-image: url('${c.image}');"></div><div class="case-info"><h3 style="color:${c.color}">${c.name}</h3><div class="case-price">${c.price} 🍕</div><div class="case-desc">${c.desc}</div></div>`;
    el.addEventListener('click', () => selectCase(c)); casesGrid.appendChild(el);
  });
}

function selectCase(c) {
  activeCase = c; currentCaseName.textContent = `Кейс: ${c.name} (${c.price} 🍕)`;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active', 'hidden'));
  document.querySelector('.tab[data-tab="cases"]').classList.remove('active');
  document.getElementById('panel-cases').classList.remove('active'); document.getElementById('panel-cases').classList.add('hidden');
  const slotPanel = document.getElementById('panel-slots'); slotPanel.classList.remove('hidden'); slotPanel.classList.add('active');
  buildCaseTrack(activeCase.drops[0]); caseTrack.style.transform = 'translateX(0)';
  updateSpinButtons(); renderPrizesList();
}

backToCasesBtn.addEventListener('click', () => {
  document.getElementById('panel-slots').classList.remove('active'); document.getElementById('panel-slots').classList.add('hidden');
  const casePanel = document.getElementById('panel-cases'); casePanel.classList.remove('hidden'); casePanel.classList.add('active');
  document.querySelector('.tab[data-tab="cases"]').classList.add('active');
});

function makeCaseItem(ingredientId) {
  const ing = INGREDIENTS[ingredientId]; const el = document.createElement('div'); el.className = 'case-item';
  const visual = ing.img ? `<img src="${ing.img}" class="ing-img" alt="${ing.name}">` : `<div class="ci-icon">${ing.icon}</div>`;
  el.innerHTML = `${visual}<div class="ci-name">${ing.name}</div><div class="ci-bar" style="background:${ing.color};box-shadow:0 0 8px ${ing.color}"></div>`;
  return el;
}

function getCaseItemWidth() { const firstItem = caseTrack.querySelector('.case-item'); return firstItem ? firstItem.getBoundingClientRect().width : 100; }

function buildCaseTrack(finalId) {
  caseTrack.innerHTML = '';
  for (let i = 0; i < CASE_ANIM_ITEMS - 1; i++) caseTrack.appendChild(makeCaseItem(rollIngredient()));
  caseTrack.appendChild(makeCaseItem(finalId));
  for (let i = 0; i < 10; i++) caseTrack.appendChild(makeCaseItem(rollIngredient()));
  caseTrack.style.transition = 'none'; caseTrack.style.transform = 'translateX(0)'; void caseTrack.offsetWidth;
}

function animateCaseTo(finalId, duration) {
  return new Promise(resolve => {
    buildCaseTrack(finalId); void caseTrack.offsetWidth;
    const itemWidth = getCaseItemWidth(); const windowWidth = caseWindow.clientWidth;
    const targetIndex = CASE_ANIM_ITEMS - 1; const finalLeft = targetIndex * itemWidth;
    const jitter = (Math.random() - 0.5) * (itemWidth * 0.6);
    const distance = finalLeft - (windowWidth / 2 - itemWidth / 2) + jitter;
    let tickCount = 0; const tickInterval = setInterval(() => { if (tickCount++ % 2 === 0) playTick(); }, 70);
    caseTrack.style.transition = `transform ${duration}ms cubic-bezier(0.12, 0.8, 0.25, 1)`;
    caseTrack.style.transform = `translateX(-${distance}px)`;
    setTimeout(() => { clearInterval(tickInterval); resolve(); }, duration + 30);
  });
}

async function doSpin(useBestTable = false) {
  if (spinning) return null; spinning = true; spinBtn.disabled = true; freeSpinBtn.disabled = true;
  const finalId = useBestTable ? rollBestIngredient() : rollIngredient();
  await animateCaseTo(finalId, 1600);
  state.inventory[finalId] = (state.inventory[finalId] || 0) + 1; state.records.totalSpins++;
  const ing = INGREDIENTS[finalId]; let msg = `Получено: ${ing.name} (${RARITY_LABELS[ing.rarity]})`; let type = '';
  if (ing.rarity === 'legendary') { state.jackpots++; state.records.totalJackpots++; msg = `🎉 ДЖЕКПОТ! ${ing.name}!`; type = 'jackpot'; playJackpot(); spawnConfetti(40); }
  else if (ing.rarity === 'rare') { type = 'win'; playWin(); spawnConfetti(15); }
  else if (ing.rarity === 'uncommon') { type = 'win'; playWin(); }
  else playCoin();
  setMessage(msg, type); spinning = false; saveState(); updateStats(false);
  renderCraft(); renderShop(); renderInventory(); updateSpinButtons(); return finalId;
}

async function paidSpin() {
  if (spinning) return;
  if (state.coins < activeCase.price) { setMessage(`😅 Мало монет! Нужно ${activeCase.price} 🍕`, 'lose'); return; }
  initAudio(); state.coins -= activeCase.price; trackMaxCoins(); updateStats(true); saveState();
  await doSpin(false); updateStats(false);
  if (state.coins < activeCase.price && state.freeSpinsLeft === 0 && !isFreeSpinReady()) {
    setTimeout(() => { state.coins += 50; updateStats(true); setMessage('👨‍🍳 Шеф угощает! +50 🍕', 'win'); playWin(); saveState(); }, 1500);
  }
}

function isFreeSpinReady() { return Date.now() - state.lastFreeSpinClaim >= FREE_SPIN_COOLDOWN; }
function claimFreeSpins() {
  if (!isFreeSpinReady()) return;
  state.lastFreeSpinClaim = Date.now(); state.freeSpinsLeft = FREE_SPIN_COUNT; saveState();
  showToast(`🎁 +${FREE_SPIN_COUNT} бесплатных спина!`); playWin(); spawnConfetti(20); updateFreeSpinUI(); updateSpinButtons();
}
async function freeSpin() {
  if (spinning || state.freeSpinsLeft <= 0) return;
  initAudio(); state.freeSpinsLeft--; saveState(); updateFreeSpinUI(); setMessage('🎁 Бесплатный спин — только лучшее!');
  await doSpin(true); updateFreeSpinUI(); updateStats(false);
}

let freeTimerInterval = null;
function updateFreeSpinUI() {
  const ready = isFreeSpinReady();
  if (state.freeSpinsLeft > 0) { freeTimer.textContent = `🎁 Осталось бесплатных: ${state.freeSpinsLeft}`; freeTimer.className = 'free-timer ready'; }
  else if (ready) { freeTimer.textContent = '🎁 Бесплатные спины готовы!'; freeTimer.className = 'free-timer ready'; }
  else {
    const remain = FREE_SPIN_COOLDOWN - (Date.now() - state.lastFreeSpinClaim);
    freeTimer.textContent = `🎁 Бесплатные спины через ${String(Math.floor(remain / 60000)).padStart(2,'0')}:${String(Math.floor((remain % 60000) / 1000)).padStart(2,'0')}`;
    freeTimer.className = 'free-timer';
  }
}
function startFreeTimer() { if (freeTimerInterval) clearInterval(freeTimerInterval); freeTimerInterval = setInterval(updateFreeSpinUI, 1000); }

function updateSpinButtons() {
  const hasPaid = state.coins >= activeCase.price;
  spinBtn.disabled = spinning || !hasPaid; spinBtn.textContent = `🎰 КРУТИТЬ (${activeCase.price} 🍕)`;
  const ready = isFreeSpinReady();
  if (state.freeSpinsLeft > 0) { freeSpinBtn.disabled = spinning; freeSpinBtn.textContent = `🎁${state.freeSpinsLeft}`; }
  else if (ready) { freeSpinBtn.disabled = spinning; freeSpinBtn.textContent = '🎁'; }
  else { freeSpinBtn.disabled = true; freeSpinBtn.textContent = '⏳'; }
}

/* КРАФТ */
function calcCraftPrice() {
  let total = 10; const chosen = Object.keys(state.craftSelection).filter(id => state.craftSelection[id]);
  chosen.forEach(id => { total += INGREDIENTS[id].topBonus; }); return { total, chosen };
}
function canCraft() {
  const chosen = Object.keys(state.craftSelection).filter(id => state.craftSelection[id]);
  return chosen.length > 0 && chosen.every(id => INGREDIENTS[id].type === 'base' || (state.inventory[id] || 0) > 0);
}
function renderCraft() {
  recipeToppingsEl.innerHTML = ''; const allIds = Object.keys(INGREDIENTS);
  allIds.forEach(id => {
    const ing = INGREDIENTS[id]; const isBase = ing.type === 'base';
    const have = isBase || (state.inventory[id] || 0) > 0; const selected = isBase || !!state.craftSelection[id];
    const visual = ing.img ? `<img src="${ing.img}" class="ing-img" alt="${ing.name}">` : `<div class="icon">${ing.icon}</div>`;
    const slot = document.createElement('div'); slot.className = 'ingredient-slot toggle' + (have ? ' have' : '') + (selected ? ' selected' : '');
    const bonusText = isBase ? '' : `<span style="color:${ing.color}">+${ing.topBonus}</span>`;
    slot.innerHTML = `${visual}<div class="name">${ing.name} ${bonusText}</div><div class="count">${isBase ? '✓ ∞' : (have ? '✓' : '✗') + ' ' + (isBase ? '' : (state.inventory[id] || 0))}</div>`;
    if (!isBase) slot.addEventListener('click', () => { if (!have) { showToast('❌ Нет в инвентаре'); return; } state.craftSelection[id] = !state.craftSelection[id]; saveState(); renderCraft(); });
    recipeToppingsEl.appendChild(slot);
  });
  const { total, chosen } = calcCraftPrice();
  craftPriceEl.textContent = total;
  craftBreakdownEl.textContent = chosen.length ? `Топпинги: ` + chosen.map(id => `${INGREDIENTS[id].name} +${INGREDIENTS[id].topBonus}`).join(', ') : 'Выбери соусы и топпинги (тесто уже есть)';
  craftBtn.disabled = !canCraft();
  craftResultEl.textContent = canCraft() ? '✅ Всё есть — жми «Испечь»!' : (chosen.length === 0 ? 'Выбери хотя бы один ингредиент' : 'Не хватает ингредиентов');
  pizzaGalleryEl.innerHTML = ''; pizzasMadeCountEl.textContent = state.pizzas.length;
  if (state.pizzas.length === 0) pizzaGalleryEl.innerHTML = '<p class="empty">Пока пусто... собери первую пиццу!</p>';
  else state.pizzas.slice(-30).forEach(p => { const el = document.createElement('div'); el.className = 'pizza-icon'; el.textContent = p.emoji || '🍕'; el.title = `Ценность: ${p.value} 🍕`; pizzaGalleryEl.appendChild(el); });
}
function craftPizza() {
  if (!canCraft()) { craftResultEl.textContent = '❌ Не хватает ингредиентов!'; playLose(); return; }
  const { total, chosen } = calcCraftPrice(); chosen.forEach(id => { if (INGREDIENTS[id].type !== 'base') state.inventory[id]--; });
  const pizza = { emoji: '🍕', value: total, toppings: chosen.slice(), created: Date.now() };
  state.pizzas.push(pizza); state.records.totalPizzas++; state.craftSelection = {};
  saveState(); renderCraft(); renderShop(); renderInventory(); updateStats(true);
  craftResultEl.textContent = `🎉 Пицца за ${total} 🍕 испечена! Продай её в магазине.`; playWin(); spawnConfetti(20); showToast(`🍕 Пицца на ${total} 🍕 испечена!`);
}

/* МАГАЗИН */
function renderShop() {
  shopGridEl.innerHTML = '';
  Object.entries(INGREDIENTS).forEach(([id, ing]) => {
    if (ing.type === 'base') return; const canAfford = state.coins >= ing.price;
    const visual = ing.img ? `<img src="${ing.img}" class="ing-img" alt="${ing.name}">` : `<div class="icon">${ing.icon}</div>`;
    const item = document.createElement('div'); item.className = 'shop-item';
    item.innerHTML = `${visual}<div class="name">${ing.name}</div><div class="rarity" style="color:${ing.color}">${RARITY_LABELS[ing.rarity]}</div><div class="price">${ing.price} 🍕</div><button data-buy="${id}" ${canAfford ? '' : 'disabled'}>Купить</button>`;
    shopGridEl.appendChild(item);
  });
  shopGridEl.querySelectorAll('button[data-buy]').forEach(btn => btn.addEventListener('click', () => buyIngredient(btn.dataset.buy)));
  sellPizzasBtn.disabled = state.pizzas.length === 0;
}
function buyIngredient(id) {
  const ing = INGREDIENTS[id]; if (state.coins < ing.price) { showToast('❌ Недостаточно монет'); playLose(); return; }
  state.coins -= ing.price; state.inventory[id] = (state.inventory[id] || 0) + 1; saveState(); updateStats(true); renderCraft(); renderShop(); renderInventory(); playCoin(); showToast(`Куплено: ${ing.name}`);
}
function sellPizzas() {
  if (state.pizzas.length === 0) { showToast('❌ Нет пицц для продажи'); return; }
  const count = state.pizzas.length; const totalValue = state.pizzas.reduce((sum, p) => sum + (p.value || 0), 0);
  state.pizzas = []; state.coins += totalValue; state.records.totalEarned += totalValue; trackMaxCoins();
  saveState(); updateStats(true); renderCraft(); renderShop(); renderInventory(); playWin(); spawnConfetti(30); showToast(`💰 Продано ${count} пицц за +${totalValue} 🍕!`);
}

/* ИНВЕНТАРЬ */
function renderInventory() {
  invGridEl.innerHTML = ''; let hasAnything = false; let totalSellValue = 0;
  Object.entries(INGREDIENTS).forEach(([id, ing]) => {
    if (ing.type === 'base') return; const count = state.inventory[id] || 0;
    if (count > 0) hasAnything = true; totalSellValue += count * ing.sellPrice;
    const visual = ing.img ? `<img src="${ing.img}" class="ing-img" alt="${ing.name}">` : `<div class="inv-icon">${ing.icon}</div>`;
    const item = document.createElement('div'); item.className = 'inv-item' + (count === 0 ? ' empty' : '');
    item.innerHTML = `<div class="inv-head">${visual}<div class="inv-name">${ing.name}<div class="inv-rarity" style="color:${ing.color}">${RARITY_LABELS[ing.rarity]}</div></div><div class="inv-count">×${count}</div></div><button data-sell="${id}" ${count > 0 ? '' : 'disabled'}>Продать за ${ing.sellPrice} 🍕</button>`;
    invGridEl.appendChild(item);
  });
  invGridEl.querySelectorAll('button[data-sell]').forEach(btn => btn.addEventListener('click', () => sellIngredient(btn.dataset.sell)));
  sellAllBtn.disabled = !hasAnything; sellAllHint.textContent = hasAnything ? `Всего за всё: ${totalSellValue} 🍕` : 'Инвентарь пуст';
}
function sellIngredient(id) {
  const count = state.inventory[id] || 0; if (count <= 0) return;
  const ing = INGREDIENTS[id]; state.inventory[id]--; state.coins += ing.sellPrice;
  trackMaxCoins(); saveState(); updateStats(true); renderInventory(); renderCraft(); renderShop(); playCoin(); showToast(`Продано: ${ing.name} +${ing.sellPrice} 🍕`);
}
function sellAll() {
  let gained = 0; let sold = 0;
  Object.entries(INGREDIENTS).forEach(([id, ing]) => {
    if (ing.type === 'base') return; const count = state.inventory[id] || 0;
    if (count > 0) { gained += count * ing.sellPrice; sold += count; state.inventory[id] = 0; }
  });
  if (sold === 0) { showToast('Нечего продавать'); return; }
  state.coins += gained; trackMaxCoins(); state.craftSelection = {}; saveState(); updateStats(true); renderInventory(); renderCraft(); renderShop(); playWin(); spawnConfetti(15); showToast(`💰 Продано ${sold} шт. → +${gained} 🍕`);
}

/* РЕКОРДЫ */
function renderRecords() {
  const r = state.records;
  const rows = [ ['💰 Максимум монет', r.maxCoins], ['🎉 Всего джекпотов', r.totalJackpots], ['🍕 Всего пицц', r.totalPizzas], ['🎰 Всего спинов', r.totalSpins], ['💵 Всего заработано', r.totalEarned], ['🔥 Пицц сейчас', state.pizzas.length] ];
  recordsEl.innerHTML = rows.map(([label, value]) => `<div class="record-row"><span class="label">${label}</span><span class="value">${value}</span></div>`).join('');
}

/* ============================================================
   МИНИ-ИГРЫ (ЛОГИКА)
   ============================================================ */

// --- Игра 1: Поймай пиццу ---
let tapGameActive = false;
let tapScore = 0;
let tapTimeLeft = 15;
let tapTimer = null;
let tapSpawnTimer = null;

function initTapGrid() {
  tapGrid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'tap-cell';
    cell.dataset.index = i;
    cell.addEventListener('click', handleTap);
    tapGrid.appendChild(cell);
  }
}

function startTapGame() {
  if (tapGameActive) return;
  tapGameActive = true;
  tapScore = 0;
  tapTimeLeft = 15;
  tapScoreEl.textContent = tapScore;
  tapTimeEl.textContent = tapTimeLeft;
  startTapGameBtn.disabled = true;
  startTapGameBtn.textContent = 'Играем...';
  
  // Очищаем все ячейки
  document.querySelectorAll('.tap-cell').forEach(c => { c.textContent = ''; c.classList.remove('active'); });

  // Таймер игры
  tapTimer = setInterval(() => {
    tapTimeLeft--;
    tapTimeEl.textContent = tapTimeLeft;
    if (tapTimeLeft <= 0) endTapGame();
  }, 1000);

  // Спавн пицц
  spawnPizza();
  tapSpawnTimer = setInterval(spawnPizza, 700);
}

function spawnPizza() {
  if (!tapGameActive) return;
  const cells = document.querySelectorAll('.tap-cell');
  // Убираем старые пиццы
  cells.forEach(c => { c.textContent = ''; c.classList.remove('active'); });
  
  // Ставим новую
  const randomCell = cells[Math.floor(Math.random() * cells.length)];
  randomCell.textContent = '🍕';
  randomCell.classList.add('active');
}

function handleTap(e) {
  if (!tapGameActive) return;
  if (e.target.classList.contains('active')) {
    tapScore++;
    tapScoreEl.textContent = tapScore;
    playCoin();
    e.target.textContent = '';
    e.target.classList.remove('active');
    
    // Бонус за каждый 5-й клик
    if (tapScore % 5 === 0) spawnPizza();
  }
}

function endTapGame() {
  tapGameActive = false;
  clearInterval(tapTimer);
  clearInterval(tapSpawnTimer);
  document.querySelectorAll('.tap-cell').forEach(c => { c.textContent = ''; c.classList.remove('active'); });
  startTapGameBtn.disabled = false;
  startTapGameBtn.textContent = '▶ НАЧАТЬ';
  
  // Начисление монет
  const reward = tapScore * 2;
  state.coins += reward;
  state.records.totalEarned += reward;
  trackMaxCoins();
  saveState();
  updateStats(true);
  
  playWin();
  spawnConfetti(20);
  showToast(`🎉 Поймано ${tapScore} пицц! +${reward} 🍕`);
}

// --- Игра 2: Точный бросок ---
let barGameActive = false;
let barInterval = null;
let barPos = 0;
let barDirection = 1; // 1 = вправо, -1 = влево

function startBarGame() {
  if (barGameActive) return;
  barGameActive = true;
  throwBarBtn.textContent = 'СТОП!';
  barResult.textContent = 'Лови момент...';
  barResult.style.color = 'var(--gold)';
  
  // Скорость движения
  const speed = 2; 
  
  barInterval = setInterval(() => {
    barPos += speed * barDirection;
    if (barPos >= 100) { barPos = 100; barDirection = -1; }
    if (barPos <= 0) { barPos = 0; barDirection = 1; }
    barPointer.style.left = `${barPos}%`;
  }, 15);
}

function stopBarGame() {
  if (!barGameActive) return;
  clearInterval(barInterval);
  barGameActive = false;
  throwBarBtn.textContent = '🎯 БРОСОК';
  
  // Проверка попадания
  // Зеленая зона находится от 40% до 60%
  let reward = 0;
  if (barPos >= 40 && barPos <= 60) {
    // Прямо в центр
    if (barPos >= 47 && barPos <= 53) {
      reward = 100;
      barResult.textContent = '🎯 ИДЕАЛЬНО! +100 🍕';
      barResult.style.color = 'var(--gold)';
      playJackpot();
      spawnConfetti(30);
    } else {
      reward = 30;
      barResult.textContent = '✅ Хорошо! +30 🍕';
      barResult.style.color = 'var(--green)';
      playWin();
    }
  } else {
    barResult.textContent = '❌ Промах!';
    barResult.style.color = 'var(--red)';
    playLose();
  }

  if (reward > 0) {
    state.coins += reward;
    state.records.totalEarned += reward;
    trackMaxCoins();
    saveState();
    updateStats(true);
  }
}

/* ВКЛАДКИ */
function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => { p.classList.remove('active'); p.classList.add('hidden'); });
      
      tab.classList.add('active');
      const targetPanel = document.getElementById('panel-' + tab.dataset.tab);
      targetPanel.classList.remove('hidden');
      targetPanel.classList.add('active');

      if (tab.dataset.tab === 'craft') renderCraft();
      if (tab.dataset.tab === 'shop') renderShop();
      if (tab.dataset.tab === 'inventory') renderInventory();
      if (tab.dataset.tab === 'records') renderRecords();
      if (tab.dataset.tab === 'minigames') {
        if (tapGrid.children.length === 0) initTapGrid();
      }
    });
  });
}

function renderPrizesList() {
  const drops = activeCase.drops.map(id => INGREDIENTS[id]);
  const uniqueDrops = [...new Set(drops.map(i => i.name))];
  prizesListEl.innerHTML = uniqueDrops.map(name => {
    const ing = Object.values(INGREDIENTS).find(i => i.name === name);
    return `<div style="color:${ing.color}">${ing.name}</div>`;
  }).join('');
}

/* ИНИЦИАЛИЗАЦИЯ */
function init() {
  renderCases();
  updateStats();
  setupTabs();
  updateFreeSpinUI();
  startFreeTimer();

  freeSpinBtn.addEventListener('click', () => { if (state.freeSpinsLeft > 0) freeSpin(); else if (isFreeSpinReady()) claimFreeSpins(); });
  freeTimer.addEventListener('click', () => { if (isFreeSpinReady() && state.freeSpinsLeft === 0) claimFreeSpins(); });
  spinBtn.addEventListener('click', paidSpin);
  craftBtn.addEventListener('click', craftPizza);
  sellPizzasBtn.addEventListener('click', sellPizzas);
  sellAllBtn.addEventListener('click', sellAll);

  // Кнопки мини-игр
  startTapGameBtn.addEventListener('click', startTapGame);
  throwBarBtn.addEventListener('click', () => {
    if (barGameActive) stopBarGame();
    else startBarGame();
  });

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn; soundBtn.textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) { initAudio(); beep(700, 0.08, 'sine', 0.05); }
  });

  resetRecordsBtn.addEventListener('click', () => {
    if (!confirm('Сбросить ВЕСЬ прогресс?')) return;
    localStorage.removeItem(STORAGE_KEY); state = loadState();
    updateStats(); renderCraft(); renderShop(); renderInventory(); renderRecords();
    updateFreeSpinUI(); updateSpinButtons(); showToast('🗑️ Прогресс сброшен');
  });

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !spinBtn.disabled && document.getElementById('panel-slots').classList.contains('active')) {
      e.preventDefault(); paidSpin();
    }
  });

  window.addEventListener('resize', () => { if (spinning) return; caseTrack.style.transition = 'none'; caseTrack.style.transform = 'translateX(0)'; });

  trackMaxCoins(); saveState();
}

init();