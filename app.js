'use strict';

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.lang;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const stateStore = CalculatorKit.createRevisionSafeStorage({
  appId: 'nl-huurprijs',
  legacyKey: STORAGE_KEYS.legacyV1,
  v2Key: STORAGE_KEYS.stateV2,
  targetSchemaVersion: 2,
  defaultState: { ...DEFAULT_STATE, schemaVersion: 2 },
  validateV2: isValidStateV2,
  transformV1ToV2,
  projectV2ToV1
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const loaded = stateStore.load();
    return normalizeInput(loaded?.state || DEFAULT_STATE);
  } catch {
    return normalizeInput(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    const res = stateStore.save({ ...state, schemaVersion: 2 });
    if (res && res.conflict && res.externalState) {
      stateStore.reloadFromExternal();
      showToast(currentLang() === 'nl'
        ? 'Opgeslagen in een ander tabblad — herlaad om te synchroniseren.'
        : 'Updated in another tab — reload to sync.', { durationMs: 3200 });
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEuro(amount, lang, decimals = 2) {
  const locale = lang === 'nl' ? 'nl-NL' : 'en-IE';
  return '€' + amount.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nl-huurprijs', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderGauge(result) {
  const svg = el('gaugeSvg');
  if (!svg) return;
  const W = 600;
  const padX = 18;
  const barW = W - padX * 2;
  const barY = 26;
  const barH = 16;
  const maxScale = 240;
  const xOf = pts => padX + (Math.min(maxScale, Math.max(0, pts)) / maxScale) * barW;

  const x0 = xOf(0);
  const x143 = xOf(result.rule.socialMaxPts);
  const x186 = xOf(result.rule.midMaxPts);
  const xEnd = xOf(maxScale);

  const nodes = [
    svgEl('rect', { x: x0, y: barY, width: x143 - x0, height: barH, rx: 4, fill: '#d6e5dc' }),
    svgEl('rect', { x: x143, y: barY, width: x186 - x143, height: barH, fill: '#f4e0bc' }),
    svgEl('rect', { x: x186, y: barY, width: xEnd - x186, height: barH, rx: 4, fill: '#e5e2d7' }),
    svgEl('line', { x1: x143, y1: barY - 6, x2: x143, y2: barY + barH + 6, stroke: '#2f5746', 'stroke-width': 2 }),
    svgEl('line', { x1: x186, y1: barY - 6, x2: x186, y2: barY + barH + 6, stroke: '#9a5b13', 'stroke-width': 2 }),
    svgEl('text', { x: x143, y: 15, 'text-anchor': 'middle', fill: '#2f5746', 'font-size': 11, 'font-weight': 700 }, '143'),
    svgEl('text', { x: x186, y: 15, 'text-anchor': 'middle', fill: '#9a5b13', 'font-size': 11, 'font-weight': 700 }, '186'),
    svgEl('text', { x: x0, y: 62, 'text-anchor': 'start', fill: '#5b665e', 'font-size': 10.5 }, '0'),
    svgEl('text', { x: (x0 + x143) / 2, y: 62, 'text-anchor': 'middle', fill: '#2f5746', 'font-size': 10.5 }, '≤143 Social'),
    svgEl('text', { x: (x143 + x186) / 2, y: 62, 'text-anchor': 'middle', fill: '#9a5b13', 'font-size': 10.5 }, '144–186 Mid'),
    svgEl('text', { x: (x186 + xEnd) / 2, y: 62, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5 }, '187+ Free')
  ];

  const px = xOf(result.totalPoints);
  const pinColor = result.sector === 'social' ? '#2f5746' : result.sector === 'mid' ? '#9a5b13' : '#252f28';
  nodes.push(svgEl('circle', {
    cx: px, cy: barY + barH / 2, r: 9,
    fill: '#fffef9', stroke: pinColor, 'stroke-width': 3.5
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateWWS(state);
  state = res.config;

  const pill = el('statusPill');
  const sectorLabel = res.sector === 'social' ? t.sectorSocial
    : res.sector === 'mid' ? t.sectorMid : t.sectorFree;
  pill.dataset.status = res.sector;
  pill.textContent = sectorLabel;

  el('pointsValue').textContent = `${res.totalPoints} ${t.ptsUnit}`;
  el('maxRentValue').textContent = res.isRegulated
    ? `${formatEuro(res.maxRent, code)} ${t.perMonth}`
    : t.unregulated;

  const rentStatus = el('rentStatusText');
  rentStatus.className = 'muted';
  if (!res.isRegulated) {
    rentStatus.textContent = t.rentFreeNote;
  } else if (res.rentDiff > 0 && res.rentStatus === 'within') {
    rentStatus.textContent = '+' + formatEuro(res.rentDiff, code) + (code === 'nl' ? ' · tolerantie €0,50' : ' · €0.50 tolerance');
  } else if (res.rentStatus === 'over') {
    rentStatus.className = 'rent-over';
    rentStatus.textContent = t.rentOverBy.replace('{amount}', formatEuro(res.rentDiff, code).slice(1));
  } else {
    rentStatus.className = 'rent-within';
    rentStatus.textContent = t.rentWithin.replace('{amount}', formatEuro(Math.max(0, -res.rentDiff), code).slice(1));
  }
  el('yearBadge').textContent = res.config.year;

  el('valArea').textContent = `${res.breakdown.areaPts}`;
  el('valWoz').textContent = `${res.breakdown.wozPts.toFixed(1)}`;
  el('wozCapPill').hidden = !res.breakdown.wozCapApplied;
  const ePts = res.breakdown.energyPts;
  el('valEnergy').textContent = ePts >= 0 ? `+${ePts}` : `${ePts}`;
  el('valAmenities').textContent = `+${res.breakdown.amenitiesPts}`;

  renderGauge(res);

  for (const btn of document.querySelectorAll('[data-dwelling]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dwelling === state.dwellingType));
  }
  for (const btn of document.querySelectorAll('[data-energy]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.energy === state.energyLabel));
  }
  for (const btn of document.querySelectorAll('[data-kitchen]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.kitchen === state.kitchenTier));
  }
  for (const btn of document.querySelectorAll('[data-bath]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.bath === state.bathTier));
  }
  for (const btn of document.querySelectorAll('[data-outdoor]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.outdoor === state.outdoorTier));
  }
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.year));
  }

  const areaInput = el('area');
  if (document.activeElement !== areaInput) areaInput.value = String(state.areaM2);
  syncAmountRange(el('areaRange'), document.getElementById('area'), state.areaM2);

  const wozInput = el('woz');
  if (document.activeElement !== wozInput) wozInput.value = String(state.wozValue);
  el('wozRange').value = String(Math.min(900000, Math.max(100000, state.wozValue)));

  const rentInput = el('askedRent');
  if (document.activeElement !== rentInput) rentInput.value = String(state.askedRent);
}

function setState(patch) {
  state = normalizeInput({ ...state, ...patch });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-dwelling]')) {
  btn.onclick = () => setState({ dwellingType: btn.dataset.dwelling });
}
for (const btn of document.querySelectorAll('[data-energy]')) {
  btn.onclick = () => setState({ energyLabel: btn.dataset.energy });
}
for (const btn of document.querySelectorAll('[data-kitchen]')) {
  btn.onclick = () => setState({ kitchenTier: btn.dataset.kitchen });
}
for (const btn of document.querySelectorAll('[data-bath]')) {
  btn.onclick = () => setState({ bathTier: btn.dataset.bath });
}
for (const btn of document.querySelectorAll('[data-outdoor]')) {
  btn.onclick = () => setState({ outdoorTier: btn.dataset.outdoor });
}
for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => setState({ year: btn.dataset.year });
}

el('areaDown').onclick = () => setState({ areaM2: state.areaM2 - 2 });
el('areaUp').onclick = () => setState({ areaM2: state.areaM2 + 2 });
el('area').oninput = () => {
  const v = Number(el('area').value);
  if (Number.isFinite(v) && v >= 12) setState({ areaM2: v });
};
el('area').onblur = () => { el('area').value = String(state.areaM2); };
el('areaRange').oninput = () => setState({ areaM2: Number(el('areaRange').value) });

el('wozDown').onclick = () => setState({ wozValue: state.wozValue - 10000 });
el('wozUp').onclick = () => setState({ wozValue: state.wozValue + 10000 });
el('woz').oninput = () => {
  const v = Number(el('woz').value);
  if (Number.isFinite(v) && v >= 50000) setState({ wozValue: v });
};
el('woz').onblur = () => { el('woz').value = String(state.wozValue); };
el('wozRange').oninput = () => setState({ wozValue: Number(el('wozRange').value) });

el('rentDown').onclick = () => setState({ askedRent: Math.max(0, state.askedRent - 50) });
el('rentUp').onclick = () => setState({ askedRent: state.askedRent + 50 });
el('askedRent').oninput = () => {
  const v = Number(el('askedRent').value);
  if (Number.isFinite(v) && v >= 0) setState({ askedRent: v });
};
el('askedRent').onblur = () => { el('askedRent').value = String(state.askedRent); };

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateWWS(state);
  const sectorLabel = res.sector === 'social' ? t.sectorSocial
    : res.sector === 'mid' ? t.sectorMid : t.sectorFree;
  const maxRentStr = res.isRegulated ? `${formatEuro(res.maxRent, code)}${t.perMonth}` : t.unregulated;
  const typeLabel = state.dwellingType === 'house' ? t.typeHouse : t.typeApartment;
  return t.summaryTemplate
    .replace('{year}', state.year)
    .replace('{type}', typeLabel)
    .replace('{area}', String(state.areaM2))
    .replace('{woz}', state.wozValue.toLocaleString(code === 'nl' ? 'nl-NL' : 'en-IE'))
    .replace('{label}', state.energyLabel)
    .replace('{points}', String(res.totalPoints))
    .replace('{sector}', sectorLabel)
    .replace('{maxRent}', maxRentStr)
    .replace('{asked}', String(state.askedRent));
}

async function copyTextWithFallback(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

el('share').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const summary = buildSummaryText();
  const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const payload = url ? `${summary}\n${url}` : summary;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url
        ? { title: t.appTitle, text: summary, url }
        : { title: t.appTitle, text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyTextWithFallback(payload, t.shareCopied, t.shareFailed);
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  await copyTextWithFallback(buildSummaryText(), t.copied, t.copyFallback);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeInput(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeInput(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Use the existing input domain. Anchor the native step grid at the accepted
// amount so a keyboard step and its reverse preserve any fractional offset.
function syncAmountRange(range, input, value) {
  const low = Number(input.min);
  const high = Number(input.max);
  const step = Number(range.step);
  const valid = Number.isFinite(value) && value >= low && value <= high;
  range.disabled = !valid;
  if (!valid) return;
  const below = Math.floor((value - low) / step + 1e-8);
  const above = Math.floor((high - value) / step + 1e-8);
  range.min = String(Number((value - below * step).toFixed(8)));
  range.max = String(Number((value + above * step).toFixed(8)));
  range.value = String(value);
}

if (typeof document !== 'undefined' && document.getElementById('lawReview')) {
  const notice = document.getElementById('lawReview');
  const messagesByLanguage = {
    "en": "Reference rules are due for review. Check the latest guidance before relying on these results.",
    "nl": "De regels moeten opnieuw worden gecontroleerd. Raadpleeg de actuele richtlijnen."
  };
  function updateReviewNotice() {
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map(value => String(value).padStart(2, '0')).join('-');
    notice.hidden = today < LAW_META.reviewDue;
    notice.textContent = messagesByLanguage[document.documentElement.lang] || messagesByLanguage.en;
  }
  updateReviewNotice();
  window.addEventListener('pageshow', updateReviewNotice);
  document.addEventListener('visibilitychange', updateReviewNotice);
  new MutationObserver(updateReviewNotice).observe(document.documentElement, { attributeFilter: ['lang'] });
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
