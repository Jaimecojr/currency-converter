/**
 * CONVERSOR DE DIVISAS
 * Vanilla JS - Sin frameworks, sin innerHTML, sin alert/confirm/prompt
 * Consume API: https://cdn.moneyconvert.net/api/latest.json
 * Fallback local: data/rates.json
 */

// =============================================
// DATOS DE MONEDAS (nombre, emoji de bandera)
// =============================================
const CURRENCY_INFO = {
  USD: { name: 'Dólar Estadounidense', flag: '🇺🇸' },
  EUR: { name: 'Euro',                 flag: '🇪🇺' },
  GBP: { name: 'Libra Esterlina',      flag: '🇬🇧' },
  JPY: { name: 'Yen Japonés',          flag: '🇯🇵' },
  AUD: { name: 'Dólar Australiano',    flag: '🇦🇺' },
  CAD: { name: 'Dólar Canadiense',     flag: '🇨🇦' },
  CHF: { name: 'Franco Suizo',         flag: '🇨🇭' },
  CNY: { name: 'Yuan Chino',           flag: '🇨🇳' },
  MXN: { name: 'Peso Mexicano',        flag: '🇲🇽' },
  BRL: { name: 'Real Brasileño',       flag: '🇧🇷' },
  INR: { name: 'Rupia India',          flag: '🇮🇳' },
  RUB: { name: 'Rublo Ruso',           flag: '🇷🇺' },
  KRW: { name: 'Won Surcoreano',       flag: '🇰🇷' },
  SGD: { name: 'Dólar de Singapur',    flag: '🇸🇬' },
  NOK: { name: 'Corona Noruega',       flag: '🇳🇴' },
  SEK: { name: 'Corona Sueca',         flag: '🇸🇪' },
  DKK: { name: 'Corona Danesa',        flag: '🇩🇰' },
  NZD: { name: 'Dólar Neozelandés',    flag: '🇳🇿' },
  HKD: { name: 'Dólar de Hong Kong',   flag: '🇭🇰' },
  TRY: { name: 'Lira Turca',           flag: '🇹🇷' },
  ZAR: { name: 'Rand Sudafricano',     flag: '🇿🇦' },
  PLN: { name: 'Esloti Polaco',        flag: '🇵🇱' },
  CZK: { name: 'Corona Checa',         flag: '🇨🇿' },
  HUF: { name: 'Forinto Húngaro',      flag: '🇭🇺' },
  ILS: { name: 'Séquel Israelí',       flag: '🇮🇱' },
  ARS: { name: 'Peso Argentino',       flag: '🇦🇷' },
  COP: { name: 'Peso Colombiano',      flag: '🇨🇴' },
  CLP: { name: 'Peso Chileno',         flag: '🇨🇱' },
  PEN: { name: 'Sol Peruano',          flag: '🇵🇪' },
  SAR: { name: 'Riyal Saudí',          flag: '🇸🇦' },
  AED: { name: 'Dírham Emiratí',       flag: '🇦🇪' },
  EGP: { name: 'Libra Egipcia',        flag: '🇪🇬' },
  NGN: { name: 'Naira Nigeriana',      flag: '🇳🇬' },
  IDR: { name: 'Rupia Indonesia',      flag: '🇮🇩' },
  PHP: { name: 'Peso Filipino',        flag: '🇵🇭' },
  MYR: { name: 'Ringgit Malayo',       flag: '🇲🇾' },
  THB: { name: 'Baht Tailandés',       flag: '🇹🇭' },
  VND: { name: 'Dong Vietnamita',      flag: '🇻🇳' },
  PKR: { name: 'Rupia Pakistaní',      flag: '🇵🇰' },
  BDT: { name: 'Taka Bangladesí',      flag: '🇧🇩' },
  UAH: { name: 'Grivna Ucraniana',     flag: '🇺🇦' },
  RON: { name: 'Leu Rumano',           flag: '🇷🇴' },
  BGN: { name: 'Lev Búlgaro',          flag: '🇧🇬' },
  HRK: { name: 'Kuna Croata',          flag: '🇭🇷' },
  RSD: { name: 'Dinar Serbio',         flag: '🇷🇸' },
  ISK: { name: 'Corona Islandesa',     flag: '🇮🇸' },
  KZT: { name: 'Tenge Kazajo',         flag: '🇰🇿' },
  UYU: { name: 'Peso Uruguayo',        flag: '🇺🇾' },
  VES: { name: 'Bolívar Venezolano',   flag: '🇻🇪' },
  DOP: { name: 'Peso Dominicano',      flag: '🇩🇴' },
  GTQ: { name: 'Quetzal Guatemalteco', flag: '🇬🇹' },
  BTC: { name: 'Bitcoin',              flag: '₿' },
  ETH: { name: 'Ethereum',             flag: 'Ξ' },
};

// =============================================
// CONSTANTES DE LA APLICACIÓN
// =============================================
const API_URL      = 'https://cdn.moneyconvert.net/api/latest.json';
const FALLBACK_URL = 'data/rates.json';
const HISTORY_KEY  = 'conversor_historial';
const HISTORY_MAX  = 10;
const DEBOUNCE_MS  = 350;

// =============================================
// ESTADO GLOBAL
// =============================================
let rates         = null;
let fromCurrency  = 'USD';
let toCurrency    = 'EUR';
let debounceTimer = null;
let isOnline      = true;

// =============================================
// REFERENCIAS AL DOM
// =============================================
const amountInput      = document.getElementById('amount-input');
const currencyBadge    = document.getElementById('currency-badge');
const fromFlagEl       = document.getElementById('from-flag');
const fromNameEl       = document.getElementById('from-name');
const toFlagEl         = document.getElementById('to-flag');
const toNameEl         = document.getElementById('to-name');
const rateText         = document.getElementById('rate-text');
const resultAmount     = document.getElementById('result-amount');
const resultCurrency   = document.getElementById('result-currency');
const loadingIndicator = document.getElementById('loading-indicator');
const statusMsg        = document.getElementById('status-msg');
const historyToggleBtn = document.getElementById('history-toggle-btn');
const historyPanel     = document.getElementById('history-panel');
const historyList      = document.getElementById('history-list');
const historyClearBtn  = document.getElementById('history-clear-btn');
const swapBtn          = document.getElementById('swap-btn');

// Custom select elements
const fromWrapper  = document.getElementById('from-custom-select');
const toWrapper    = document.getElementById('to-custom-select');
const fromTrigger  = document.getElementById('from-trigger');
const toTrigger    = document.getElementById('to-trigger');
const fromFilter   = document.getElementById('from-filter');
const toFilter     = document.getElementById('to-filter');
const fromList     = document.getElementById('from-list');
const toList       = document.getElementById('to-list');

// =============================================
// INICIALIZACIÓN
// =============================================
function init() {
  buildCustomSelects();
  loadData();

  amountInput.addEventListener('input', onAmountChange);
  swapBtn.addEventListener('click', onSwap);
  historyToggleBtn.addEventListener('click', toggleHistory);
  historyClearBtn.addEventListener('click', clearHistory);

  // Triggers apertura del dropdown
  fromTrigger.addEventListener('click', function() { toggleDropdown('from'); });
  toTrigger.addEventListener('click',   function() { toggleDropdown('to');   });

  // Accesibilidad teclado
  fromTrigger.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDropdown('from'); }
  });
  toTrigger.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDropdown('to'); }
  });

  // Filtro de búsqueda
  fromFilter.addEventListener('input', function() { filterOptions('from'); });
  toFilter.addEventListener('input',   function() { filterOptions('to');   });

  // Cerrar al hacer click fuera
  document.addEventListener('click', function(e) {
    if (!fromWrapper.contains(e.target)) { closeDropdown('from'); }
    if (!toWrapper.contains(e.target))   { closeDropdown('to');   }
  });

  // Cerrar con Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeAllDropdowns(); }
  });

  // Reescalar resultado al redimensionar la ventana
  window.addEventListener('resize', scaleResultText);
}

// =============================================
// CUSTOM SELECT – CONSTRUCCIÓN
// =============================================
function buildCustomSelects() {
  const currencies = Object.keys(CURRENCY_INFO).sort();
  currencies.forEach(function(code) {
    fromList.appendChild(createOption(code, 'from'));
    toList.appendChild(createOption(code, 'to'));
  });
  markSelected('from', fromCurrency);
  markSelected('to', toCurrency);
  updateSelectorUI();
}

function createOption(code, which) {
  const info = CURRENCY_INFO[code];

  const li = document.createElement('li');
  li.className = 'custom-select__option';
  li.dataset.value = code;
  li.setAttribute('role', 'option');

  const flagSpan = document.createElement('span');
  flagSpan.className = 'custom-select__option-flag';
  flagSpan.textContent = info.flag;
  flagSpan.setAttribute('aria-hidden', 'true');

  const codeSpan = document.createElement('span');
  codeSpan.className = 'custom-select__option-code';
  codeSpan.textContent = code;

  const nameSpan = document.createElement('span');
  nameSpan.className = 'custom-select__option-name';
  nameSpan.textContent = info.name;

  li.appendChild(flagSpan);
  li.appendChild(codeSpan);
  li.appendChild(nameSpan);

  li.addEventListener('click', function() {
    selectOption(which, code);
  });

  return li;
}

function selectOption(which, code) {
  if (which === 'from') {
    fromCurrency = code;
  } else {
    toCurrency = code;
  }
  markSelected(which, code);
  updateSelectorUI();
  closeDropdown(which);
  convert();
}

function markSelected(which, code) {
  const list = which === 'from' ? fromList : toList;
  list.querySelectorAll('.custom-select__option').forEach(function(opt) {
    opt.classList.toggle('selected', opt.dataset.value === code);
    opt.setAttribute('aria-selected', opt.dataset.value === code ? 'true' : 'false');
  });
}

// =============================================
// CUSTOM SELECT – ABRIR / CERRAR
// =============================================
function toggleDropdown(which) {
  const wrapper = which === 'from' ? fromWrapper : toWrapper;
  if (wrapper.classList.contains('open')) {
    closeDropdown(which);
  } else {
    openDropdown(which);
  }
}

function openDropdown(which) {
  // Cerrar el otro primero
  const other = which === 'from' ? 'to' : 'from';
  closeDropdown(other);

  const wrapper = which === 'from' ? fromWrapper : toWrapper;
  const trigger = which === 'from' ? fromTrigger  : toTrigger;
  const filter  = which === 'from' ? fromFilter   : toFilter;
  const list    = which === 'from' ? fromList      : toList;

  wrapper.classList.add('open');
  trigger.setAttribute('aria-expanded', 'true');

  // Limpiar filtro y mostrar todos
  filter.value = '';
  list.querySelectorAll('.custom-select__option').forEach(function(opt) {
    opt.style.display = '';
  });

  // Foco en el buscador
  setTimeout(function() { filter.focus(); }, 50);

  // Scroll a la opción seleccionada
  const selected = list.querySelector('.custom-select__option.selected');
  if (selected) {
    setTimeout(function() { selected.scrollIntoView({ block: 'nearest' }); }, 80);
  }
}

function closeDropdown(which) {
  const wrapper = which === 'from' ? fromWrapper : toWrapper;
  const trigger = which === 'from' ? fromTrigger  : toTrigger;
  wrapper.classList.remove('open');
  trigger.setAttribute('aria-expanded', 'false');
}

function closeAllDropdowns() {
  closeDropdown('from');
  closeDropdown('to');
}

// =============================================
// CUSTOM SELECT – BÚSQUEDA / FILTRO
// =============================================
function filterOptions(which) {
  const filter = which === 'from' ? fromFilter : toFilter;
  const list   = which === 'from' ? fromList   : toList;
  const query  = filter.value.trim().toLowerCase();

  list.querySelectorAll('.custom-select__option').forEach(function(opt) {
    const code = (opt.dataset.value || '').toLowerCase();
    const name = (opt.querySelector('.custom-select__option-name').textContent || '').toLowerCase();
    opt.style.display = (code.includes(query) || name.includes(query)) ? '' : 'none';
  });
}

// =============================================
// OBTENER DATOS DEL API (con fallback local)
// =============================================
async function loadData() {
  showLoading(true);
  hideStatus();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const data = await response.json();
    rates    = data.rates;
    isOnline = true;
    convert();
  } catch (err) {
    await loadFallback();
  } finally {
    showLoading(false);
  }
}

async function loadFallback() {
  try {
    const response = await fetch(FALLBACK_URL);
    if (!response.ok) {
      throw new Error('Fallback no disponible');
    }
    const data = await response.json();
    rates    = data.rates;
    isOnline = false;
    showStatus('Sin conexión: usando tasas de cambio guardadas localmente.', 'offline');
    convert();
  } catch (err) {
    showStatus('Error al cargar las tasas de cambio. Por favor, recarga la página.', 'error');
  }
}

// =============================================
// CONVERSIÓN
// =============================================
function convert() {
  if (!rates) return;

  const amount = parseFloat(amountInput.value);

  if (isNaN(amount) || amount < 0) {
    setResult('—', toCurrency);
    updateRateDisplay();
    return;
  }

  // Conversión: origen -> USD -> destino
  const fromRate = rates[fromCurrency] || 1;
  const toRate   = rates[toCurrency]   || 1;
  const usd      = amount / fromRate;
  const result   = usd * toRate;

  setResult(formatNumber(result), toCurrency);
  updateRateDisplay();

  if (amount > 0) {
    saveToHistory(amount, result);
  }
}

function formatNumber(n) {
  if (n >= 1) {
    return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return n.toLocaleString('es-ES', { minimumFractionDigits: 4, maximumFractionDigits: 8 });
}

function setResult(text, currency) {
  resultAmount.textContent   = text;
  resultCurrency.textContent = currency;
  scaleResultText();
}

/**
 * Escala el font-size de .result-amount para que siempre quepa
 * dentro del contenedor, sin que el card cambie de dimensiones.
 */
function scaleResultText() {
  const MAX_SIZE = 64; // px (= 6.4rem con base 10px)
  const MIN_SIZE = 18; // px mínimo legible
  const section  = resultAmount.parentElement;
  const available = section.clientWidth - 48; // descontar padding lateral

  // Resetear al tamaño máximo
  resultAmount.style.fontSize = MAX_SIZE + 'px';

  let size = MAX_SIZE;
  while (resultAmount.scrollWidth > available && size > MIN_SIZE) {
    size -= 1;
    resultAmount.style.fontSize = size + 'px';
  }
}

function updateRateDisplay() {
  if (!rates) {
    rateText.textContent = '—';
    return;
  }
  const fromRate = rates[fromCurrency] || 1;
  const toRate   = rates[toCurrency]   || 1;
  const rate     = toRate / fromRate;

  rateText.textContent  = '1 ' + fromCurrency + ' = ' + formatNumber(rate) + ' ' + toCurrency;
  currencyBadge.textContent = fromCurrency;
}

// =============================================
// UI DE LOS SELECTORES (trigger visible)
// =============================================
function updateSelectorUI() {
  const fromInfo = CURRENCY_INFO[fromCurrency] || { name: fromCurrency, flag: '🏳' };
  const toInfo   = CURRENCY_INFO[toCurrency]   || { name: toCurrency,   flag: '🏳' };

  fromFlagEl.textContent = fromInfo.flag;
  fromNameEl.textContent = fromInfo.name;
  toFlagEl.textContent   = toInfo.flag;
  toNameEl.textContent   = toInfo.name;
}

// =============================================
// HANDLERS DE EVENTOS
// =============================================
function onAmountChange() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(convert, DEBOUNCE_MS);
}

function onSwap() {
  const temp   = fromCurrency;
  fromCurrency = toCurrency;
  toCurrency   = temp;

  markSelected('from', fromCurrency);
  markSelected('to', toCurrency);
  updateSelectorUI();
  convert();
}

// =============================================
// HISTORIAL
// =============================================
function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveToHistory(amount, result) {
  const history = getHistory();

  const entry = {
    id:           Date.now(),
    fromAmount:   amount,
    fromCurrency: fromCurrency,
    toAmount:     result,
    toCurrency:   toCurrency,
    date:         new Date().toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
  };

  // Evitar duplicados consecutivos idénticos
  const last = history[0];
  if (
    last &&
    last.fromCurrency === entry.fromCurrency &&
    last.toCurrency   === entry.toCurrency &&
    parseFloat(last.fromAmount).toFixed(2) === parseFloat(entry.fromAmount).toFixed(2)
  ) {
    return;
  }

  history.unshift(entry);
  if (history.length > HISTORY_MAX) {
    history.splice(HISTORY_MAX);
  }

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    // localStorage lleno
  }

  if (historyPanel.classList.contains('open')) {
    renderHistory();
  }
}

function renderHistory() {
  const history = getHistory();

  while (historyList.firstChild) {
    historyList.removeChild(historyList.firstChild);
  }

  if (history.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'history-empty';
    emptyEl.textContent = 'Aún no hay conversiones registradas.';
    historyList.appendChild(emptyEl);
    return;
  }

  history.forEach(function(entry) {
    const li = document.createElement('li');
    li.className = 'history-item';

    const leftDiv = document.createElement('div');
    leftDiv.className = 'history-left';

    const fromFlag = CURRENCY_INFO[entry.fromCurrency] ? CURRENCY_INFO[entry.fromCurrency].flag : '';
    const toFlag   = CURRENCY_INFO[entry.toCurrency]   ? CURRENCY_INFO[entry.toCurrency].flag   : '';

    const fromSpan = document.createElement('span');
    fromSpan.className   = 'history-from';
    fromSpan.textContent = fromFlag + ' ' + formatNumber(entry.fromAmount) + ' ' + entry.fromCurrency;

    const arrowSpan = document.createElement('span');
    arrowSpan.className   = 'history-arrow';
    arrowSpan.textContent = '→';

    const toSpan = document.createElement('span');
    toSpan.className   = 'history-to';
    toSpan.textContent = toFlag + ' ' + formatNumber(entry.toAmount) + ' ' + entry.toCurrency;

    leftDiv.appendChild(fromSpan);
    leftDiv.appendChild(arrowSpan);
    leftDiv.appendChild(toSpan);

    const metaDiv = document.createElement('div');
    metaDiv.className   = 'history-meta';
    metaDiv.textContent = entry.date;

    li.appendChild(leftDiv);
    li.appendChild(metaDiv);
    historyList.appendChild(li);
  });
}

function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    // nada
  }
  renderHistory();
}

function toggleHistory() {
  const isOpen = historyPanel.classList.contains('open');

  if (isOpen) {
    historyPanel.classList.remove('open');
    historyToggleBtn.classList.remove('open');
  } else {
    historyPanel.classList.add('open');
    historyToggleBtn.classList.add('open');
    renderHistory();
  }
}

// =============================================
// UI HELPERS
// =============================================
function showLoading(show) {
  if (show) {
    loadingIndicator.classList.add('visible');
  } else {
    loadingIndicator.classList.remove('visible');
  }
}

function showStatus(msg, type) {
  statusMsg.textContent = msg;
  statusMsg.className   = 'status-msg visible ' + type;
}

function hideStatus() {
  statusMsg.className = 'status-msg';
}

// =============================================
// ARRANQUE
// =============================================
document.addEventListener('DOMContentLoaded', init);
