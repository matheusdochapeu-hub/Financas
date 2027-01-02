'use strict';

(function () {
  const C = window.FinancasCore;
  const B = window.FinancasBenefits;
  const F = window.FinancasFaturas;
  const S = window.FinancasFisio;
  const IS = window.FinancasInvest;
  const DATA_KEY = 'financas_ms_data_v1';
  const CLOUD_KEY = 'financas_ms_cloud_v1';
  const UI_KEY = 'financas_ms_ui_v1';
  const SIM_KEY = 'financas_ms_sim_v1';
  const SIM_QUOTES_KEY = 'financas_ms_sim_quotes_v1';
  const WALLPAPER_KEY = 'financas_ms_wallpaper_v1';
  const BILL_NOTIF_KEY = 'financas_bill_notif_last_v1';
  const DEFAULT_ACCENT = '#B5542E';
  const DEFAULT_TAB_ORDER = ['inicio', 'extrato', 'contas', 'faturas', 'relatorios', 'orcamento', 'metas', 'beneficios', 'backup'];
  const TAB_LABELS = {
    inicio: 'Início',
    extrato: 'Extrato',
    contas: 'Contas',
    faturas: 'Cartões',
    relatorios: 'Relatórios',
    orcamento: 'Orçamento',
    metas: 'Metas',
    beneficios: 'VA & VR',
    backup: 'Configurações'
  };
  const BODY_FONTS = {
    inter: { label: 'Inter', stack: "'Inter', system-ui, -apple-system, sans-serif" },
    sistema: { label: 'Sistema', stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    georgia: { label: 'Geórgia', stack: "Georgia, 'Times New Roman', serif" },
    verdana: { label: 'Verdana', stack: "Verdana, Geneva, sans-serif" },
    trebuchet: { label: 'Trebuchet', stack: "'Trebuchet MS', sans-serif" },
    mono: { label: 'Monoespaçada', stack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }
  };
  const HEADING_FONTS = {
    fraunces: { label: 'Fraunces', stack: "'Fraunces', Georgia, serif" },
    inter: { label: 'Inter', stack: "'Inter', system-ui, sans-serif" },
    georgia: { label: 'Geórgia', stack: "Georgia, 'Times New Roman', serif" },
    palatino: { label: 'Palatino', stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
    trebuchet: { label: 'Trebuchet', stack: "'Trebuchet MS', sans-serif" },
    mono: { label: 'Monoespaçada', stack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }
  };
  const ACCENT_PRESETS = [
    { label: 'Terracota', value: '#B5542E' },
    { label: 'Vermelho', value: '#B83A2D' },
    { label: 'Cereja', value: '#A61E3F' },
    { label: 'Vinho', value: '#8A2E45' },
    { label: 'Rosa', value: '#A23D6A' },
    { label: 'Magenta', value: '#A8328C' },
    { label: 'Roxo', value: '#6A3FA0' },
    { label: 'Violeta', value: '#6F52B8' },
    { label: 'Índigo', value: '#3F4B9A' },
    { label: 'Azul-marinho', value: '#24406F' },
    { label: 'Azul', value: '#1F5FA8' },
    { label: 'Azul-céu', value: '#2B7FB8' },
    { label: 'Ciano', value: '#1B8A9E' },
    { label: 'Verde-água', value: '#2A9D8F' },
    { label: 'Verde', value: '#2E6F40' },
    { label: 'Esmeralda', value: '#1F7A5C' },
    { label: 'Oliva', value: '#6B7B2E' },
    { label: 'Âmbar', value: '#C28A2E' },
    { label: 'Areia', value: '#A68A64' },
    { label: 'Laranja', value: '#C2571A' },
    { label: 'Cacau', value: '#7A4E2D' },
    { label: 'Grafite', value: '#474A57' },
    { label: 'Cinza', value: '#5F6B7A' },
    { label: 'Carvão', value: '#2D201A' }
  ];
  const WALLPAPER_PRESETS = {
    amanhecer: { label: 'Amanhecer', css: 'linear-gradient(135deg, #F6D5B8 0%, #E9A07A 45%, #B5542E 100%)' },
    oceano: { label: 'Oceano', css: 'linear-gradient(135deg, #CFE8F5 0%, #7FB4D6 45%, #2F6F9A 100%)' },
    floresta: { label: 'Floresta', css: 'linear-gradient(135deg, #D8E8D2 0%, #8DB580 45%, #335F3C 100%)' },
    lavanda: { label: 'Lavanda', css: 'linear-gradient(135deg, #EDE1F5 0%, #B99BD6 45%, #5D3B85 100%)' },
    noite: { label: 'Noite', css: 'linear-gradient(135deg, #2A2438 0%, #15111F 55%, #09070C 100%)' },
    areia: { label: 'Areia', css: 'radial-gradient(circle at 20% 20%, #F8EFE5 0%, #EAD7C3 45%, #D3B89D 100%)' }
  };
  const THEME_MEDIA = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const now = new Date();
  const ui = {
    tab: 'inicio',
    startTab: 'inicio',
    tabOrder: DEFAULT_TAB_ORDER.slice(),
    theme: 'light',
    accent: DEFAULT_ACCENT,
    fontBody: 'inter',
    fontHeading: 'fraunces',
    wallpaper: '',
    deviceClosingUser: 'auto',
    userPickedPeriod: false,
    year: now.getFullYear(),
    month: now.getMonth(),
    ownerFilter: 'todos',
    typeFilter: 'all',
    modalType: 'expense',
    modalOwner: 'casal',
    goalOwner: 'casal',
    investmentOwner: 'casal',
    billOwner: 'casal',
    billType: 'expense',
    billDueRule: 'fixed',
    billRecurring: true,
    txDateMode: 'fixed',
    moveType: 'deposit',
    invMoveType: 'deposit',
    benefitsCycle: null,
    benefitsMethodFilter: 'all',
    notesScope: 'cycle',
    purchaseSearch: '',
    expandedPurchaseIds: new Set(),
    expandedBudgetCats: new Set(),
    pendingPurchaseItems: [],
    qrStream: null,
    qrInterval: null,
    qrScanBusy: false,
    lastQrUrl: '',
    lastQrInfo: null,
    storageBlocked: false,
    confirmDeleteGoalId: null,
    confirmDeleteInvestmentId: null,
    confirmDeleteBillId: null,
    lastUndo: null,
    undoTimer: null,
    deferredInstallPrompt: null,
    waitingWorker: null,
    billAlertDismissedSig: '',
    fisioSyncing: false,
    fisioError: '',
    faturaSubTab: 'faturas',
    goalsSubTab: 'simulador',
    sim: null,
    simQuotes: null,
    simQuotesLoading: false,
    simQuotesFetched: false,
    simQuotesError: '',
    simQuoteFetching: false,
    simFormReady: false,
    goalsOwnerFilter: 'todos',
    goalsStatusFilter: 'all',
    goalsSearch: '',
    goalsFiltersOpen: false,
    invOwnerFilter: 'todos',
    invInstitutionFilter: 'all',
    invTypeFilter: 'all',
    invMetaFilter: 'all',
    invSearch: '',
    invFiltersOpen: false,
    invChartMode: 'institution',
    patrimonyChartScope: 'all',
    faturaFilter: 'open',
    expandedFaturaMonths: null,
    selectedComboIndices: new Set(),
    gastosOrigin: 'all',
    gastosMonth: 'all',
    gastosCat: 'all',
    gastosSearch: '',
    gastosOnlyUncat: false,
    gastosFiltersCollapsed: false,
    reportMonths: 6,
    reportScope: 'all',
    reportGlobalFiltersOpen: false,
    reportIncludeSim: false,
    pendingCsvItems: [],
    txCategoryManual: false,
    hideValues: false,
    cloudSyncing: false,
    cloudConflict: false,
    cloudConflictRemote: null,
    cloudConflictMeta: null,
    cloudLastMessage: '',
    cloudLastError: '',
    restoringRemote: false,
    categoryModalContext: null,
    categoryManagerType: 'expense',
    pendingCloudChoice: null
  };

  let state = loadState();
  let simCalcTimer = null;
  {
    const prefs = loadUiPrefs();
    if (prefs && typeof prefs.hideValues === 'boolean') ui.hideValues = prefs.hideValues;
    if (prefs && typeof prefs.faturaSubTab === 'string' && ['faturas', 'calc'].includes(prefs.faturaSubTab)) ui.faturaSubTab = prefs.faturaSubTab;
    if (prefs && prefs.goalsSubTab === 'metas') ui.goalsSubTab = 'simulador';
    else if (prefs && ['simulador', 'investimentos'].includes(prefs.goalsSubTab)) ui.goalsSubTab = prefs.goalsSubTab;
    if (prefs && typeof prefs.gastosFiltersCollapsed === 'boolean') ui.gastosFiltersCollapsed = prefs.gastosFiltersCollapsed;
    else if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 899px)').matches) ui.gastosFiltersCollapsed = true;
    if (prefs && ([1, 3, 6, 12].includes(prefs.reportMonths) || prefs.reportMonths === 'ytd')) ui.reportMonths = prefs.reportMonths;
    if (prefs && typeof prefs.startTab === 'string' && DEFAULT_TAB_ORDER.includes(prefs.startTab)) ui.startTab = prefs.startTab;
    if (prefs && Array.isArray(prefs.tabOrder)) ui.tabOrder = normalizeTabOrder(prefs.tabOrder);
    if (prefs && ['light', 'dark', 'auto'].includes(prefs.theme)) ui.theme = prefs.theme;
    if (prefs && /^#[0-9a-fA-F]{6}$/.test(String(prefs.accent || ''))) ui.accent = prefs.accent;
    if (prefs && hasOwn(BODY_FONTS, prefs.fontBody)) ui.fontBody = prefs.fontBody;
    if (prefs && hasOwn(HEADING_FONTS, prefs.fontHeading)) ui.fontHeading = prefs.fontHeading;
    if (prefs && ['auto', 'matheus', 'scarlet', 'calendar'].includes(prefs.deviceClosingUser)) {
      ui.deviceClosingUser = prefs.deviceClosingUser;
    }
    try {
      const savedWallpaper = localStorage.getItem(WALLPAPER_KEY);
      if (isWallpaperValue(savedWallpaper)) ui.wallpaper = savedWallpaper;
    } catch (_) {}
  }
  ui.sim = loadSimPrefs();
  ui.simQuotes = loadSimQuotesCache();
  cleanupDiscontinuedSourceConfig();
  ui.tab = DEFAULT_TAB_ORDER.includes(ui.startTab) ? ui.startTab : 'inicio';
  C.setHideValues(ui.hideValues);
  if (B) B.setHideValues(ui.hideValues);

  function syncLegacyCustomCategories(targetState) {
    const f = targetState && targetState.faturas;
    const legacyList = f && Array.isArray(f.userCategories) ? f.userCategories : [];
    if (!legacyList.length) return;
    targetState.customCategories = Array.isArray(targetState.customCategories) ? targetState.customCategories : [];
    const existingIds = new Set(targetState.customCategories.map((c) => c.id));
    const existingLabels = new Set(targetState.customCategories.map((c) => String(c.label || '').trim().toLowerCase()));
    legacyList.forEach((uc) => {
      if (!uc || !uc.id) return;
      const lbl = String(uc.label || uc.name || '').trim().slice(0, 40);
      if (!lbl) return;
      if (existingIds.has(uc.id) || existingLabels.has(lbl.toLowerCase())) return;
      existingIds.add(uc.id);
      existingLabels.add(lbl.toLowerCase());
      targetState.customCategories.push({
        id: uc.id,
        label: lbl,
        type: 'expense',
        color: /^#[0-9a-fA-F]{3,8}$/.test(String(uc.color || '')) ? uc.color : '#B5542E',
        emoji: String(uc.emoji || '').trim().slice(0, 8) || '🏷️'
      });
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (!raw) return C.createEmptyState();
      const res = C.validateBackupPayload(raw);
      const loaded = res.ok ? res.state : C.createEmptyState();
      syncLegacyCustomCategories(loaded);
      if (F && loaded.faturas) {
        const cleaned = F.dedupeSimItems(loaded.faturas);
        if (cleaned > 0) {
          try { localStorage.setItem(DATA_KEY, JSON.stringify(loaded)); } catch (_) {}
          saveCloudPatch({ pendingLocalPush: true });
        }
      }
      return loaded;
    } catch {
      ui.storageBlocked = true;
      return C.createEmptyState();
    }
  }

  function saveState(opts) {
    const markDirty = !opts || opts.markDirty !== false;
    if (markDirty) state.updatedAt = Date.now();
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
      ui.storageBlocked = false;
    } catch {
      ui.storageBlocked = true;
    }
    document.getElementById('storageAlert').classList.toggle('hidden', !ui.storageBlocked);
    if (markDirty && !ui.restoringRemote) {
      if (cloudConfigValid(loadCloudConfig())) {
        saveCloudPatch({ pendingLocalPush: true });
      }
      scheduleCloudSync(80);
    }
  }

  function loadUiPrefs() {
    try {
      const raw = localStorage.getItem(UI_KEY);
      return raw ? C.stripProto(JSON.parse(raw)) : {};
    } catch {
      return {};
    }
  }

  function saveUiPrefs() {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify({
        hideValues: ui.hideValues,
        faturaSubTab: ui.faturaSubTab,
        goalsSubTab: ui.goalsSubTab,
        gastosFiltersCollapsed: ui.gastosFiltersCollapsed,
        reportMonths: ui.reportMonths,
        startTab: ui.startTab,
        tabOrder: ui.tabOrder,
        theme: ui.theme,
        accent: ui.accent,
        fontBody: ui.fontBody,
        fontHeading: ui.fontHeading,
        deviceClosingUser: ui.deviceClosingUser
      }));
    } catch {
      // Preferência visual; não bloqueia o app.
    }
  }

  function defaultSimEndDate() {
    const dt = new Date();
    dt.setFullYear(dt.getFullYear() + 5);
    return C.localDateISO(dt);
  }

  function defaultSimInputs() {
    const base = IS ? IS.defaultParams('tesouro-selic') : {
      productId: 'tesouro-selic',
      initialCents: 0,
      monthlyCents: 50000,
      targetCents: 0,
      selicAnnual: 13.75,
      cdiAnnual: 13.75,
      cdiPercent: 100,
      fixedAnnual: 10,
      realAnnual: 7.15,
      inflationAnnual: 4,
      variableAnnual: 10,
      feeAnnual: 0.2,
      taxKind: 'regressive',
      ticker: '',
      quantity: 0
    };
    return { ...base, endDate: defaultSimEndDate() };
  }

  function loadSimPrefs() {
    const fallback = defaultSimInputs();
    try {
      const raw = localStorage.getItem(SIM_KEY);
      if (!raw) return fallback;
      const saved = C.stripProto(JSON.parse(raw));
      if (!saved || typeof saved !== 'object') return fallback;
      const out = { ...fallback };
      if (IS) {
        const product = IS.getProduct(saved.productId);
        if (product) out.productId = product.id;
      }
      ['initialCents', 'monthlyCents', 'targetCents', 'quantity'].forEach((key) => {
        const n = Number(saved[key]);
        if (Number.isFinite(n) && n >= 0) out[key] = key === 'quantity' ? n : Math.round(n);
      });
      ['selicAnnual', 'cdiAnnual', 'cdiPercent', 'fixedAnnual', 'realAnnual', 'inflationAnnual', 'variableAnnual', 'feeAnnual'].forEach((key) => {
        const n = Number(saved[key]);
        if (Number.isFinite(n)) out[key] = n;
      });
      if (['regressive', 'exempt', 'profit15', 'profit20'].includes(saved.taxKind)) out.taxKind = saved.taxKind;
      if (typeof saved.endDate === 'string' && C.isValidDateISO(saved.endDate) && saved.endDate > C.localDateISO(new Date())) {
        out.endDate = saved.endDate;
      }
      if (typeof saved.earlyRedemption === 'boolean') out.earlyRedemption = saved.earlyRedemption;
      if (typeof saved.redemptionDate === 'string' && C.isValidDateISO(saved.redemptionDate)) out.redemptionDate = saved.redemptionDate;
      if (out.earlyRedemption && (!out.redemptionDate || out.redemptionDate >= out.endDate)) out.earlyRedemption = false;
      if (typeof saved.ticker === 'string') out.ticker = C.normalizeTicker(saved.ticker).slice(0, 20);
      return out;
    } catch {
      return fallback;
    }
  }

  function saveSimPrefs() {
    if (!ui.sim) return;
    try {
      localStorage.setItem(SIM_KEY, JSON.stringify(ui.sim));
    } catch {
      // Preferência local; não bloqueia o simulador.
    }
  }

  function simMoneyInputValue(cents) {
    return ((Number(cents) || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function simRateInputValue(value) {
    return (Number(value) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function parseSimMoney(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return 0;
    const compact = text.replace(/R\$\s*/gi, '').replace(/\s+/g, '');
    if (/^0(?:[.,]0+)?$/.test(compact)) return 0;
    return C.parseBRL(compact);
  }

  function parseSimNumber(raw, fallback) {
    const text = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/%/g, '');
    if (!text) return fallback;
    const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
    const n = Number(normalized);
    return Number.isFinite(n) ? n : null;
  }

  function parseSimQuantity(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return 0;
    const compact = text.replace(/\s+/g, '');
    if (/^0(?:[.,]0+)?$/.test(compact)) return 0;
    const cents = C.parseBRL(compact);
    if (cents === null) return null;
    const qty = cents / 100;
    if (qty < 0 || qty > 1000000000) return null;
    return Math.round(qty * 100) / 100;
  }

  function loadSimQuotesCache() {
    try {
      const raw = localStorage.getItem(SIM_QUOTES_KEY);
      if (!raw) return { quotes: {}, updatedAt: '', source: '' };
      const parsed = C.stripProto(JSON.parse(raw));
      if (!parsed || typeof parsed !== 'object' || !parsed.quotes || typeof parsed.quotes !== 'object') {
        return { quotes: {}, updatedAt: '', source: '' };
      }
      const quotes = {};
      Object.entries(parsed.quotes).forEach(([ticker, quote]) => {
        const tk = C.normalizeTicker(ticker);
        if (!tk || !quote || !(Number(quote.priceCents) > 0)) return;
        quotes[tk] = {
          ticker: tk,
          priceCents: Math.round(Number(quote.priceCents)),
          changePct: Number.isFinite(Number(quote.changePct)) ? Number(quote.changePct) : null,
          updatedAt: String(quote.updatedAt || ''),
          source: String(quote.source || '')
        };
      });
      return {
        quotes,
        updatedAt: String(parsed.updatedAt || ''),
        source: String(parsed.source || '')
      };
    } catch {
      return { quotes: {}, updatedAt: '', source: '' };
    }
  }

  function saveSimQuotesCache(store) {
    if (!store || !store.quotes) return;
    try {
      localStorage.setItem(SIM_QUOTES_KEY, JSON.stringify({
        quotes: store.quotes,
        updatedAt: store.updatedAt || '',
        source: store.source || ''
      }));
    } catch {
      // Cache local de cotações; o simulador continua com o que estiver em memória.
    }
  }

  function hasOwn(obj, key) {
    return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function normalizeTabOrder(order) {
    const requested = Array.isArray(order) ? order : [];
    const seen = new Set();
    const out = [];
    requested.forEach((id) => {
      if (typeof id !== 'string' || !DEFAULT_TAB_ORDER.includes(id) || seen.has(id)) return;
      seen.add(id);
      out.push(id);
    });
    DEFAULT_TAB_ORDER.forEach((id) => {
      if (!seen.has(id)) out.push(id);
    });
    return out;
  }

  function isWallpaperValue(value) {
    if (!value || typeof value !== 'string') return false;
    if (value.startsWith('data:image/')) {
      return /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(value) && value.length <= 4500000;
    }
    return hasOwn(WALLPAPER_PRESETS, value);
  }

  function normalizeHexColor(color) {
    const s = String(color || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
      return '#' + s.slice(1).split('').map((c) => c + c).join('').toLowerCase();
    }
    return '';
  }

  function hexToRgb(hex) {
    const h = normalizeHexColor(hex) || DEFAULT_ACCENT;
    return {
      r: parseInt(h.slice(1, 3), 16),
      g: parseInt(h.slice(3, 5), 16),
      b: parseInt(h.slice(5, 7), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const to = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return '#' + to(r) + to(g) + to(b);
  }

  function blendHex(colorA, colorB, amountB) {
    const a = hexToRgb(colorA);
    const b = hexToRgb(colorB);
    const t = Math.max(0, Math.min(1, Number(amountB) || 0));
    return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lin = (value) => {
      const v = value / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function ensureContrast(hex, background, minRatio) {
    if (contrastRatio(hex, background) >= minRatio) return hex;
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      const lighter = blendHex(hex, '#FFFFFF', t);
      if (contrastRatio(lighter, background) >= minRatio) return lighter;
      const darker = blendHex(hex, '#000000', t);
      if (contrastRatio(darker, background) >= minRatio) return darker;
    }
    return hex;
  }

  function themeForCurrentSetting() {
    if (ui.theme === 'auto') return THEME_MEDIA && THEME_MEDIA.matches ? 'dark' : 'light';
    return ui.theme === 'dark' ? 'dark' : 'light';
  }

  function surfaceForTheme(theme) {
    return theme === 'dark' ? '#211A16' : '#FFFFFF';
  }

  function wallpaperBackgroundFor(theme) {
    const wp = ui.wallpaper;
    if (!wp) return { has: false, image: 'none', overlay: 'transparent' };
    if (wp.startsWith('data:image/')) {
      return {
        has: true,
        image: `url("${wp}")`,
        overlay: theme === 'dark' ? 'rgba(21, 17, 15, 0.68)' : 'rgba(251, 245, 240, 0.5)'
      };
    }
    if (!hasOwn(WALLPAPER_PRESETS, wp)) return { has: false, image: 'none', overlay: 'transparent' };
    const preset = WALLPAPER_PRESETS[wp];
    return {
      has: true,
      image: preset.css,
      overlay: theme === 'dark' ? 'rgba(21, 17, 15, 0.28)' : 'rgba(251, 245, 240, 0.08)'
    };
  }

  function applyWallpaper(theme) {
    const wp = wallpaperBackgroundFor(theme);
    document.body.classList.toggle('has-wallpaper', wp.has);
    if (wp.has) {
      document.documentElement.style.setProperty('--wallpaper-image', wp.image);
      document.documentElement.style.setProperty('--wallpaper-overlay', wp.overlay);
    } else {
      document.documentElement.style.removeProperty('--wallpaper-image');
      document.documentElement.style.removeProperty('--wallpaper-overlay');
    }
  }

  function monthTintForTheme(tint, theme) {
    return theme === 'dark' ? blendHex(surfaceForTheme('dark'), tint, 0.16) : tint;
  }

  function payBadgeColors(info) {
    if (themeForCurrentSetting() !== 'dark') return { bg: info.bg, color: info.color };
    const bg = blendHex(surfaceForTheme('dark'), info.color, 0.25);
    const color = ensureContrast(blendHex(info.color, '#FFFFFF', 0.38), bg, 4.5);
    return { bg, color };
  }

  function payBadgeStyle(info) {
    const colors = payBadgeColors(info);
    return `background:${colors.bg};color:${colors.color}`;
  }

  function refreshPayBadgeStyles() {
    document.querySelectorAll('.pay-badge[data-pay-method]').forEach((el) => {
      const info = B.getPaymentMethodInfo(el.dataset.payMethod);
      if (!info) return;
      const colors = payBadgeColors(info);
      el.style.background = colors.bg;
      el.style.color = colors.color;
    });
  }

  function updateMonthChipTints(theme) {
    document.querySelectorAll('.month-chip[data-month]').forEach((btn) => {
      const month = C.MONTHS[Number(btn.dataset.month)];
      if (!month) return;
      btn.style.background = monthTintForTheme(month.tint, theme);
    });
  }

  function applyMonthTint(theme) {
    const month = C.MONTHS[ui.month] || C.MONTHS[0];
    const tint = monthTintForTheme(month.tint, theme);
    ['summaryShell', 'investmentsSummaryShell'].forEach((id) => {
      const shell = document.getElementById(id);
      if (shell) shell.style.setProperty('--month-tint', tint);
    });
  }

  function applyAppearance() {
    const theme = themeForCurrentSetting();
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const baseAccent = normalizeHexColor(ui.accent) || DEFAULT_ACCENT;
    const surface = surfaceForTheme(theme);
    const accent = baseAccent;
    const accentText = ensureContrast(accent, surface, 4.5);
    const accentHover = theme === 'dark' ? blendHex(accent, '#FFFFFF', 0.12) : blendHex(accent, '#000000', 0.16);
    const accentSoft = blendHex(surface, accent, theme === 'dark' ? 0.22 : 0.12);
    const accentFg = contrastRatio(accent, '#FFFFFF') >= contrastRatio(accent, '#1A120E') ? '#FFFFFF' : '#1A120E';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-text', accentText);
    root.style.setProperty('--accent-hover', accentHover);
    root.style.setProperty('--accent-soft', accentSoft);
    root.style.setProperty('--accent-fg', accentFg);
    root.style.setProperty('--font-body', (hasOwn(BODY_FONTS, ui.fontBody) ? BODY_FONTS[ui.fontBody] : BODY_FONTS.inter).stack);
    root.style.setProperty('--font-heading', (hasOwn(HEADING_FONTS, ui.fontHeading) ? HEADING_FONTS[ui.fontHeading] : HEADING_FONTS.fraunces).stack);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', accent);
    applyWallpaper(theme);
    applyMonthTint(theme);
    updateMonthChipTints(theme);
    refreshPayBadgeStyles();
  }

  function applyTabNavigation() {
    const nav = document.querySelector('.side-nav');
    if (!nav) return;
    ui.tabOrder.forEach((id) => {
      const btn = nav.querySelector(`.nav-btn[data-tab="${id}"]`);
      if (!btn) return;
      nav.appendChild(btn);
    });
  }

  function setSettingsStatus(message, isError, autoHideMs) {
    const el = document.getElementById('wallpaperStatus');
    if (!el) return;
    clearTimeout(el.__hideTimer);
    if (!message) {
      el.textContent = '';
      el.classList.add('hidden');
      return;
    }
    el.textContent = message;
    el.classList.toggle('err', Boolean(isError));
    el.classList.toggle('ok', !isError);
    el.classList.remove('hidden');
    if (autoHideMs) {
      el.__hideTimer = setTimeout(() => el.classList.add('hidden'), autoHideMs);
    }
  }

  function saveWallpaperPreference(value) {
    const previous = ui.wallpaper;
    const next = value && isWallpaperValue(value) ? value : '';
    ui.wallpaper = next;
    try {
      if (next) localStorage.setItem(WALLPAPER_KEY, next);
      else localStorage.removeItem(WALLPAPER_KEY);
    } catch (err) {
      ui.wallpaper = previous;
      applyWallpaper(themeForCurrentSetting());
      return false;
    }
    applyWallpaper(themeForCurrentSetting());
    renderSettingsUI();
    return true;
  }

  function processWallpaperFile(file) {
    if (!file || !String(file.type || '').startsWith('image/')) {
      setSettingsStatus('Escolha um arquivo de imagem.', true);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setSettingsStatus('A imagem é muito grande. Use uma foto de até 25 MB.', true);
      return;
    }
    setSettingsStatus('Preparando imagem...', false);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 1) * scale));
        const height = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setSettingsStatus('Não foi possível preparar a imagem.', true);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/webp', 0.74);
        if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        if (dataUrl.length > 3000000) dataUrl = canvas.toDataURL('image/jpeg', 0.55);
        if (dataUrl.length > 3000000) {
          setSettingsStatus('A imagem ficou muito grande. Tente uma foto menor.', true);
          return;
        }
        if (saveWallpaperPreference(dataUrl)) {
          setSettingsStatus('Papel de parede atualizado.', false, 3000);
        } else {
          setSettingsStatus('Não foi possível salvar a imagem. Tente uma foto menor.', true);
        }
      };
      img.onerror = () => setSettingsStatus('Não foi possível ler a imagem.', true);
      img.src = reader.result;
    };
    reader.onerror = () => setSettingsStatus('Não foi possível ler o arquivo.', true);
    reader.readAsDataURL(file);
  }

  function renderMonthClosingSettings() {
    const cfg = C.sanitizeMonthClosing(state && state.monthClosing);
    const today = new Date();
    const todayBR = C.formatDateBR(C.localDateISO(today));

    const devSel = document.getElementById('settingDeviceClosingUser');
    if (devSel) {
      devSel.value = ['auto', 'matheus', 'scarlet', 'calendar'].includes(ui.deviceClosingUser)
        ? ui.deviceClosingUser
        : 'auto';
      syncChipSelect(devSel);
    }

    const renderPerson = (key, cap) => {
      const rule = cfg[key] || { mode: 'calendar_end', day: 1 };
      const modeSel = document.getElementById(`settingClosing${cap}Mode`);
      const dayWrap = document.getElementById(`settingClosing${cap}DayWrap`);
      const dayLabel = document.getElementById(`settingClosing${cap}DayLabel`);
      const dayInput = document.getElementById(`settingClosing${cap}Day`);
      const quickHost = document.getElementById(`closingQuickDays${cap}`);
      const badgeEl = document.getElementById(`closingBadge${cap}`);
      const previewEl = document.getElementById(`settingClosing${cap}Preview`);

      if (modeSel) {
        modeSel.value = rule.mode;
        syncChipSelect(modeSel);
      }

      const needsDay = rule.mode !== 'calendar_end';
      if (dayWrap) dayWrap.classList.toggle('hidden', !needsDay);
      if (needsDay && dayInput) {
        const isBiz = rule.mode === 'next_business_day';
        dayInput.min = '1';
        dayInput.max = isBiz ? '23' : '28';
        if (document.activeElement !== dayInput) dayInput.value = String(rule.day);
        if (dayLabel) {
          dayLabel.textContent = isBiz
            ? 'Qual dia útil do mês seguinte? (1 a 23)'
            : (rule.mode === 'same_fixed_day' ? 'Qual dia do próprio mês? (1 a 28)' : 'Qual dia do mês seguinte? (1 a 28)');
        }
        if (quickHost) {
          const presets = isBiz
            ? [1, 4, 5, 10, 15, 20]
            : (rule.mode === 'same_fixed_day' ? [20, 25, 26, 28] : [1, 5, 10, 15, 20]);
          quickHost.innerHTML = presets.map((d) =>
            `<button type="button" class="btn-sm${rule.day === d ? ' active' : ''}" data-closing-quick="${key}:${d}">${isBiz ? `${d}º` : String(d)}</button>`
          ).join('');
        }
      }

      const active = C.getActivePeriodForDate(today, rule);
      const rem = C.calcRemainingDays(active.year, active.month, today, rule);
      const nextYM = active.month === 11
        ? { year: active.year + 1, month: 0 }
        : { year: active.year, month: active.month + 1 };
      const nextBounds = C.getPeriodBoundsForMonth(nextYM.year, nextYM.month, rule);

      if (badgeEl) {
        badgeEl.textContent = `Mês atual: ${C.MONTHS[active.month].short}/${active.year}`;
      }
      if (previewEl) {
        const activeLabel = `${C.MONTHS[active.month].name} de ${active.year}`;
        const nextLabel = `${C.MONTHS[nextYM.month].short}/${nextYM.year}`;
        previewEl.textContent = `Hoje (${todayBR}): exibe ${activeLabel} · encerra em ${C.formatDateBR(active.closeDateISO)} (${rem} ${rem === 1 ? 'dia restante' : 'dias restantes'}). Próximo: ${nextLabel} encerra em ${C.formatDateBR(nextBounds.closeDateISO)}.`;
      }
    };

    renderPerson('matheus', 'Matheus');
    renderPerson('scarlet', 'Scarlet');
  }

  function renderSettingsUI() {
    renderMonthClosingSettings();
    const themeSel = document.getElementById('settingTheme');
    if (themeSel) themeSel.value = ui.theme;
    const startSel = document.getElementById('settingStartTab');
    if (startSel) {
      startSel.innerHTML = ui.tabOrder.map((id) => `<option value="${C.escapeHtml(id)}">${C.escapeHtml(TAB_LABELS[id] || id)}</option>`).join('');
      startSel.value = ui.tabOrder.includes(ui.startTab) ? ui.startTab : ui.tabOrder[0];
      rebuildChipSelect(startSel);
      syncChipSelect(startSel);
    }
    const bodySel = document.getElementById('settingFontBody');
    if (bodySel) {
      bodySel.innerHTML = Object.keys(BODY_FONTS).map((id) => `<option value="${C.escapeHtml(id)}">${C.escapeHtml(BODY_FONTS[id].label)}</option>`).join('');
      bodySel.value = hasOwn(BODY_FONTS, ui.fontBody) ? ui.fontBody : 'inter';
      rebuildChipSelect(bodySel);
      syncChipSelect(bodySel);
    }
    const headingSel = document.getElementById('settingFontHeading');
    if (headingSel) {
      headingSel.innerHTML = Object.keys(HEADING_FONTS).map((id) => `<option value="${C.escapeHtml(id)}">${C.escapeHtml(HEADING_FONTS[id].label)}</option>`).join('');
      headingSel.value = hasOwn(HEADING_FONTS, ui.fontHeading) ? ui.fontHeading : 'fraunces';
      rebuildChipSelect(headingSel);
      syncChipSelect(headingSel);
    }
    const baseAccent = normalizeHexColor(ui.accent) || DEFAULT_ACCENT;
    const activePreset = ACCENT_PRESETS.find((preset) => preset.value.toLowerCase() === baseAccent);
    const swatches = document.getElementById('accentSwatches');
    if (swatches) {
      const customSwatch = activePreset
        ? ''
        : `<button type="button" class="accent-swatch active" data-accent="${C.escapeHtml(baseAccent)}" title="Cor personalizada" aria-label="Cor personalizada" style="background:${baseAccent}"></button>`;
      swatches.innerHTML = ACCENT_PRESETS.map((preset) =>
        `<button type="button" class="accent-swatch${preset.value.toLowerCase() === baseAccent ? ' active' : ''}" data-accent="${C.escapeHtml(preset.value)}" title="${C.escapeHtml(preset.label)}" aria-label="${C.escapeHtml(preset.label)}" style="background:${preset.value}"></button>`).join('') + customSwatch;
    }
    const accentChoiceLabel = document.getElementById('accentChoiceLabel');
    if (accentChoiceLabel) accentChoiceLabel.textContent = activePreset ? activePreset.label : 'Cor personalizada';
    const theme = themeForCurrentSetting();
    const wp = wallpaperBackgroundFor(theme);
    const preview = document.getElementById('wallpaperPreview');
    if (preview) {
      preview.classList.toggle('empty', !wp.has);
      preview.textContent = wp.has ? '' : 'Sem papel de parede';
      preview.style.backgroundImage = wp.has ? `linear-gradient(${wp.overlay}, ${wp.overlay}), ${wp.image}` : 'none';
    }
    const presetsHost = document.getElementById('wallpaperPresets');
    if (presetsHost) {
      presetsHost.innerHTML = Object.keys(WALLPAPER_PRESETS).map((key) => {
        const preset = WALLPAPER_PRESETS[key];
        return `<button type="button" class="wallpaper-preset${ui.wallpaper === key ? ' active' : ''}" data-wallpaper-preset="${C.escapeHtml(key)}" aria-label="${C.escapeHtml(preset.label)}"><span class="wallpaper-thumb" style="background-image:${preset.css}"></span><span>${C.escapeHtml(preset.label)}</span></button>`;
      }).join('');
    }
    const removeBtn = document.getElementById('btnRemoveWallpaper');
    if (removeBtn) removeBtn.disabled = !ui.wallpaper;
    const orderList = document.getElementById('tabOrderList');
    if (orderList) {
      orderList.innerHTML = ui.tabOrder.map((id, idx) => {
        const label = TAB_LABELS[id] || id;
        return `<div class="tab-order-row">
          <span class="tab-order-name">${C.escapeHtml(label)}</span>
          <div class="tab-order-actions">
            <button type="button" class="btn-sm" data-tab-up="${C.escapeHtml(id)}" aria-label="Mover ${C.escapeHtml(label)} para cima" title="Mover para cima" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn-sm" data-tab-down="${C.escapeHtml(id)}" aria-label="Mover ${C.escapeHtml(label)} para baixo" title="Mover para baixo" ${idx === ui.tabOrder.length - 1 ? 'disabled' : ''}>↓</button>
          </div>
        </div>`;
      }).join('');
    }
    if (themeSel) syncChipSelect(themeSel);
  }

  function openSettings() {
    ui.tab = 'backup';
    render();
    renderSettingsUI();
    const card = document.getElementById('settingsHero') || document.getElementById('view-backup');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openBillAlertsConfig() {
    ui.tab = 'backup';
    render();
    renderBillAlerts();
    const card = document.getElementById('billAlertsCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cleanupDiscontinuedSourceConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_KEY);
      if (!raw) return;
      const cfg = C.stripProto(JSON.parse(raw));
      let changed = false;
      ['maracajuUrl', 'maracajuToken', 'faturasUrl', 'faturasToken'].forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(cfg, key)) {
          delete cfg[key];
          changed = true;
        }
      });
      if (changed) localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg));
    } catch {
      // Configuração antiga; os dados do app permanecem intactos.
    }
  }

  function loadCloudConfig() {
    const empty = {
      url: '',
      token: '',
      lastLocalHash: '',
      lastRemoteHash: '',
      lastSyncAt: 0,
      lastRemoteUpdatedAt: '',
      lastSourceSyncAt: 0,
      cloudHasManifest: false,
      pendingLocalPush: false
    };
    try {
      const raw = localStorage.getItem(CLOUD_KEY);
      return raw ? { ...empty, ...C.stripProto(JSON.parse(raw)) } : empty;
    } catch {
      return empty;
    }
  }

  function saveCloudPatch(patch) {
    try {
      const current = loadCloudConfig();
      localStorage.setItem(CLOUD_KEY, JSON.stringify({ ...current, ...patch }));
    } catch {
      // Silencioso; aviso principal já aparece no storageAlert
    }
  }

  function saveCloudConfig(url, token) {
    saveCloudPatch({ url, token });
  }

  // ---------------- Sincronização segura com a planilha ----------------
  const canSubtleHash = typeof crypto !== 'undefined' && Boolean(crypto.subtle) && typeof TextEncoder !== 'undefined';
  let cloudSyncTimer = null;
  let cloudSyncRunning = false;
  let cloudSyncQueued = false;

  function stableStringify(value) {
    if (value === null || value === undefined) return 'null';
    if (typeof value !== 'object') {
      if (typeof value === 'function') return 'null';
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      return '[' + value.map((item) => (item === undefined || typeof item === 'function' ? 'null' : stableStringify(item))).join(',') + ']';
    }
    const keys = Object.keys(value).filter((k) => value[k] !== undefined && typeof value[k] !== 'function').sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(value[k])).join(',') + '}';
  }

  function fallbackHash(text) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'local:' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  async function sha256Hex(text) {
    if (!canSubtleHash) return fallbackHash(text);
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function stateHash(value) {
    return sha256Hex(stableStringify(value));
  }

  function hasMeaningfulData(s) {
    if (!s || typeof s !== 'object') return false;
    if ((s.transactions || []).length) return true;
    if ((s.purchases || []).length) return true;
    if ((s.bills || []).length) return true;
    if ((s.goals || []).length) return true;
    if ((s.investments || []).length) return true;
    if (Object.keys(s.budgets || {}).length) return true;
    if (Object.keys(s.billPayments || {}).length) return true;
    if (s.billAlerts && (s.billAlerts.emailEnabled || s.billAlerts.scarletEmail || s.billAlerts.matheusEmail || (s.billAlerts.emails || []).length)) return true;
    if (s.monthClosing && ((s.monthClosing.matheus && s.monthClosing.matheus.mode !== 'calendar_end') || (s.monthClosing.scarlet && s.monthClosing.scarlet.mode !== 'calendar_end'))) return true;
    if ((s.customCategories || []).length) return true;
    const f = s.faturas;
    if (f && ((f.extraItems || []).length || (f.simItems || []).length || (f.purchHist || []).length || (f.userCategories || []).length || (f.userCatRules || []).length)) return true;
    const sf = s.scarletFisio;
    if (sf && Object.keys(sf.ganhosPorMes || {}).length) return true;
    const ben = s.benefits;
    if (ben && (ben.vaFixedAmount !== undefined || ben.vrDailyAmount !== undefined || Object.keys(ben.monthlyDays || {}).length || Object.keys(ben.monthlyEndingBalances || {}).length)) return true;
    return false;
  }

  function cloudConfigValid(cfg) {
    return Boolean(cfg && C.normalizeAppsScriptUrl(cfg.url || '').ok && cfg.token && cfg.token.length >= 16);
  }

  function refreshCloudUi() {
    const cfg = loadCloudConfig();
    const info = document.getElementById('cloudSyncInfo');
    if (info) {
      info.textContent = cfg.lastSyncAt
        ? `Última sincronização: ${new Date(cfg.lastSyncAt).toLocaleString('pt-BR')}`
        : 'Ainda não sincronizado neste aparelho.';
    }
    const banner = document.getElementById('syncBanner');
    if (banner) {
      const text = ui.cloudConflict
        ? 'A planilha tem alterações mais recentes. Abra Configurações e escolha qual versão manter.'
        : (ui.cloudLastError || '');
      banner.classList.toggle('hidden', !text);
      const label = document.getElementById('syncBannerText');
      if (label) label.textContent = text;
    }
    const btn = document.getElementById('btnCloudSync');
    if (btn) {
      btn.disabled = ui.cloudSyncing;
      btn.textContent = ui.cloudSyncing ? 'Sincronizando…' : 'Sincronizar com a planilha';
    }
    const box = document.getElementById('cloudConfirmBox');
    if (box) box.classList.toggle('hidden', !ui.cloudConflict);
  }

  function setCloudConflict(message, meta) {
    ui.cloudConflict = true;
    ui.cloudConflictMeta = meta || null;
    ui.cloudConflictRemote = meta && meta.state ? meta.state : null;
    const box = document.getElementById('cloudConfirmBox');
    const text = document.getElementById('cloudConfirmText');
    if (text) text.textContent = message;
    if (box) box.classList.remove('hidden');
    refreshCloudUi();
  }

  function clearCloudConflict() {
    ui.cloudConflict = false;
    ui.cloudConflictMeta = null;
    ui.cloudConflictRemote = null;
    const box = document.getElementById('cloudConfirmBox');
    if (box) box.classList.add('hidden');
    refreshCloudUi();
  }

  async function fetchCloudManifest(cfg) {
    if (!canSubtleHash) return null;
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'manifest', token: cfg.token })
    });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    if (data && data.ok) return data;
    if (data && /desconhecida/i.test(String(data.error || ''))) return null;
    throw new Error((data && data.error) || 'Não foi possível consultar a planilha.');
  }

  async function fetchCloudBackup(cfg) {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'restore', token: cfg.token })
    });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    if (!res.ok || !data || !data.ok) throw new Error((data && data.error) || 'Não foi possível ler o backup da planilha.');
    const payload = data.payload || { version: 1, transactions: [] };
    const check = C.validateBackupPayload(JSON.stringify(payload));
    if (!check.ok) throw new Error(check.error);
    let hash = data.hash || '';
    if (!hash) hash = await stateHash(payload);
    return {
      state: check.state,
      hash,
      updatedAt: data.updatedAt || '',
      hasData: hasMeaningfulData(check.state),
      payload
    };
  }

  async function pushCloudBackup(cfg, expectedHash, force) {
    const body = { action: 'backup', token: cfg.token, payload: state };
    if (!force && expectedHash && canSubtleHash) body.expectedHash = expectedHash;
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    if (!res.ok || !data || !data.ok) {
      if (data && data.conflict) {
        const err = new Error('A planilha foi atualizada em outro aparelho.');
        err.conflict = true;
        err.remoteHash = data.hash || '';
        err.updatedAt = data.updatedAt || '';
        throw err;
      }
      throw new Error((data && data.error) || 'Falha ao salvar na planilha.');
    }
    const localHash = await stateHash(state);
    const remoteHash = data.hash || localHash;
    saveCloudPatch({
      lastRemoteHash: remoteHash,
      lastLocalHash: localHash,
      lastSyncAt: Date.now(),
      lastRemoteUpdatedAt: data.updatedAt || '',
      pendingLocalPush: false
    });
    return data;
  }

  function flushPendingCloudBackup() {
    const cfg = loadCloudConfig();
    if (!cloudConfigValid(cfg) || ui.restoringRemote) return;
    if (!cloudSyncTimer && !cfg.pendingLocalPush) return;
    if (cloudSyncTimer) {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = null;
    }
    const bodyStr = JSON.stringify({ action: 'backup', token: cfg.token, payload: state });
    try {
      fetch(cfg.url, {
        method: 'POST',
        keepalive: bodyStr.length < 60000,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: bodyStr
      }).then((res) => (res && res.ok ? res.json() : null)).then(async (data) => {
        if (data && data.ok) {
          const localHash = await stateHash(state);
          saveCloudPatch({
            lastRemoteHash: data.hash || localHash,
            lastLocalHash: localHash,
            lastSyncAt: Date.now(),
            lastRemoteUpdatedAt: data.updatedAt || '',
            pendingLocalPush: false
          });
        }
      }).catch(() => {});
    } catch (_) {}
  }

  async function applyRemoteBackup(remote, remoteHash, updatedAt) {
    ui.restoringRemote = true;
    let cleanedRemote = false;
    try {
      const localFisio = state.scarletFisio;
      state = remote;
      const localFisioTs = Number(localFisio && localFisio.atualizadoEm) || 0;
      const remoteFisioTs = Number(state.scarletFisio && state.scarletFisio.atualizadoEm) || 0;
      if (localFisio && (!state.scarletFisio || localFisioTs > remoteFisioTs)) state.scarletFisio = localFisio;
      if (F && state.faturas) {
        cleanedRemote = F.dedupeSimItems(state.faturas) > 0;
      }
      saveState({ markDirty: false });
      const localHash = await stateHash(state);
      saveCloudPatch({
        lastRemoteHash: remoteHash || localHash,
        lastLocalHash: localHash,
        lastSyncAt: Date.now(),
        lastRemoteUpdatedAt: updatedAt || '',
        pendingLocalPush: cleanedRemote
      });
      clearCloudConflict();
      if (!ui.userPickedPeriod) {
        const activePeriod = getActivePeriod();
        ui.year = activePeriod.year;
        ui.month = activePeriod.month;
      }
      render();
    } finally {
      ui.restoringRemote = false;
    }
    if (cleanedRemote) scheduleCloudSync(80);
  }

  async function syncMainCloud(opts) {
    const options = opts || {};
    const auto = Boolean(options.auto);
    const reason = options.reason || (auto ? 'save' : 'manual');
    const preferRemote = reason === 'open' || reason === 'resume';
    const cfg = loadCloudConfig();
    if (!cloudConfigValid(cfg)) {
      if (!auto) setCloudStatus('Informe uma URL e um token válidos da planilha.', true);
      return { ok: false, error: 'Configuração ausente.' };
    }
    if (cloudSyncRunning) {
      cloudSyncQueued = true;
      return { ok: false, queued: true };
    }
    cloudSyncRunning = true;
    if (!auto) {
      ui.cloudSyncing = true;
      ui.cloudLastError = '';
      refreshCloudUi();
      setCloudStatus('Verificando a planilha…', false);
    }
    try {
      const localHash = await stateHash(state);
      const fastCfg = loadCloudConfig();

      // Se houve edição local que ainda não foi confirmada na planilha (ex.: reload rápido ou edição instantânea),
      // envia primeiro para a planilha sem notificar e sem sobrescrever com versão antiga.
      if (fastCfg.pendingLocalPush && hasMeaningfulData(state)) {
        if (auto && reason === 'save') {
          await pushCloudBackup(fastCfg, '', true);
          clearCloudConflict();
          ui.cloudLastMessage = 'Backup enviado.';
          return { ok: true, action: 'push' };
        }
        if (preferRemote) {
          await pushCloudBackup(fastCfg, '', true);
          clearCloudConflict();
          ui.cloudLastMessage = 'Backup enviado.';
          return { ok: true, action: 'push' };
        }
      }

      // Caminho rápido ao salvar localmente; ao abrir/retomar sem pendência local, verifica a planilha primeiro.
      if (!preferRemote && fastCfg.cloudHasManifest && fastCfg.lastRemoteHash && fastCfg.lastLocalHash &&
          localHash !== fastCfg.lastLocalHash && hasMeaningfulData(state)) {
        try {
          await pushCloudBackup(fastCfg, fastCfg.lastRemoteHash, false);
          clearCloudConflict();
          ui.cloudLastMessage = 'Backup enviado.';
          if (!auto) setCloudStatus('Backup enviado para a planilha.', false);
          return { ok: true, action: 'push' };
        } catch (err) {
          if (err && err.conflict) {
            if (auto && reason === 'save') {
              await pushCloudBackup(fastCfg, '', true);
              clearCloudConflict();
              return { ok: true, action: 'push' };
            }
            const remote = await fetchCloudBackup(fastCfg);
            setCloudConflict('A planilha mudou em outro aparelho. Escolha qual backup manter.', {
              hash: remote.hash, updatedAt: remote.updatedAt, state: remote.state
            });
            if (!auto) setCloudStatus('Conflito: a planilha e este aparelho têm alterações recentes.', true);
            return { ok: false, conflict: true };
          }
          throw err;
        }
      }
      let manifest = null;
      try { manifest = await fetchCloudManifest(cfg); } catch (err) { manifest = null; if (!auto) throw err; }
      if (manifest) saveCloudPatch({ cloudHasManifest: true });
      else if (canSubtleHash) saveCloudPatch({ cloudHasManifest: false });
      let remoteHash = manifest && manifest.hash ? manifest.hash : '';
      let remoteHasData = manifest ? Boolean(manifest.hasData) : null;
      let remoteUpdatedAt = manifest ? (manifest.updatedAt || '') : '';
      let fullRemote = null;
      if (!manifest) {
        fullRemote = await fetchCloudBackup(cfg);
        remoteHash = fullRemote.hash;
        remoteHasData = fullRemote.hasData;
        remoteUpdatedAt = fullRemote.updatedAt;
      }

      const localChanged = cfg.lastLocalHash ? localHash !== cfg.lastLocalHash : hasMeaningfulData(state);
      const remoteChanged = cfg.lastRemoteHash ? remoteHash !== cfg.lastRemoteHash : Boolean(remoteHasData);

      // Ao abrir o app, prioriza trazer os dados da planilha imediatamente sem perguntar nem enviar para Backup.
      if (preferRemote) {
        if (remoteHasData && (remoteChanged || !localChanged || !hasMeaningfulData(state))) {
          if (remoteHash !== localHash || !hasMeaningfulData(state)) {
            const remote = fullRemote || await fetchCloudBackup(cfg);
            await applyRemoteBackup(remote.state, remote.hash, remote.updatedAt);
            ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
            return { ok: true, action: 'pull' };
          }
          clearCloudConflict();
          saveCloudPatch({ lastSyncAt: Date.now(), lastRemoteUpdatedAt: remoteUpdatedAt || cfg.lastRemoteUpdatedAt || '' });
          ui.cloudLastMessage = 'Tudo em dia.';
          return { ok: true, action: 'noop' };
        }
        if (!remoteHasData && hasMeaningfulData(state)) {
          await pushCloudBackup(cfg, '', false);
          clearCloudConflict();
          ui.cloudLastMessage = 'Backup enviado.';
          return { ok: true, action: 'push' };
        }
      }

      if (!localChanged && !remoteChanged) {
        clearCloudConflict();
        saveCloudPatch({ lastSyncAt: Date.now(), lastRemoteUpdatedAt: remoteUpdatedAt || cfg.lastRemoteUpdatedAt || '' });
        ui.cloudLastMessage = 'Tudo em dia.';
        if (!auto) setCloudStatus('Tudo em dia. Nenhuma atualização recente na planilha.', false);
        return { ok: true, action: 'noop' };
      }

      if (remoteChanged && !localChanged) {
        if (!remoteHasData && hasMeaningfulData(state)) {
          setCloudConflict('A planilha está vazia, mas este aparelho tem dados. Escolha qual backup manter.', {
            hash: remoteHash, updatedAt: remoteUpdatedAt, state: fullRemote ? fullRemote.state : null
          });
          return { ok: false, conflict: true };
        }
        const remote = fullRemote || await fetchCloudBackup(cfg);
        await applyRemoteBackup(remote.state, remote.hash, remote.updatedAt);
        ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
        if (!auto) setCloudStatus('Dados atualizados a partir da planilha.', false);
        return { ok: true, action: 'pull' };
      }

      if (!remoteChanged && localChanged) {
        if (!hasMeaningfulData(state) && remoteHasData) {
          const remote = fullRemote || await fetchCloudBackup(cfg);
          await applyRemoteBackup(remote.state, remote.hash, remote.updatedAt);
          ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
          if (!auto) setCloudStatus('Dados atualizados a partir da planilha.', false);
          return { ok: true, action: 'pull' };
        }
        const expected = canSubtleHash ? (cfg.lastRemoteHash || remoteHash) : '';
        await pushCloudBackup(cfg, expected, false);
        clearCloudConflict();
        ui.cloudLastMessage = 'Backup enviado.';
        if (!auto) setCloudStatus('Backup enviado para a planilha.', false);
        return { ok: true, action: 'push' };
      }

      // Ambos mudaram desde a última sincronização.
      if (!hasMeaningfulData(state) && remoteHasData) {
        const remote = fullRemote || await fetchCloudBackup(cfg);
        await applyRemoteBackup(remote.state, remote.hash, remote.updatedAt);
        ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
        if (!auto) setCloudStatus('Dados atualizados a partir da planilha.', false);
        return { ok: true, action: 'pull' };
      }
      if (remoteHasData === false && hasMeaningfulData(state)) {
        await pushCloudBackup(cfg, '', false);
        clearCloudConflict();
        ui.cloudLastMessage = 'Backup enviado.';
        if (!auto) setCloudStatus('Backup enviado para a planilha.', false);
        return { ok: true, action: 'push' };
      }
      const remote = fullRemote || await fetchCloudBackup(cfg);
      setCloudConflict('Há alterações recentes na planilha e também neste aparelho. Escolha qual backup manter.', {
        hash: remote.hash, updatedAt: remote.updatedAt, state: remote.state
      });
      if (!auto) setCloudStatus('Conflito: a planilha e este aparelho têm alterações recentes.', true);
      return { ok: false, conflict: true };
    } catch (err) {
      if (err && err.conflict) {
        try {
          const remote = await fetchCloudBackup(cfg);
          if (preferRemote && remote && remote.hasData) {
            await applyRemoteBackup(remote.state, remote.hash, remote.updatedAt);
            ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
            return { ok: true, action: 'pull' };
          }
          setCloudConflict('A planilha mudou em outro aparelho. Escolha qual backup manter.', {
            hash: remote.hash, updatedAt: remote.updatedAt, state: remote.state
          });
        } catch (_) {
          if (!preferRemote) {
            ui.cloudLastError = 'A planilha mudou em outro aparelho.';
            refreshCloudUi();
          }
        }
        return { ok: false, conflict: true };
      }
      const message = err && err.message ? err.message : 'Erro ao sincronizar com a planilha.';
      const offlineFailure = auto && (navigator.onLine === false || /failed to fetch|networkerror|load failed/i.test(message));
      if (!auto) {
        ui.cloudLastError = message;
        setCloudStatus(message, true);
        refreshCloudUi();
      } else if (!offlineFailure && reason === 'open') {
        ui.cloudLastError = '';
      }
      return { ok: false, error: message };
    } finally {
      cloudSyncRunning = false;
      if (!auto) {
        ui.cloudSyncing = false;
        refreshCloudUi();
      }
      if (cloudSyncQueued) {
        cloudSyncQueued = false;
        scheduleCloudSync(50);
      }
    }
  }

  function scheduleCloudSync(delayMs) {
    const cfg = loadCloudConfig();
    if (!cloudConfigValid(cfg)) return;
    if (ui.restoringRemote) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      cloudSyncTimer = null;
      syncMainCloud({ auto: true, reason: 'save' });
    }, typeof delayMs === 'number' ? delayMs : 80);
  }

  // Per\u00edodo vis\u00edvel: de setembro de 2026 at\u00e9 o m\u00eas mais distante com dados ou 24 meses \u00e0 frente.
  function ymIndex(year, monthIdx) {
    return year * 12 + monthIdx;
  }

  // O acervo do app começa em setembro de 2026; meses anteriores ficam fora do seletor.
  const PERIOD_FLOOR = ymIndex(2026, 8);

  function getActiveClosingRule(ownerOverride) {
    const owner = ownerOverride !== undefined ? ownerOverride : ui.ownerFilter;
    return C.resolveClosingRule(state, owner, ui.deviceClosingUser);
  }

  function getActivePeriod(refDate, ownerOverride) {
    const rule = getActiveClosingRule(ownerOverride);
    const bounds = C.getActivePeriodForDate(refDate || new Date(), rule);
    if (ymIndex(bounds.year, bounds.month) < PERIOD_FLOOR) {
      return C.getPeriodBoundsForMonth(2026, 8, rule);
    }
    return bounds;
  }

  function getPeriodBounds() {
    const cur = ymIndex(now.getFullYear(), now.getMonth());
    const min = PERIOD_FLOOR;
    let max = Math.max(cur + 24, PERIOD_FLOOR + 24);
    const feed = (key) => {
      const m = /^(\d{4})-(\d{2})$/.exec(String(key || ''));
      if (!m) return;
      const v = ymIndex(Number(m[1]), Number(m[2]) - 1);
      if (v > max) max = v;
    };
    (state.transactions || []).forEach((tx) => feed(String(tx.date || '').slice(0, 7)));
    (state.bills || []).forEach((b) => {
      feed(b.startMonth);
      if (b.endMonth) feed(b.endMonth);
    });
    Object.keys(state.billPayments || {}).forEach(feed);
    (state.goals || []).forEach((g) => (g.history || []).forEach((h) => feed(String(h.date || '').slice(0, 7))));
    (state.purchases || []).forEach((p) => feed(p.monthKey || String(p.date || '').slice(0, 7)));
    if (F) {
      const f = F.ensureFaturasState(state);
      const lastM = F.getMaxActiveMonth(f);
      for (let m = 1; m <= lastM; m++) {
        if (F.getMonthItems(f, m).length) {
          feed(typeof F.invoiceMIdxToSpendMonthKey === 'function' ? F.invoiceMIdxToSpendMonthKey(m) : F.mIdxToMonthKey(m - 1));
        }
      }
    }
    if (state.scarletFisio && state.scarletFisio.ganhosPorMes) {
      Object.keys(state.scarletFisio.ganhosPorMes).forEach((ym) => {
        const g = state.scarletFisio.ganhosPorMes[ym];
        const m = /^(\d{4})-(\d{2})$/.exec(ym);
        if (m && g && (g.ganhoPossivel > 0 || g.total > 0)) {
          const next = ymIndex(Number(m[1]), Number(m[2])); // m\u00eas seguinte (M-1 -> M)
          feed(`${Math.floor(next / 12)}-${String((next % 12) + 1).padStart(2, '0')}`);
        }
      });
    }
    return { min, max };
  }

  function getYearOptions() {
    const { min, max } = getPeriodBounds();
    const years = [];
    for (let y = Math.floor(min / 12); y <= Math.floor(max / 12) + 1; y++) years.push(y);
    if (!years.includes(ui.year)) years.push(ui.year);
    return years.sort((a, b) => a - b);
  }

  function renderPeriodBar() {
    const years = getYearOptions();
    const currentLabel = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    const atFloor = ymIndex(ui.year, ui.month) <= PERIOD_FLOOR;
    const closingRule = getActiveClosingRule();
    const bounds = C.getPeriodBoundsForMonth(ui.year, ui.month, closingRule);
    const closingNoteHtml = closingRule.mode !== 'calendar_end'
      ? `<div class="period-closing-note">Encerra em ${C.escapeHtml(C.formatDateBR(bounds.closeDateISO))} · ${C.escapeHtml(C.formatClosingRuleLabel(closingRule))} (${C.escapeHtml(closingRule.profileLabel)})</div>`
      : '';
    const yearChips = years
      .map((y) => `<button type="button" class="year-chip${y === ui.year ? ' active' : ''}" data-year="${y}">${y}</button>`)
      .join('');
    const monthBtns = C.MONTHS.map((m) => {
      if (ymIndex(ui.year, m.idx) < PERIOD_FLOOR) return '';
      const active = m.idx === ui.month ? ' active' : '';
      return `<button type="button" class="month-chip${active}" data-month="${m.idx}" style="background:${monthTintForTheme(m.tint, themeForCurrentSetting())}">${m.short}</button>`;
    }).join('');

    document.getElementById('periodContainer').innerHTML = `
      <div class="period-bar">
        <div class="period-head">
          <div>
            <div class="period-caption">Período</div>
            <div class="period-current serif">${C.escapeHtml(currentLabel)}</div>
            ${closingNoteHtml}
          </div>
          <div class="month-nav" role="group" aria-label="Navegar meses">
            <button type="button" class="btn-sm" data-period-step="-1" aria-label="Mês anterior"${atFloor ? ' disabled' : ''}>‹</button>
            <button type="button" class="btn-sm" data-period-today>Hoje</button>
            <button type="button" class="btn-sm" data-period-step="1" aria-label="Próximo mês">›</button>
          </div>
        </div>
        <div class="period-years" role="group" aria-label="Selecionar ano">${yearChips}</div>
        <div class="months-grid" role="group" aria-label="Meses do ano">${monthBtns}</div>
      </div>
    `;

    applyMonthTint(themeForCurrentSetting());
  }

  function renderDonut(breakdown) {
    const box = document.getElementById('donutContainer');
    if (!breakdown.items.length) {
      box.innerHTML = '<div class="empty-txt">Nenhuma despesa registrada neste mês.</div>';
      return;
    }

    const r = 56;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = breakdown.items.map((item) => {
      const len = (item.amountCents / breakdown.totalCents) * circ;
      const circle = `<circle cx="78" cy="78" r="${r}" fill="none" stroke="${item.color}" stroke-width="22" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 78 78)" />`;
      offset += len;
      return circle;
    }).join('');

    const legend = breakdown.items.map((item) => `
      <div class="legend-row">
        <div class="legend-left">
          <span class="dot" style="background:${item.color}"></span>
          <span>${C.escapeHtml(item.label)}</span>
        </div>
        <span><strong>${C.escapeHtml(C.formatBRL(item.amountCents))}</strong> · ${item.pct.toFixed(0)}%</span>
      </div>
    `).join('');

    box.innerHTML = `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 156 156" role="img" aria-label="Gráfico de gastos por categoria">
          <circle cx="78" cy="78" r="${r}" fill="none" class="chart-ring" stroke-width="22" />
          ${slices}
          <text x="78" y="74" text-anchor="middle" font-size="11" class="chart-muted">Total</text>
          <text x="78" y="92" text-anchor="middle" font-size="13" font-weight="700" class="chart-text serif">${C.escapeHtml(C.formatBRL(breakdown.totalCents))}</text>
        </svg>
        <div class="legend-list">${legend}</div>
      </div>
    `;
  }

  function renderConsolidado() {
    const card = document.getElementById('consolidadoCard');
    if (!card) return;
    const show = ui.ownerFilter === 'todos';
    card.classList.toggle('hidden', !show);
    if (!show) return;
    const labels = { casal: 'Casal', matheus: 'Matheus', scarlet: 'Scarlet' };
    const rows = ['casal', 'matheus', 'scarlet'].map((id) => {
      const s = C.calcMonthSummary(state, ui.year, ui.month, id);
      return `
        <div class="consolidado-row">
          <strong>${labels[id]}</strong>
          <span>Entrou ${C.escapeHtml(C.formatBRL(s.entrouCents))}</span>
          <span>Saiu ${C.escapeHtml(C.formatBRL(s.saiuCents))}</span>
          <span class="${s.isNegative ? 'neg' : ''}">Livre ${C.escapeHtml(C.formatBRL(s.livreCents))}</span>
        </div>`;
    }).join('');
    document.getElementById('consolidadoBox').innerHTML = rows +
      '<div class="consolidado-note">O total de Todos inclui o Casal e as pessoas individuais. Os filtros Matheus e Scarlet mostram apenas o que está no nome de cada um.</div>';
  }

  function renderTxRows(list, showActions) {
    if (!list.length) {
      return '<div class="empty-txt">Nenhum lançamento encontrado.</div>';
    }
    return '<div class="tx-list">' + list.map((tx) => {
      const cat = C.getCategoryInfo(tx.type, tx.category, state);
      const ownerLabel = (C.OWNERS.find((o) => o.id === (tx.owner || 'casal')) || C.OWNERS[0]).label;
      const dateBr = C.formatDateBR(tx.date);
      const sign = tx.type === 'income' ? '+' : '−';
      const title = tx.description ? C.escapeHtml(tx.description) : C.escapeHtml(cat.label);
      const pmInfo = tx.paymentMethod
        ? (C.PAYMENT_METHODS_TX || []).find((m) => m.id === tx.paymentMethod)
        : null;
      const fCat = tx.type === 'expense'
        ? resolveStandardExpenseCat(F ? F.ensureFaturasState(state) : null, tx.description || cat.label, 'tx_' + tx.id, tx.category, tx.category)
        : null;
      const linkedBill = tx.billId ? (state.bills || []).find((b) => b.id === tx.billId) : null;
      const actionsHtml = showActions ? `
        <div class="tx-actions">
          <button type="button" class="btn-sm" data-edit-tx="${C.escapeHtml(tx.id)}">Editar</button>
          <button type="button" class="btn-sm danger" data-del-tx="${C.escapeHtml(tx.id)}">Excluir</button>
        </div>
      ` : '';

      return `
        <div class="tx-row">
          <div class="tx-main">
            <div class="tx-desc">${title}</div>
            <div class="tx-meta">
              <span class="cat-tag"><span class="dot" style="background:${cat.color}"></span>${C.escapeHtml(cat.label)}</span>
              ${pmInfo ? `<span class="owner-tag">${C.escapeHtml(pmInfo.label)}</span>` : ''}
              ${linkedBill ? `<button type="button" class="owner-tag bill-tag" data-open-bills-month="${C.escapeHtml(tx.billMonth || String(tx.date || '').slice(0, 7))}" data-open-bills-owner="${C.escapeHtml(linkedBill.owner || 'casal')}" title="Abrir em Contas">Conta fixa</button>` : ''}
              ${fCat ? `<button type="button" class="cat-chip" data-open-gasto-cat="extrato" data-cat-id="${C.escapeHtml(tx.id)}" data-cat-desc="${C.escapeHtml(tx.description || cat.label)}" data-cat-scope="tx_${C.escapeHtml(tx.id)}" style="${categoryChipStyle(fCat.color)}">${C.escapeHtml(fCat.emoji)} ${C.escapeHtml(fCat.label)}</button>` : ''}
              <span class="owner-tag">${C.escapeHtml(ownerLabel)}</span>
              <span>${C.escapeHtml(dateBr)}</span>
            </div>
          </div>
          <div class="tx-right">
            <div class="tx-amt ${tx.type}">${sign} ${C.escapeHtml(C.formatBRL(tx.amountCents))}</div>
            ${actionsHtml}
          </div>
        </div>
      `;
    }).join('') + '</div>';
  }

  function renderBudgets() {
    if (F) F.ensureFaturasState(state);
    document.getElementById('budgetPeriodLabel').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    const items = C.calcBudgetStatusList(state, ui.year, ui.month, ui.ownerFilter, F);

    let grandTotalCents = 0;
    let totalExtratoCents = 0;
    let totalCardCents = 0;
    let totalBenefitsCents = 0;
    let totalLimitCents = 0;
    items.forEach((it) => {
      grandTotalCents += it.spentCents || 0;
      totalExtratoCents += it.extratoCents || 0;
      totalCardCents += it.cardCents || 0;
      totalBenefitsCents += it.benefitsCents || 0;
      if (it.limitCents > 0) totalLimitCents += it.limitCents;
    });

    const summaryHost = document.getElementById('budgetSummaryBox');
    if (summaryHost) {
      const originParts = [];
      if (totalExtratoCents > 0) originParts.push(`Extrato: ${C.formatBRL(totalExtratoCents)}`);
      if (totalCardCents > 0) originParts.push(`Cartão: ${C.formatBRL(totalCardCents)}`);
      if (totalBenefitsCents > 0) originParts.push(`VA & VR: ${C.formatBRL(totalBenefitsCents)}`);
      const limitLine = totalLimitCents > 0
        ? ` · Limites definidos: ${C.formatBRL(totalLimitCents)} (${((grandTotalCents / totalLimitCents) * 100).toFixed(0)}%)`
        : '';
      summaryHost.innerHTML = `
        <div class="hero-free" style="margin-bottom:0;">
          <div class="hero-label">Gasto total do mês (todas as categorias)</div>
          <div class="hero-value serif">${C.escapeHtml(C.formatBRL(grandTotalCents))}</div>
          <div class="hero-daily">${originParts.length ? C.escapeHtml(originParts.join(' · ')) : 'Nenhum gasto registrado neste mês'}${C.escapeHtml(limitLine)}</div>
        </div>
      `;
    }

    const uncatBanner = document.getElementById('budgetUncategorizedBanner');
    if (uncatBanner && typeof C.getMonthUncategorizedItems === 'function') {
      const uncat = C.getMonthUncategorizedItems(state, ui.year, ui.month, ui.ownerFilter, F);
      if (uncat.length) {
        const preview = uncat.slice(0, 6).map((u) => `
          <button type="button" class="budget-uncat-item" data-open-gasto-cat="${C.escapeHtml(u.sourceType)}" data-cat-id="${C.escapeHtml(u.sourceId || '')}" data-cat-desc="${C.escapeHtml(u.desc)}" data-cat-scope="${C.escapeHtml(u.scopeKey || '')}">
            <span><strong>${C.escapeHtml(cleanUiText(u.desc))}</strong> · <span style="color:var(--muted);">${C.escapeHtml(u.sourceLabel)}</span></span>
            <span><strong>${C.escapeHtml(C.formatBRL(u.amountCents))}</strong> · Escolher ▾</span>
          </button>
        `).join('');
        uncatBanner.innerHTML = `
          <div class="budget-uncat-head">
            <span>⚠️ ${uncat.length} ${uncat.length === 1 ? 'lançamento sem categoria neste mês' : 'lançamentos sem categoria neste mês'}</span>
            <span>Toque no item para categorizar</span>
          </div>
          <div class="budget-uncat-list">${preview}</div>
          ${uncat.length > 6 ? `<div class="page-sub" style="margin:6px 0 0;color:inherit;">Mostrando 6 de ${uncat.length} sem categoria.</div>` : ''}
        `;
        uncatBanner.classList.remove('hidden');
      } else {
        uncatBanner.innerHTML = '';
        uncatBanner.classList.add('hidden');
      }
    }

    document.getElementById('budgetList').innerHTML = items.map((item) => {
      const barColor = item.status === 'over' ? 'var(--red-fg)' : item.status === 'warn' ? 'var(--yellow-fg)' : item.color;
      const barWidth = item.limitCents > 0 ? Math.min(100, item.pct).toFixed(1) : '0';
      const limitTxt = item.limitCents > 0 ? C.formatBRL(item.limitCents) : 'Sem limite';
      const pctTxt = item.limitCents > 0 ? `${item.pct.toFixed(0)}%` : '—';
      const expanded = ui.expandedBudgetCats.has(item.id);
      const parts = [];
      if (item.extratoCents > 0) parts.push(`Extrato: ${C.formatBRL(item.extratoCents)}`);
      if (item.cardCents > 0) parts.push(`Cartão: ${C.formatBRL(item.cardCents)}`);
      if (item.benefitsCents > 0) parts.push(`VA & VR: ${C.formatBRL(item.benefitsCents)}`);
      const breakdownHtml = (item.cardCents > 0 || item.benefitsCents > 0)
        ? `<div class="budget-sub">${C.escapeHtml(parts.join(' · '))}</div>`
        : '';
      const catItems = Array.isArray(item.items) ? item.items : [];
      const detailsHtml = expanded ? `
        <div class="budget-detail-list">
          ${catItems.length
            ? catItems.map((entry) => {
              const dateBr = entry.date ? C.formatDateBR(entry.date) : '';
              return `<button type="button" class="budget-detail-row budget-detail-btn" data-open-gasto-cat="${C.escapeHtml(entry.sourceType || entry.source || 'extrato')}" data-cat-id="${C.escapeHtml(entry.sourceId || '')}" data-cat-desc="${C.escapeHtml(entry.desc || item.label)}" data-cat-scope="${C.escapeHtml(entry.scopeKey || '')}">
                <div class="budget-detail-main">
                  <div class="budget-detail-desc">${C.escapeHtml(cleanUiText(entry.desc || item.label))}</div>
                  <div class="budget-detail-meta">
                    ${entry.sourceLabel ? `<span>${C.escapeHtml(entry.sourceLabel)}</span>` : ''}
                    ${dateBr ? `<span>· ${C.escapeHtml(dateBr)}</span>` : ''}
                    <span>· Toque para mudar categoria</span>
                  </div>
                </div>
                <div class="budget-detail-amt">${C.escapeHtml(C.formatBRL(entry.amountCents))}</div>
              </button>`;
            }).join('')
            : '<div class="empty-txt" style="padding:4px 0;">Nenhum gasto nesta categoria neste mês.</div>'}
        </div>
      ` : '';

      return `
        <div class="budget-item">
          <div class="budget-top">
            <button type="button" class="budget-toggle-btn" data-toggle-budget-cat="${C.escapeHtml(item.id)}" aria-expanded="${expanded ? 'true' : 'false'}">
              <span class="cat-tag"><span class="dot" style="background:${item.color}"></span>${C.escapeHtml(item.label)}</span>
              <span class="budget-chevron">${expanded ? '▾' : '▸'}</span>
            </button>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="status-badge ${item.status}">${C.escapeHtml(item.statusLabel)}</span>
              <button type="button" class="btn-sm" data-edit-budget="${C.escapeHtml(item.id)}">${item.limitCents > 0 ? 'Alterar' : 'Definir'}</button>
            </div>
          </div>
          <button type="button" class="budget-summary-btn" data-toggle-budget-cat="${C.escapeHtml(item.id)}" aria-expanded="${expanded ? 'true' : 'false'}">
            <div class="budget-vals">
              <span>Gasto: <strong>${C.escapeHtml(C.formatBRL(item.spentCents))}</strong></span>
              <span>Limite: <strong>${C.escapeHtml(limitTxt)}</strong> · ${pctTxt}</span>
            </div>
            ${breakdownHtml}
            <div class="bar-track">
              <div class="bar-fill" style="width:${barWidth}%;background:${barColor}"></div>
            </div>
          </button>
          ${detailsHtml}
        </div>
      `;
    }).join('');
  }

  function renderGoalInsight(goal, m) {
    const targetBr = C.formatDateBR(goal.targetDate);
    let planLine = '';
    if (m.plan.status === 'done') {
      planLine = 'Meta concluída! Você já guardou o valor desejado.';
    } else if (m.plan.status === 'overdue') {
      planLine = `O prazo de ${targetBr} já chegou e ainda faltam ${C.formatBRL(m.remainingCents)}.`;
    } else {
      planLine = `Para chegar lá até ${targetBr}, guarde ${C.formatBRL(m.plan.perDayCents)} por dia, ${C.formatBRL(m.plan.perWeekCents)} por semana ou ${C.formatBRL(m.plan.perMonthCents)} por mês.`;
    }

    let paceLine = '';
    if (m.pace.status === 'done') {
      paceLine = 'Parabéns pelo objetivo alcançado.';
    } else if (m.pace.status === 'none') {
      paceLine = 'Guarde um primeiro valor pelo botão Guardar para calcular seu ritmo atual.';
    } else if (m.pace.status === 'stalled') {
      paceLine = 'Sem ritmo positivo nos últimos 90 dias para projetar a data de conclusão.';
    } else {
      const projBr = C.formatDateBR(m.pace.projectedDate);
      const absDiff = Math.abs(m.pace.diffDays);
      const relTxt = m.pace.diffDays === 0
        ? 'exatamente no prazo'
        : m.pace.diffDays < 0
          ? `${absDiff} ${absDiff === 1 ? 'dia' : 'dias'} antes do prazo`
          : `${absDiff} ${absDiff === 1 ? 'dia' : 'dias'} depois do prazo`;
      paceLine = `No seu ritmo atual de ${C.formatBRL(m.pace.monthlyCents)} por mês, você conclui em ${projBr}, ${relTxt}.`;
    }

    return `
      <div class="goal-insight">
        <div>${C.escapeHtml(planLine)}</div>
        <div>${C.escapeHtml(paceLine)}</div>
      </div>
    `;
  }

  function hasActiveGoalsFilters() {
    return ui.goalsOwnerFilter !== 'todos' || ui.goalsStatusFilter !== 'all' || Boolean((ui.goalsSearch || '').trim());
  }

  function hasActiveInvestmentFilters() {
    return ui.invOwnerFilter !== 'todos'
      || ui.invInstitutionFilter !== 'all'
      || ui.invTypeFilter !== 'all'
      || ui.invMetaFilter !== 'all'
      || Boolean((ui.invSearch || '').trim());
  }

  function buildInteractiveDonutSvg(items, totalCents, opts) {
    const options = opts || {};
    const r = 52;
    const cx = 68;
    const cy = 68;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const slices = items.map((it) => {
      const ratio = totalCents > 0 ? Math.max(0, it.valueCents / totalCents) : 0;
      const len = ratio * circ;
      const isSelected = options.activeKey && options.activeKey === it.key;
      const opacity = options.activeKey && !isSelected ? '0.45' : '1';
      const dataAttr = options.dataAttr ? ` ${options.dataAttr}="${C.escapeHtml(it.key)}"` : '';
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.escapeHtml(it.color)}" stroke-width="${isSelected ? 22 : 18}" opacity="${opacity}" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" style="cursor:${options.dataAttr ? 'pointer' : 'default'};"${dataAttr}><title>${C.escapeHtml(it.label)}: ${C.escapeHtml(C.formatBRL(it.valueCents))} (${it.pct.toFixed(1)}%)</title></circle>`;
      offset += len;
      return seg;
    }).join('');

    const legend = items.map((it) => {
      const isSelected = options.activeKey && options.activeKey === it.key;
      const dataAttr = options.dataAttr ? ` ${options.dataAttr}="${C.escapeHtml(it.key)}"` : '';
      return `<button type="button" class="mi-legend-btn${isSelected ? ' active' : ''}"${dataAttr}>
        <span class="mi-legend-left">
          <span class="mi-legend-dot" style="background:${C.escapeHtml(it.color)};"></span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${C.escapeHtml(it.label)}</span>
        </span>
        <span style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;"><strong>${C.escapeHtml(C.formatBRL(it.valueCents))}</strong> <span style="color:var(--muted);font-size:11px;">(${it.pct.toFixed(0)}%)</span>${it.subBadgeHtml || ''}</span>
      </button>`;
    }).join('');

    const centerVal = C.isHidingValues() ? '••••' : C.formatBRL(totalCents);
    return `
      <div class="mi-donut-wrap">
        <svg width="136" height="136" viewBox="0 0 136 136" role="img" aria-label="${C.escapeHtml(options.ariaLabel || 'Distribuição')}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line-soft)" stroke-width="18"></circle>
          ${slices}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--muted)" font-size="10" font-weight="600">${C.escapeHtml(options.centerLabel || 'Total')}</text>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700">${C.escapeHtml(centerVal)}</text>
        </svg>
        <div class="mi-donut-legend">${legend}</div>
      </div>
    `;
  }

  function buildPatrimonyLineSvg(evo, mode, gradId) {
    const months = (evo && Array.isArray(evo.months)) ? evo.months : [];
    if (!months.length) return '<div class="empty-txt">Sem dados suficientes para exibir a evolução.</div>';
    const values = months.map((m) => (mode === 'invest' ? m.investCents : (mode === 'goals' ? m.goalsCents : m.totalCents)));
    const secondary = mode === 'invest' ? months.map((m) => m.investedCents) : null;
    const maxVal = Math.max(100, ...values, ...(secondary || [0]));

    const W = 540;
    const H = 178;
    const padL = 16;
    const padR = 16;
    const padT = 24;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = months.length > 1 ? plotW / (months.length - 1) : 0;

    const ptX = (i) => (months.length === 1 ? padL + plotW / 2 : padL + i * stepX);
    const ptY = (val) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const mainPts = values.map((v, i) => ({ x: ptX(i), y: ptY(v), v, label: months[i].label }));
    const lineD = mainPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaD = mainPts.length > 1
      ? `${lineD} L${mainPts[mainPts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${mainPts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

    const secLineD = secondary
      ? secondary.map((v, i) => `${i === 0 ? 'M' : 'L'}${ptX(i).toFixed(1)},${ptY(v).toFixed(1)}`).join(' ')
      : '';

    const gridLines = [0, 0.5, 1].map((frac) => {
      const y = padT + plotH * (1 - frac);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--line-soft)" stroke-dasharray="3 3" stroke-width="1"></line>`;
    }).join('');

    const dots = mainPts.map((p, i) => {
      const showVal = i === mainPts.length - 1 || (i === 0 && mainPts.length <= 6) || (p.v > 0 && i === mainPts.findIndex((x) => x.v > 0));
      const shortVal = C.isHidingValues() ? '•••' : C.formatBRL(p.v);
      const anchor = i === 0 ? 'start' : (i === mainPts.length - 1 ? 'end' : 'middle');
      return `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="var(--accent)" stroke="var(--card)" stroke-width="2">
            <title>${C.escapeHtml(p.label)}: ${C.escapeHtml(C.formatBRL(p.v))}</title>
          </circle>
          ${showVal ? `<text x="${p.x.toFixed(1)}" y="${Math.max(13, p.y - 9).toFixed(1)}" text-anchor="${anchor}" fill="var(--ink)" font-size="10.5" font-weight="700">${C.escapeHtml(shortVal)}</text>` : ''}
          <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--muted)" font-size="10.5">${C.escapeHtml(p.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="mi-evol-wrap">
        <svg class="mi-evol-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução patrimonial">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.26"></stop>
              <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"></stop>
            </linearGradient>
          </defs>
          ${gridLines}
          ${areaD ? `<path d="${areaD}" fill="url(#${gradId})"></path>` : ''}
          ${secLineD ? `<path d="${secLineD}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 4"></path>` : ''}
          <path d="${lineD}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>
          ${dots}
        </svg>
      </div>
    `;
  }

  function renderGoals() {
    const box = document.getElementById('goalsList');
    const summaryShell = document.getElementById('goalsSummaryShell');
    const chartsBox = document.getElementById('goalsChartsBox');
    const allGoals = state.goals || [];
    const filterCard = document.getElementById('goalsFiltersCard');
    if (filterCard) filterCard.classList.toggle('hidden', !allGoals.length);

    document.querySelectorAll('[data-goal-filter-owner]').forEach((b) => {
      b.classList.toggle('active', b.dataset.goalFilterOwner === ui.goalsOwnerFilter);
    });
    document.querySelectorAll('[data-goal-filter-status]').forEach((b) => {
      b.classList.toggle('active', b.dataset.goalFilterStatus === ui.goalsStatusFilter);
    });
    const searchEl = document.getElementById('goalsSearchInput');
    if (searchEl && document.activeElement !== searchEl) searchEl.value = ui.goalsSearch || '';

    const drawer = document.getElementById('goalsFiltersDrawer');
    if (drawer) drawer.classList.toggle('hidden', !ui.goalsFiltersOpen);
    const toggleBtn = document.getElementById('btnToggleGoalsFilters');
    const extraCount = ui.goalsStatusFilter !== 'all' ? 1 : 0;
    if (toggleBtn) {
      toggleBtn.textContent = `Filtros${extraCount ? ` (${extraCount})` : ''} ${ui.goalsFiltersOpen ? '▴' : '▾'}`;
      toggleBtn.classList.toggle('has-active', extraCount > 0);
      toggleBtn.setAttribute('aria-expanded', String(Boolean(ui.goalsFiltersOpen)));
    }
    const activeTagsEl = document.getElementById('goalsActiveTags');
    if (activeTagsEl) {
      const tags = [];
      if (!ui.goalsFiltersOpen && ui.goalsStatusFilter !== 'all') {
        const lbl = ui.goalsStatusFilter === 'done' ? 'Concluídas' : 'Em andamento';
        tags.push(`<button type="button" class="mi-active-tag" data-goal-filter-status="all">Situação: ${lbl} ×</button>`);
      }
      if (tags.length) {
        activeTagsEl.innerHTML = tags.join('') + '<button type="button" class="btn-sm" data-clear-goals-filters="1">Limpar</button>';
        activeTagsEl.classList.remove('hidden');
      } else {
        activeTagsEl.innerHTML = '';
        activeTagsEl.classList.add('hidden');
      }
    }

    const activeFilters = hasActiveGoalsFilters();
    const clearBtn = document.getElementById('btnClearGoalsFilters');
    if (clearBtn) clearBtn.classList.toggle('hidden', !activeFilters);

    const goals = C.filterGoals(allGoals, {
      owner: ui.goalsOwnerFilter,
      status: ui.goalsStatusFilter,
      search: ui.goalsSearch
    });

    const infoEl = document.getElementById('goalsFilterInfo');
    if (infoEl) {
      infoEl.textContent = activeFilters && allGoals.length
        ? `Mostrando ${goals.length} de ${allGoals.length} meta${allGoals.length === 1 ? '' : 's'}.`
        : `${allGoals.length} meta${allGoals.length === 1 ? '' : 's'} cadastrada${allGoals.length === 1 ? '' : 's'}.`;
    }

    if (!allGoals.length) {
      if (summaryShell) summaryShell.classList.add('hidden');
      if (chartsBox) chartsBox.classList.add('hidden');
      box.innerHTML = '<div class="card"><div class="empty-txt">Nenhuma meta criada ainda. Toque em "Nova meta" para começar. Quando você cadastrar metas, os gráficos de progresso e evolução patrimonial aparecerão automaticamente aqui.</div></div>';
      return;
    }
    if (!goals.length) {
      if (summaryShell) summaryShell.classList.add('hidden');
      if (chartsBox) chartsBox.classList.add('hidden');
      box.innerHTML = '<div class="card"><div class="empty-txt">Nenhuma meta encontrada com os filtros atuais. <button type="button" class="btn-sm" data-clear-goals-filters="1" style="margin-left:6px;">Limpar filtros</button></div></div>';
      return;
    }

    // Resumo + Gráficos de Metas e Evolução Patrimonial
    const ov = C.calcGoalsOverview(goals);
    const matchingInvestments = C.filterInvestments(state.investments || [], { owner: ui.goalsOwnerFilter });
    const evo = C.calcPatrimonyEvolution(matchingInvestments, goals);
    if (summaryShell) {
      summaryShell.classList.remove('hidden');
      summaryShell.innerHTML = `
        <div class="hero-free">
          <div class="hero-label">Total guardado em metas</div>
          <div class="hero-value serif">${C.escapeHtml(C.formatBRL(ov.totalSavedCents))}</div>
          <div class="hero-daily">${ov.overallPct.toFixed(0)}% de ${C.escapeHtml(C.formatBRL(ov.totalTargetCents))} · ${ov.activeCount} ativa${ov.activeCount === 1 ? '' : 's'}, ${ov.doneCount} concluída${ov.doneCount === 1 ? '' : 's'}</div>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card orange">
            <div class="kpi-lbl">Falta guardar</div>
            <div class="kpi-val serif">${C.escapeHtml(C.formatBRL(ov.totalRemainingCents))}</div>
          </div>
          <div class="kpi-card green">
            <div class="kpi-lbl">Patrimônio total</div>
            <div class="kpi-val serif">${C.escapeHtml(C.formatBRL(evo.currentTotalCents))}</div>
            <div class="kpi-sub">Metas + investimentos</div>
          </div>
        </div>
      `;
    }
    if (chartsBox) {
      chartsBox.classList.remove('hidden');
      const goalMode = ui.patrimonyChartScope === 'goals' ? 'goals' : 'all';
      const barsHtml = ov.byGoal.slice(0, 6).map((g) => `
        <div>
          <div class="mi-bar-item-head">
            <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${C.escapeHtml(g.name)}</span>
            <span style="white-space:nowrap;"><strong>${g.pct.toFixed(0)}%</strong> · ${C.escapeHtml(C.formatBRL(g.savedCents))}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${g.pct.toFixed(1)}%;background:${C.escapeHtml(g.color)};"></div></div>
        </div>
      `).join('');
      const donutItems = ov.byOwner.map((o) => ({
        key: o.id,
        label: o.label,
        valueCents: o.savedCents > 0 ? o.savedCents : o.targetCents,
        pct: o.pct,
        color: o.color
      }));
      const donutTotal = donutItems.reduce((s, x) => s + x.valueCents, 0);
      chartsBox.innerHTML = `
        <div class="card mi-chart-card full">
          <div class="mi-chart-head">
            <div>
              <h3 class="card-title serif" style="margin:0;font-size:16px;">Evolução patrimonial</h3>
              <div class="page-sub" style="margin:2px 0 0;">Crescimento mensal consolidado</div>
            </div>
            <div class="mi-chart-tabs" role="group" aria-label="Escopo da evolução">
              <button type="button" class="mi-chip${goalMode === 'all' ? ' active' : ''}" data-patrimony-scope="all">Total (Metas + Invest.)</button>
              <button type="button" class="mi-chip${goalMode === 'goals' ? ' active' : ''}" data-patrimony-scope="goals">Só metas</button>
            </div>
          </div>
          ${buildPatrimonyLineSvg(evo, goalMode, 'patGradGoals')}
          <div class="mi-evol-meta">
            <span>Patrimônio atual: <strong>${C.escapeHtml(C.formatBRL(evo.currentTotalCents))}</strong></span>
            <span>Em metas: <strong>${C.escapeHtml(C.formatBRL(evo.currentGoalsCents))}</strong></span>
            <span>Em investimentos: <strong>${C.escapeHtml(C.formatBRL(evo.currentInvestCents))}</strong></span>
          </div>
        </div>
        <div class="card mi-chart-card">
          <div class="mi-chart-head"><h3 class="card-title serif" style="margin:0;font-size:16px;">Progresso por meta</h3></div>
          <div class="mi-bar-list">${barsHtml}</div>
        </div>
        <div class="card mi-chart-card">
          <div class="mi-chart-head"><h3 class="card-title serif" style="margin:0;font-size:16px;">Metas por titular</h3></div>
          ${buildInteractiveDonutSvg(donutItems, donutTotal, {
            centerLabel: ov.totalSavedCents > 0 ? 'Guardado' : 'Objetivo',
            ariaLabel: 'Distribuição das metas por titular',
            dataAttr: 'data-goal-filter-owner',
            activeKey: ui.goalsOwnerFilter !== 'todos' ? ui.goalsOwnerFilter : ''
          })}
        </div>
      `;
    }

    box.innerHTML = goals.map((goal) => {
      const m = C.calcGoalMetrics(goal);
      const ownerLabel = (C.OWNERS.find((o) => o.id === (goal.owner || 'casal')) || C.OWNERS[0]).label;
      const entries = [...(goal.history || [])].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || 0) - (a.createdAt || 0)));

      const histHtml = entries.length ? `
        <div class="goal-hist">
          <div class="page-sub" style="margin:0 0 6px;font-weight:600;">Histórico</div>
          ${entries.map((h) => `
            <div class="hist-row">
              <div>
                <strong>${h.type === 'withdraw' ? '− Retirou' : '+ Guardou'} ${C.escapeHtml(C.formatBRL(h.amountCents))}</strong>
                <span class="page-sub" style="margin-left:6px;">${C.escapeHtml(C.formatDateBR(h.date))}</span>
              </div>
              <div class="tx-actions">
                <button type="button" class="btn-sm" data-edit-hist="${C.escapeHtml(goal.id)}:${C.escapeHtml(h.id)}">Corrigir</button>
                <button type="button" class="btn-sm danger" data-del-hist="${C.escapeHtml(goal.id)}:${C.escapeHtml(h.id)}">Excluir</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : '';

      const confirmHtml = ui.confirmDeleteGoalId === goal.id ? `
        <div class="confirm-box">
          <div>Excluir a meta "${C.escapeHtml(goal.name)}" e todo o histórico dela?</div>
          <div class="confirm-actions">
            <button type="button" class="btn-sm danger" data-confirm-del-goal="${C.escapeHtml(goal.id)}">Confirmar exclusão</button>
            <button type="button" class="btn-sm" data-cancel-del-goal="1">Cancelar</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="goal-card">
          <div class="card-head" style="margin-bottom:4px;">
            <div>
              <h2 class="card-title serif">${C.escapeHtml(goal.name)}</h2>
              <div class="page-sub">Prazo: ${C.escapeHtml(C.formatDateBR(goal.targetDate))} · ${C.escapeHtml(ownerLabel)}</div>
            </div>
            <div class="tx-actions">
              <button type="button" class="btn-sm" data-edit-goal="${C.escapeHtml(goal.id)}">Editar</button>
              <button type="button" class="btn-sm danger" data-ask-del-goal="${C.escapeHtml(goal.id)}">Excluir</button>
            </div>
          </div>

          <div class="goal-nums">
            <strong class="serif">${C.escapeHtml(C.formatBRL(m.savedCents))}</strong> de ${C.escapeHtml(C.formatBRL(m.targetCents))} · ${m.pct.toFixed(0)}%
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${m.pct.toFixed(1)}%;background:var(--accent)"></div>
          </div>

          ${renderGoalInsight(goal, m)}

          <div class="goal-actions">
            <button type="button" class="btn" data-goal-move="${C.escapeHtml(goal.id)}:deposit">Guardar</button>
            <button type="button" class="btn-ghost" data-goal-move="${C.escapeHtml(goal.id)}:withdraw">Retirar</button>
          </div>

          ${confirmHtml}
          ${histHtml}
        </div>
      `;
    }).join('');
  }

  function renderGoalsView() {
    const sub = ui.goalsSubTab === 'investimentos' ? 'investimentos' : 'simulador';
    document.querySelectorAll('[data-goals-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.goalsSubtab === sub);
    });
    ['simulador', 'investimentos'].forEach((key) => {
      const el = document.getElementById(`goalsSub-${key}`);
      if (el) el.classList.toggle('hidden', sub !== key);
    });
    const subtitle = document.getElementById('goalsSubtitle');
    if (subtitle) {
      subtitle.textContent = sub === 'investimentos'
        ? 'Acompanhe CDBs, Tesouro Direto, ações e metas específicas'
        : 'Simule e compare investimentos para os seus objetivos';
    }
    if (sub === 'investimentos') renderInvestments();
    else renderSimulator();
  }

  function simPct(value) {
    return (Number(value) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  }

  function scheduleSimResults(delay) {
    if (simCalcTimer) clearTimeout(simCalcTimer);
    simCalcTimer = setTimeout(() => {
      simCalcTimer = null;
      renderSimulationResults();
    }, typeof delay === 'number' ? delay : 120);
  }

  function simShowError(message) {
    const el = document.getElementById('simFormError');
    if (!el) return;
    el.textContent = message;
    el.className = 'status-msg err';
  }

  function simHideError() {
    const el = document.getElementById('simFormError');
    if (!el) return;
    el.textContent = '';
    el.className = 'status-msg err hidden';
  }

  function updateSimHorizonUi() {
    const todayISO = C.localDateISO(new Date());
    const endDate = ((document.getElementById('simEndDate') || {}).value || '');
    const early = Boolean((document.getElementById('simEarlyRedemption') || {}).checked);
    const redemptionDate = ((document.getElementById('simRedemptionDate') || {}).value || '');
    const monthsToMaturity = C.isValidDateISO(endDate) ? IS.monthsBetweenDates(todayISO, endDate) : 0;
    const monthsToRedemption = early && C.isValidDateISO(redemptionDate)
      ? IS.monthsBetweenDates(todayISO, redemptionDate)
      : 0;

    const maturityEl = document.getElementById('simMonthsToMaturity');
    if (maturityEl) maturityEl.textContent = monthsToMaturity > 0 ? `${monthsToMaturity} ${monthsToMaturity === 1 ? 'mês' : 'meses'}` : '—';
    const redemptionEl = document.getElementById('simMonthsToRedemption');
    if (redemptionEl) redemptionEl.textContent = early && monthsToRedemption > 0 ? `${monthsToRedemption} ${monthsToRedemption === 1 ? 'mês' : 'meses'}` : '—';
    const earlyFields = document.getElementById('simEarlyFields');
    if (earlyFields) earlyFields.classList.toggle('hidden', !early);
    const earlyHint = document.getElementById('simEarlyHint');
    if (earlyHint) earlyHint.classList.toggle('hidden', !early);

    const hint = document.getElementById('simPeriodHint');
    if (!hint) return { endDate, early, redemptionDate, monthsToMaturity, monthsToRedemption };
    if (!C.isValidDateISO(endDate) || monthsToMaturity < 1) {
      hint.textContent = 'Informe uma data de vencimento futura para calcular o prazo.';
      return { endDate, early, redemptionDate, monthsToMaturity, monthsToRedemption };
    }
    const parts = [`Vencimento em ${C.formatDateBR(endDate)} · ${monthsToMaturity} ${monthsToMaturity === 1 ? 'mês' : 'meses'} até o vencimento.`];
    if (early) {
      if (!C.isValidDateISO(redemptionDate) || monthsToRedemption < 1) {
        parts.push('Informe uma data de resgate futura.');
      } else if (redemptionDate >= endDate) {
        parts.push('A data do resgate deve ser anterior ao vencimento.');
      } else {
        parts.push(`Resgate antecipado em ${C.formatDateBR(redemptionDate)} · ${monthsToRedemption} ${monthsToRedemption === 1 ? 'mês' : 'meses'} até o resgate.`);
      }
    }
    hint.textContent = parts.join(' ');
    return { endDate, early, redemptionDate, monthsToMaturity, monthsToRedemption };
  }

  function populateSimProducts() {
    if (!IS) return;
    const select = document.getElementById('simProduct');
    if (!select) return;
    if (!select.options.length) {
      IS.PRODUCTS.forEach((product) => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.icon} ${product.label}`;
        select.appendChild(option);
      });
      if (select.__chipRow) rebuildChipSelect(select);
    }
    const current = IS.getProduct(ui.sim && ui.sim.productId).id;
    select.value = current;
    syncChipSelect(select);
  }

  function syncSimFormFromState() {
    if (!IS) return;
    const stateValues = ui.sim || defaultSimInputs();
    populateSimProducts();
    const select = document.getElementById('simProduct');
    if (select) {
      select.value = IS.getProduct(stateValues.productId).id;
      syncChipSelect(select);
    }
    const setValue = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value;
    };
    setValue('simInitial', simMoneyInputValue(stateValues.initialCents));
    setValue('simMonthly', simMoneyInputValue(stateValues.monthlyCents));
    setValue('simTarget', stateValues.targetCents > 0 ? simMoneyInputValue(stateValues.targetCents) : '');
    setValue('simEndDate', stateValues.endDate || defaultSimEndDate());
    setValue('simRedemptionDate', stateValues.redemptionDate || '');
    const earlyCheckbox = document.getElementById('simEarlyRedemption');
    if (earlyCheckbox) earlyCheckbox.checked = Boolean(stateValues.earlyRedemption);
    setValue('simSelicAnnual', simRateInputValue(stateValues.selicAnnual));
    setValue('simFixedAnnual', simRateInputValue(stateValues.fixedAnnual));
    setValue('simInflationAnnual', simRateInputValue(stateValues.inflationAnnual));
    setValue('simRealAnnual', simRateInputValue(stateValues.realAnnual));
    setValue('simCdiAnnual', simRateInputValue(stateValues.cdiAnnual));
    setValue('simCdiPercent', simRateInputValue(stateValues.cdiPercent));
    setValue('simVariableAnnual', simRateInputValue(stateValues.variableAnnual));
    setValue('simFeeAnnual', simRateInputValue(stateValues.feeAnnual));
    setValue('simTicker', stateValues.ticker || '');
    setValue('simQuantity', stateValues.quantity > 0 ? String(stateValues.quantity) : '');
    const taxSelect = document.getElementById('simTaxKind');
    if (taxSelect) {
      taxSelect.value = stateValues.taxKind || 'regressive';
      syncChipSelect(taxSelect);
    }
    updateSimHorizonUi();
  }

  function renderSimProductInfo(product) {
    const box = document.getElementById('simProductInfo');
    if (!box) return;
    const taxLabel = IS.getTaxKind(product.taxKind).label;
    const feeLine = product.feeAnnualPct > 0
      ? `Custódia inicial de referência: ${simPct(product.feeAnnualPct)} ao ano.`
      : 'Sem custódia inicial de referência.';
    box.innerHTML = `
      <div><strong>${C.escapeHtml(product.icon)} ${C.escapeHtml(product.label)}</strong> <span class="page-sub">· ${C.escapeHtml(product.group)}</span></div>
      <div class="page-sub">${C.escapeHtml(product.description)}</div>
      <div class="page-sub">Tributação inicial: ${C.escapeHtml(taxLabel)}. ${C.escapeHtml(feeLine)}</div>
    `;
  }

  function updateSimProductUi() {
    if (!IS) return;
    const select = document.getElementById('simProduct');
    const product = IS.getProduct(select && select.value);
    const wrappers = {
      selic: 'simRateSelicWrap',
      fixed: 'simRatePrefixadoWrap',
      ipca: 'simRateIpcaWrap',
      cdi: 'simRateCdiWrap',
      variable: 'simRateVariableWrap'
    };
    Object.entries(wrappers).forEach(([kind, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', product.rateKind !== kind);
    });
    const endLabel = document.getElementById('simEndDateLabel');
    if (endLabel) endLabel.textContent = product.incomeMonths > 0 ? 'Data de conversão' : 'Vencimento';
    const variableFields = document.getElementById('simVariableFields');
    if (variableFields) variableFields.classList.toggle('hidden', !product.supportsTicker);
    renderSimProductInfo(product);
    syncChipSelect(select);
    const taxSelect = document.getElementById('simTaxKind');
    if (taxSelect) syncChipSelect(taxSelect);
    renderSimQuotePanel();
  }

  function syncSimStateFromForm() {
    if (!IS) return { ok: false, error: 'Simulador indisponível.' };
    const productSelect = document.getElementById('simProduct');
    if (!productSelect) return { ok: false, error: 'Formulário do simulador não encontrado.' };
    const product = IS.getProduct(productSelect.value);
    const initialCents = parseSimMoney((document.getElementById('simInitial') || {}).value);
    if (initialCents === null) return { ok: false, error: 'Informe um valor inicial válido.' };
    const monthlyCents = parseSimMoney((document.getElementById('simMonthly') || {}).value);
    if (monthlyCents === null) return { ok: false, error: 'Informe um aporte mensal válido.' };
    const targetCents = parseSimMoney((document.getElementById('simTarget') || {}).value);
    if (targetCents === null) return { ok: false, error: 'Informe uma meta válida ou deixe o campo em branco.' };
    const endDate = ((document.getElementById('simEndDate') || {}).value || '');
    const earlyRedemption = Boolean((document.getElementById('simEarlyRedemption') || {}).checked);
    const redemptionDate = ((document.getElementById('simRedemptionDate') || {}).value || '');
    const todayISO = C.localDateISO(new Date());
    const horizon = updateSimHorizonUi();
    const monthsToMaturity = horizon.monthsToMaturity;
    const monthsToRedemption = horizon.monthsToRedemption;
    if (!C.isValidDateISO(endDate) || endDate <= todayISO) {
      return { ok: false, error: 'Informe uma data de vencimento futura para a simulação.' };
    }
    if (monthsToMaturity < 1) return { ok: false, error: 'O vencimento precisa estar a pelo menos um mês de hoje.' };
    if (earlyRedemption) {
      if (!C.isValidDateISO(redemptionDate) || redemptionDate <= todayISO) {
        return { ok: false, error: 'Informe uma data futura para o resgate antecipado.' };
      }
      if (redemptionDate >= endDate) {
        return { ok: false, error: 'A data do resgate deve ser anterior ao vencimento.' };
      }
      if (monthsToRedemption < 1) return { ok: false, error: 'O resgate antecipado precisa estar a pelo menos um mês de hoje.' };
    }
    const months = earlyRedemption ? monthsToRedemption : monthsToMaturity;

    const rateFields = [
      ['selicAnnual', 'simSelicAnnual', 'a Selic'],
      ['fixedAnnual', 'simFixedAnnual', 'a taxa prefixada'],
      ['inflationAnnual', 'simInflationAnnual', 'o IPCA'],
      ['realAnnual', 'simRealAnnual', 'os juros reais'],
      ['cdiAnnual', 'simCdiAnnual', 'o CDI'],
      ['cdiPercent', 'simCdiPercent', 'o percentual do CDI'],
      ['variableAnnual', 'simVariableAnnual', 'a rentabilidade esperada']
    ];
    const rates = {};
    for (const [key, id, label] of rateFields) {
      const value = parseSimNumber((document.getElementById(id) || {}).value, null);
      if (value === null) return { ok: false, error: `Informe ${label} em formato numérico.` };
      rates[key] = value;
    }
    const feeAnnual = parseSimNumber((document.getElementById('simFeeAnnual') || {}).value, null);
    if (feeAnnual === null || feeAnnual < 0) return { ok: false, error: 'Informe uma custódia válida, maior ou igual a zero.' };
    const quantity = parseSimQuantity((document.getElementById('simQuantity') || {}).value);
    if (quantity === null) return { ok: false, error: 'Informe uma quantidade válida.' };
    const taxSelect = document.getElementById('simTaxKind');
    const taxKind = taxSelect && IS.getTaxKind(taxSelect.value) ? IS.getTaxKind(taxSelect.value).id : product.taxKind;
    const ticker = C.normalizeTicker((document.getElementById('simTicker') || {}).value).slice(0, 20);

    const params = {
      productId: product.id,
      initialCents,
      monthlyCents,
      months,
      targetCents,
      ...rates,
      feeAnnual,
      taxKind,
      ticker,
      quantity,
      earlyRedemption
    };
    ui.sim = {
      ...(ui.sim || defaultSimInputs()),
      ...params,
      endDate,
      earlyRedemption,
      redemptionDate: earlyRedemption ? redemptionDate : '',
      months,
      monthsToMaturity,
      monthsToRedemption
    };
    saveSimPrefs();
    return { ok: true, params, product, months, endDate, earlyRedemption, redemptionDate: earlyRedemption ? redemptionDate : '', monthsToMaturity, monthsToRedemption };
  }

  function renderSimTargetInfo(params, result) {
    const box = document.getElementById('simTargetInfo');
    if (!box) return;
    if (!params.targetCents) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const required = IS.requiredMonthlyCents(params);
    const reached = result.netFinalCents >= params.targetCents;
    const lines = [];
    lines.push(`<div><strong>Meta de ${C.escapeHtml(C.formatBRL(params.targetCents))}</strong></div>`);
    lines.push(`<div>Com o aporte atual, o valor final estimado é ${C.escapeHtml(C.formatBRL(result.netFinalCents))}.</div>`);
    if (reached) {
      lines.push('<div><strong>A meta é atingida com o aporte atual.</strong></div>');
    } else if (required === null) {
      lines.push('<div>Não foi possível calcular o aporte necessário com os dados atuais.</div>');
    } else if (required === 0) {
      lines.push('<div>O valor inicial já cobre a meta.</div>');
    } else {
      lines.push(`<div>Aporte necessário: <strong>${C.escapeHtml(C.formatBRL(required))} por mês</strong>.</div>`);
    }
    lines.push('<div class="page-sub">Mesmo prazo, taxa, custódia e tributação desta simulação.</div>');
    box.innerHTML = lines.join('');
    box.classList.remove('hidden');
  }

  function renderSimIncomeCard(result) {
    const box = document.getElementById('simIncomeCard');
    if (!box) return;
    if (!result.income) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const product = result.product;
    const paymentLabel = result.income.months === 240 ? '240 parcelas mensais' : `${result.income.months} parcelas mensais`;
    box.innerHTML = `
      <div><strong>Renda mensal estimada · ${C.escapeHtml(product.label)}</strong></div>
      <div>Em valores de hoje: <strong>${C.escapeHtml(C.formatBRL(result.income.realCents))}</strong></div>
      <div>No início dos recebimentos: <strong>${C.escapeHtml(C.formatBRL(result.income.firstCents))}</strong></div>
      <div>${C.escapeHtml(paymentLabel)}, corrigidas pela inflação projetada.</div>
      <div class="page-sub">Renda bruta, sem o IR da fase de recebimento. Estimativa por anuidade real.</div>
    `;
    box.classList.remove('hidden');
  }

  function renderSimComparison(params) {
    const wrap = document.getElementById('simComparisonWrap');
    if (!wrap) return [];
    if (!IS) {
      wrap.innerHTML = '<div class="empty-txt">Simulador indisponível.</div>';
      return [];
    }
    const rows = IS.compare(params);
    const hasTarget = params.targetCents > 0;
    const hideIncome = Boolean(params.earlyRedemption);
    const headers = [
      'Produto',
      'Valor final líquido',
      'Rendimento líquido',
      ...(!hideIncome ? ['Renda mensal hoje'] : []),
      ...(hasTarget ? ['Aporte para a meta'] : [])
    ];
    const body = rows.map((row) => {
      const r = row.result;
      const taxLabel = IS.getTaxKind(r.taxKind).label;
      const required = row.requiredMonthlyCents;
      const requiredLabel = !hasTarget
        ? ''
        : required === null
          ? '—'
          : required === 0
            ? 'Sem aporte'
            : `${C.formatBRL(required)}/mês`;
      const incomeLabel = r.income ? C.formatBRL(r.income.realCents) : '—';
      return `
        <tr class="${row.isSelected ? 'is-selected' : ''}">
          <td>
            <div class="sim-compare-prod">
              <strong>${C.escapeHtml(row.product.icon)} ${C.escapeHtml(row.product.label)}</strong>
              ${row.isSelected ? '<span class="sim-selected-badge">Selecionado</span>' : ''}
            </div>
            <div class="sim-compare-sub">${C.escapeHtml(row.product.group)} · ${C.escapeHtml(taxLabel)} · ${C.escapeHtml(simPct(r.netAnnualPct))} a.a.</div>
            ${row.isSelected ? '' : `<button type="button" class="btn-sm sim-use-btn" data-sim-pick="${C.escapeHtml(row.product.id)}">Usar</button>`}
          </td>
          <td>${C.escapeHtml(C.formatBRL(r.netFinalCents))}</td>
          <td>${C.escapeHtml(C.formatBRL(r.netProfitCents))}</td>
          ${!hideIncome ? `<td>${C.escapeHtml(incomeLabel)}</td>` : ''}
          ${hasTarget ? `<td>${C.escapeHtml(requiredLabel)}</td>` : ''}
        </tr>
      `;
    }).join('');
    wrap.innerHTML = `
      <table class="sim-compare-table">
        <thead><tr>${headers.map((h) => `<th>${C.escapeHtml(h)}</th>`).join('')}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    `;
    return rows;
  }

  function simGroupColor(group) {
    if (group === 'Tesouro Direto') return '#C58B2E';
    if (group === 'Renda Fixa') return '#3E7CB1';
    if (group === 'Renda Variável') return '#2E7D5B';
    return '#8C7B6A';
  }

  function renderSimBarChart(rows, metric) {
    const items = rows.map((row) => {
      const r = row.result;
      if (metric === 'netFinal') {
        return { row, value: Math.max(0, r.netFinalCents), label: C.formatBRL(r.netFinalCents), sort: r.netFinalCents };
      }
      if (metric === 'netAnnual') {
        return { row, value: Math.max(0, r.netAnnualPct), label: simPct(r.netAnnualPct), sort: r.netAnnualPct };
      }
      return {
        row,
        value: row.requiredMonthlyCents === null ? 0 : Math.max(0, row.requiredMonthlyCents),
        label: row.requiredMonthlyCents === null ? '—' : `${C.formatBRL(row.requiredMonthlyCents)}/mês`,
        sort: row.requiredMonthlyCents === null ? Number.POSITIVE_INFINITY : row.requiredMonthlyCents
      };
    }).filter((item) => metric !== 'required' || item.row.requiredMonthlyCents !== null);
    items.sort((a, b) => metric === 'required' ? a.sort - b.sort : b.sort - a.sort);
    const maxValue = Math.max(1, ...items.map((item) => item.value));
    if (!items.length) return '<div class="sim-chart-empty">Sem dados para este gráfico.</div>';
    return items.map((item) => {
      const width = Math.max(0, Math.min(100, (item.value / maxValue) * 100));
      const color = simGroupColor(item.row.product.group);
      return `
        <div class="sim-bar-row${item.row.isSelected ? ' selected' : ''}">
          <div class="sim-bar-label" title="${C.escapeHtml(item.row.product.label)}">${C.escapeHtml(item.row.product.icon)} ${C.escapeHtml(item.row.product.label)}</div>
          <div class="sim-bar-track"><div class="sim-bar-fill" style="width:${width.toFixed(1)}%;background:${color};"></div></div>
          <div class="sim-bar-value">${C.escapeHtml(item.label)}</div>
        </div>
      `;
    }).join('');
  }

  function renderSimCharts(rows, parsed) {
    const card = document.getElementById('simChartsCard');
    if (!card) return;
    const subtitle = document.getElementById('simChartsSubtitle');
    if (subtitle) {
      const horizon = parsed.earlyRedemption
        ? `Resgate antecipado em ${parsed.monthsToRedemption} meses · vencimento em ${parsed.monthsToMaturity} meses.`
        : `Vencimento em ${parsed.monthsToMaturity} meses.`;
      subtitle.textContent = `${horizon} Valor final líquido, taxa líquida e aporte para a meta.`;
    }
    const netFinal = document.getElementById('simChartNetFinal');
    if (netFinal) netFinal.innerHTML = renderSimBarChart(rows, 'netFinal');
    const netAnnual = document.getElementById('simChartNetAnnual');
    if (netAnnual) netAnnual.innerHTML = renderSimBarChart(rows, 'netAnnual');
    const requiredPanel = document.getElementById('simChartRequiredPanel');
    const required = document.getElementById('simChartRequired');
    const hasTarget = parsed.params.targetCents > 0;
    if (requiredPanel) requiredPanel.classList.toggle('hidden', !hasTarget);
    if (required) required.innerHTML = hasTarget ? renderSimBarChart(rows, 'required') : '';
  }

  function renderSimulationResults() {
    const shell = document.getElementById('simResultShell');
    if (!shell) return;
    const parsed = syncSimStateFromForm();
    if (!parsed.ok) {
      simShowError(parsed.error || 'Não foi possível interpretar os dados.');
      shell.classList.add('hidden');
      const targetInfo = document.getElementById('simTargetInfo');
      if (targetInfo) targetInfo.classList.add('hidden');
      const incomeCard = document.getElementById('simIncomeCard');
      if (incomeCard) incomeCard.classList.add('hidden');
      const comparison = document.getElementById('simComparisonWrap');
      if (comparison) comparison.innerHTML = '<div class="empty-txt">Corrija os dados acima para comparar os produtos.</div>';
      const charts = document.getElementById('simChartsCard');
      if (charts) charts.classList.add('hidden');
      return;
    }
    simHideError();
    const result = IS.simulate(parsed.params);
    shell.classList.remove('hidden');
    const hero = document.getElementById('simResultValue');
    if (hero) hero.textContent = C.formatBRL(result.netFinalCents);
    const sub = document.getElementById('simResultSub');
    if (sub) {
      const feeText = result.feeAnnualPct > 0
        ? `Custódia estimada: ${C.formatBRL(result.feeCostCents)}`
        : 'Sem custódia/administração';
      const horizonText = parsed.earlyRedemption
        ? `Resgate antecipado em ${parsed.monthsToRedemption} meses · vencimento em ${parsed.monthsToMaturity} meses`
        : `Vencimento em ${parsed.monthsToMaturity} meses`;
      sub.textContent = `${horizonText} · Taxa líquida de ${simPct(result.netAnnualPct)} ao ano · ${feeText}`;
    }
    const invested = document.getElementById('simInvestedTotal');
    if (invested) invested.textContent = C.formatBRL(result.totalInvestedCents);
    const profit = document.getElementById('simNetProfit');
    if (profit) profit.textContent = C.formatBRL(result.netProfitCents);
    const profitCard = document.getElementById('simProfitCard');
    if (profitCard) {
      profitCard.classList.toggle('red', result.netProfitCents < 0);
      profitCard.classList.toggle('green', result.netProfitCents >= 0);
    }
    const tax = document.getElementById('simTaxTotal');
    if (tax) tax.textContent = C.formatBRL(result.taxCents);
    const taxLabel = document.getElementById('simTaxLabel');
    if (taxLabel) {
      taxLabel.textContent = result.taxKind === 'regressive'
        ? 'Regressivo por aporte'
        : result.taxKind === 'exempt'
          ? 'Isento para este produto'
          : result.taxKind === 'profit15'
            ? '15% sobre o lucro'
            : result.taxKind === 'profit20'
              ? '20% sobre o lucro'
              : 'Tributação estimada';
    }
    const annual = document.getElementById('simNetAnnual');
    if (annual) annual.textContent = `${simPct(result.netAnnualPct)} a.a.`;
    renderSimTargetInfo(parsed.params, result);
    renderSimIncomeCard(result);
    const comparisonSubtitle = document.getElementById('simComparisonSubtitle');
    if (comparisonSubtitle) {
      const horizon = parsed.earlyRedemption
        ? `Resgate antecipado em ${parsed.monthsToRedemption} meses · vencimento em ${parsed.monthsToMaturity} meses.`
        : `Vencimento em ${parsed.monthsToMaturity} meses.`;
      comparisonSubtitle.textContent = `Mesmo valor inicial, aporte, prazo e meta. ${horizon} A linha do produto selecionado usa as taxas editadas.`;
    }
    const rows = renderSimComparison(parsed.params);
    renderSimCharts(rows, parsed);
    const charts = document.getElementById('simChartsCard');
    if (charts) charts.classList.remove('hidden');
  }

  function renderSimulator() {
    if (!IS) return;
    populateSimProducts();
    if (!ui.simFormReady) {
      syncSimFormFromState();
      ui.simFormReady = true;
    }
    updateSimProductUi();
    renderSimulationResults();
    renderSimSaved();
    loadSimulatorQuotes(false);
    renderSimQuotePanel();
  }

  function applySimProductDefaults(productId) {
    if (!IS) return;
    const product = IS.getProduct(productId);
    ui.sim = {
      ...(ui.sim || defaultSimInputs()),
      ...product.defaults,
      productId: product.id,
      feeAnnual: product.feeAnnualPct,
      taxKind: product.taxKind
    };
    ui.simFormReady = true;
    saveSimPrefs();
    syncSimFormFromState();
    renderSimulator();
  }

  function handleSimProductChange() {
    if (!IS) return;
    const select = document.getElementById('simProduct');
    applySimProductDefaults(IS.getProduct(select && select.value).id);
  }

  function resetSimulator() {
    ui.sim = defaultSimInputs();
    ui.simFormReady = false;
    saveSimPrefs();
    simHideError();
    renderSimulator();
  }

  function setSimSavedStatus(message, isErr) {
    const el = document.getElementById('simSavedStatus');
    if (!el) return;
    el.textContent = message || '';
    el.className = `status-msg ${isErr ? 'err' : 'ok'}${message ? '' : ' hidden'}`;
  }

  function savedSimulationToParams(sim, months) {
    return {
      productId: sim.productId,
      initialCents: sim.initialCents,
      monthlyCents: sim.monthlyCents,
      months,
      targetCents: sim.targetCents,
      selicAnnual: sim.selicAnnual,
      cdiAnnual: sim.cdiAnnual,
      cdiPercent: sim.cdiPercent,
      fixedAnnual: sim.fixedAnnual,
      realAnnual: sim.realAnnual,
      inflationAnnual: sim.inflationAnnual,
      variableAnnual: sim.variableAnnual,
      feeAnnual: sim.feeAnnual,
      taxKind: sim.taxKind,
      ticker: sim.ticker,
      quantity: sim.quantity,
      earlyRedemption: Boolean(sim.earlyRedemption)
    };
  }

  function summarizeSavedSimulation(sim) {
    const product = IS.getProduct(sim.productId);
    const todayISO = C.localDateISO(new Date());
    const monthsToMaturity = IS.monthsBetweenDates(todayISO, sim.endDate);
    const monthsToRedemption = sim.earlyRedemption
      ? IS.monthsBetweenDates(todayISO, sim.redemptionDate || '')
      : monthsToMaturity;
    const months = sim.earlyRedemption ? monthsToRedemption : monthsToMaturity;
    const result = months >= 1 ? IS.simulate(savedSimulationToParams(sim, months)) : null;
    return { product, monthsToMaturity, monthsToRedemption, result };
  }

  function renderSimSaved() {
    const list = document.getElementById('simSavedList');
    if (!list) return;
    const empty = document.getElementById('simSavedEmpty');
    const exportJson = document.getElementById('btnSimExportJson');
    const exportCsv = document.getElementById('btnSimExportCsv');
    const saved = Array.isArray(state.investmentSimulations) ? state.investmentSimulations.slice() : [];
    saved.sort((a, b) => (Number(b.updatedAt) || Number(b.createdAt) || 0) - (Number(a.updatedAt) || Number(a.createdAt) || 0));
    if (exportJson) exportJson.disabled = saved.length === 0;
    if (exportCsv) exportCsv.disabled = saved.length === 0;
    if (empty) empty.classList.toggle('hidden', saved.length > 0);
    if (!saved.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = saved.map((sim) => {
      const summary = summarizeSavedSimulation(sim);
      const product = summary.product;
      const result = summary.result;
      const early = Boolean(sim.earlyRedemption);
      const maturityText = summary.monthsToMaturity > 0
        ? `${summary.monthsToMaturity} ${summary.monthsToMaturity === 1 ? 'mês' : 'meses'} até o vencimento`
        : 'Vencimento já passou';
      const redemptionText = early
        ? (summary.monthsToRedemption > 0
          ? `Resgate em ${C.formatDateBR(sim.redemptionDate)} · ${summary.monthsToRedemption} ${summary.monthsToRedemption === 1 ? 'mês' : 'meses'} até o resgate`
          : 'Data de resgate já passou')
        : '';
      const targetText = sim.targetCents > 0 ? ` · Meta ${C.formatBRL(sim.targetCents)}` : '';
      return `
        <div class="sim-saved-row">
          <div class="sim-saved-main">
            <div class="sim-saved-name">
              ${C.escapeHtml(sim.name)}
              ${early ? '<span class="sim-saved-badge">Resgate antecipado</span>' : ''}
            </div>
            <div class="sim-saved-meta">${C.escapeHtml(product.icon)} ${C.escapeHtml(product.label)} · Vencimento em ${C.escapeHtml(C.formatDateBR(sim.endDate))} · ${C.escapeHtml(maturityText)}</div>
            ${early ? `<div class="sim-saved-meta">${C.escapeHtml(redemptionText)}</div>` : ''}
            <div class="sim-saved-meta">Valor final líquido: <strong>${result ? C.escapeHtml(C.formatBRL(result.netFinalCents)) : '—'}</strong>${C.escapeHtml(targetText)}</div>
          </div>
          <div class="sim-saved-row-actions">
            <button type="button" class="btn-sm" data-sim-open="${C.escapeHtml(sim.id)}">Abrir</button>
            <button type="button" class="btn-sm danger" data-sim-delete="${C.escapeHtml(sim.id)}">Excluir</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function openSimSaveModal() {
    const parsed = syncSimStateFromForm();
    if (!parsed.ok) {
      renderSimulationResults();
      const form = document.getElementById('simFormCard');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const result = IS.simulate(parsed.params);
    const summary = document.getElementById('simSaveSummary');
    if (summary) {
      const horizon = parsed.earlyRedemption
        ? `Resgate antecipado em ${parsed.monthsToRedemption} meses · vencimento em ${parsed.monthsToMaturity} meses`
        : `Vencimento em ${parsed.monthsToMaturity} meses`;
      summary.innerHTML = `
        <div><strong>${C.escapeHtml(parsed.product.icon)} ${C.escapeHtml(parsed.product.label)}</strong></div>
        <div>${C.escapeHtml(horizon)}</div>
        <div>Valor final líquido estimado: <strong>${C.escapeHtml(C.formatBRL(result.netFinalCents))}</strong></div>
      `;
    }
    const nameInput = document.getElementById('simSaveName');
    if (nameInput) {
      const monthsLabel = parsed.earlyRedemption
        ? `resgate em ${parsed.monthsToRedemption} meses`
        : `${parsed.monthsToMaturity} meses`;
      nameInput.value = `${parsed.product.label} · ${monthsLabel}`.slice(0, 80);
    }
    const error = document.getElementById('simSaveError');
    if (error) {
      error.textContent = '';
      error.className = 'status-msg err hidden';
    }
    const modal = document.getElementById('simSaveModal');
    if (modal) modal.classList.remove('hidden');
    if (nameInput) {
      setTimeout(() => {
        nameInput.focus();
        nameInput.select();
      }, 40);
    }
  }

  function closeSimSaveModal() {
    const modal = document.getElementById('simSaveModal');
    if (modal) modal.classList.add('hidden');
  }

  function handleSimSaveSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('simSaveName');
    const error = document.getElementById('simSaveError');
    const name = nameInput ? nameInput.value.trim().slice(0, 80) : '';
    if (!name) {
      if (error) {
        error.textContent = 'Informe um nome para a simulação.';
        error.className = 'status-msg err';
      }
      if (nameInput) nameInput.focus();
      return;
    }
    const parsed = syncSimStateFromForm();
    if (!parsed.ok) {
      if (error) {
        error.textContent = parsed.error || 'Não foi possível salvar a simulação.';
        error.className = 'status-msg err';
      }
      return;
    }
    const now = Date.now();
    const id = 'sim_' + now.toString(36) + Math.random().toString(36).slice(2, 6);
    const p = parsed.params;
    const record = {
      id,
      name,
      productId: p.productId,
      initialCents: p.initialCents,
      monthlyCents: p.monthlyCents,
      targetCents: p.targetCents,
      endDate: parsed.endDate,
      earlyRedemption: parsed.earlyRedemption,
      redemptionDate: parsed.earlyRedemption ? parsed.redemptionDate : '',
      selicAnnual: p.selicAnnual,
      cdiAnnual: p.cdiAnnual,
      cdiPercent: p.cdiPercent,
      fixedAnnual: p.fixedAnnual,
      realAnnual: p.realAnnual,
      inflationAnnual: p.inflationAnnual,
      variableAnnual: p.variableAnnual,
      feeAnnual: p.feeAnnual,
      taxKind: p.taxKind,
      ticker: p.ticker,
      quantity: p.quantity,
      createdAt: now,
      updatedAt: now
    };
    state.investmentSimulations = [record, ...(Array.isArray(state.investmentSimulations) ? state.investmentSimulations : [])].slice(0, 100);
    saveState();
    renderSimSaved();
    setSimSavedStatus('Simulação salva.', false);
    closeSimSaveModal();
    showUndoToast('Simulação salva.', () => {
      state.investmentSimulations = (Array.isArray(state.investmentSimulations) ? state.investmentSimulations : []).filter((s) => s.id !== id);
      saveState();
      renderSimSaved();
      setSimSavedStatus('Simulação removida.', false);
    });
  }

  function openSimSaved(id) {
    const sim = (Array.isArray(state.investmentSimulations) ? state.investmentSimulations : []).find((s) => s.id === id);
    if (!sim) return;
    ui.sim = {
      ...defaultSimInputs(),
      productId: sim.productId,
      initialCents: sim.initialCents,
      monthlyCents: sim.monthlyCents,
      targetCents: sim.targetCents,
      endDate: sim.endDate,
      earlyRedemption: Boolean(sim.earlyRedemption),
      redemptionDate: sim.redemptionDate || '',
      selicAnnual: sim.selicAnnual,
      cdiAnnual: sim.cdiAnnual,
      cdiPercent: sim.cdiPercent,
      fixedAnnual: sim.fixedAnnual,
      realAnnual: sim.realAnnual,
      inflationAnnual: sim.inflationAnnual,
      variableAnnual: sim.variableAnnual,
      feeAnnual: sim.feeAnnual,
      taxKind: sim.taxKind,
      ticker: sim.ticker,
      quantity: sim.quantity
    };
    ui.simFormReady = true;
    saveSimPrefs();
    syncSimFormFromState();
    renderSimulator();
    setSimSavedStatus('Simulação carregada.', false);
    const form = document.getElementById('simFormCard');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function deleteSimSaved(id) {
    const saved = Array.isArray(state.investmentSimulations) ? state.investmentSimulations : [];
    const index = saved.findIndex((s) => s.id === id);
    if (index < 0) return;
    const [removed] = saved.splice(index, 1);
    state.investmentSimulations = saved;
    saveState();
    renderSimSaved();
    setSimSavedStatus('Simulação excluída.', false);
    showUndoToast('Simulação excluída.', () => {
      state.investmentSimulations = [removed, ...(Array.isArray(state.investmentSimulations) ? state.investmentSimulations : [])].slice(0, 100);
      saveState();
      renderSimSaved();
      setSimSavedStatus('Simulação restaurada.', false);
    });
  }

  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      try { link.remove(); } catch (_) {}
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 60000);
  }

  function simCsvEscape(value) {
    const text = String(value == null ? '' : value);
    return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function simCsvMoney(cents) {
    return ((Number(cents) || 0) / 100).toFixed(2).replace('.', ',');
  }

  function simCsvPercent(value) {
    return (Number(value) || 0).toFixed(2).replace('.', ',');
  }

  function simExportFileDate() {
    return C.localDateISO(new Date());
  }

  function buildSimExportRows() {
    const saved = Array.isArray(state.investmentSimulations) ? state.investmentSimulations.slice() : [];
    saved.sort((a, b) => (Number(b.updatedAt) || Number(b.createdAt) || 0) - (Number(a.updatedAt) || Number(a.createdAt) || 0));
    return saved.map((sim) => ({ sim, summary: summarizeSavedSimulation(sim) }));
  }

  function exportSimJson() {
    const rows = buildSimExportRows();
    if (!rows.length) {
      setSimSavedStatus('Nenhuma simulação salva para exportar.', true);
      return;
    }
    const payload = {
      app: 'Finanças',
      tipo: 'simulacoes-investimentos',
      versao: 1,
      exportadoEm: new Date().toISOString(),
      simulacoes: rows.map(({ sim, summary }) => {
        const result = summary.result;
        return {
          id: sim.id,
          nome: sim.name,
          produto: summary.product.label,
          produtoId: summary.product.id,
          valorInicial: sim.initialCents / 100,
          aporteMensal: sim.monthlyCents / 100,
          metaValorFinal: sim.targetCents / 100,
          vencimento: sim.endDate,
          mesesAteVencimento: summary.monthsToMaturity,
          resgateAntecipado: Boolean(sim.earlyRedemption),
          dataResgate: sim.earlyRedemption ? sim.redemptionDate : null,
          mesesAteResgate: summary.monthsToRedemption,
          taxas: {
            selicAnual: sim.selicAnnual,
            cdiAnual: sim.cdiAnnual,
            percentualCdi: sim.cdiPercent,
            prefixadaAnual: sim.fixedAnnual,
            ipcaAnual: sim.inflationAnnual,
            jurosReaisAnual: sim.realAnnual,
            rendaVariavelAnual: sim.variableAnnual
          },
          custodiaAnual: sim.feeAnnual,
          tributacao: sim.taxKind,
          ticker: sim.ticker || null,
          quantidade: sim.quantity,
          resultado: result ? {
            valorFinalLiquido: result.netFinalCents / 100,
            rendimentoLiquido: result.netProfitCents / 100,
            irEstimado: result.taxCents / 100,
            taxaAnualLiquida: result.netAnnualPct,
            rendaMensalValoresDeHoje: result.income ? result.income.realCents / 100 : null
          } : null,
          criadaEm: sim.createdAt,
          atualizadaEm: sim.updatedAt
        };
      })
    };
    downloadTextFile(`financas-simulacoes-${simExportFileDate()}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    setSimSavedStatus('JSON exportado.', false);
  }

  function exportSimCsv() {
    const rows = buildSimExportRows();
    if (!rows.length) {
      setSimSavedStatus('Nenhuma simulação salva para exportar.', true);
      return;
    }
    const header = [
      'Nome', 'Produto', 'Vencimento', 'Meses até o vencimento', 'Resgate antecipado',
      'Data do resgate', 'Meses até o resgate', 'Valor inicial', 'Aporte mensal',
      'Meta de valor final', 'Taxa líquida ao ano', 'Valor final líquido',
      'Rendimento líquido', 'IR estimado', 'Renda mensal em valores de hoje', 'Ticker', 'Quantidade'
    ];
    const lines = rows.map(({ sim, summary }) => {
      const result = summary.result;
      return [
        sim.name,
        summary.product.label,
        sim.endDate,
        summary.monthsToMaturity,
        sim.earlyRedemption ? 'Sim' : 'Não',
        sim.earlyRedemption ? sim.redemptionDate : '',
        summary.monthsToRedemption,
        simCsvMoney(sim.initialCents),
        simCsvMoney(sim.monthlyCents),
        simCsvMoney(sim.targetCents),
        result ? simCsvPercent(result.netAnnualPct) : '',
        result ? simCsvMoney(result.netFinalCents) : '',
        result ? simCsvMoney(result.netProfitCents) : '',
        result ? simCsvMoney(result.taxCents) : '',
        result && result.income ? simCsvMoney(result.income.realCents) : '',
        sim.ticker || '',
        sim.quantity
      ].map(simCsvEscape).join(';');
    });
    const csv = '\uFEFF' + [header.map(simCsvEscape).join(';'), ...lines].join('\r\n');
    downloadTextFile(`financas-simulacoes-${simExportFileDate()}.csv`, csv, 'text/csv;charset=utf-8');
    setSimSavedStatus('CSV exportado.', false);
  }

  function normalizeSimQuote(ticker, quote, fallbackUpdatedAt, fallbackSource) {
    const tk = C.normalizeTicker(ticker);
    const rawCents = Number(quote && quote.priceCents);
    const rawPrice = Number(quote && quote.price);
    let priceCents = 0;
    if (rawCents > 0) priceCents = Math.round(rawCents);
    else if (rawPrice > 0) priceCents = Math.round(rawPrice * 100);
    if (!tk || !(priceCents > 0)) return null;
    return {
      ticker: tk,
      priceCents,
      changePct: Number.isFinite(Number(quote.changePct)) ? Number(quote.changePct) : null,
      updatedAt: String(quote.updatedAt || fallbackUpdatedAt || ''),
      source: String(quote.source || fallbackSource || '')
    };
  }

  function normalizeSimQuoteFromCents(ticker, quote) {
    const tk = C.normalizeTicker(ticker);
    const priceCents = Number(quote && quote.priceCents);
    if (!tk || !(priceCents > 0)) return null;
    return {
      ticker: tk,
      priceCents: Math.round(priceCents),
      changePct: quote.changePct === null || quote.changePct === undefined || !Number.isFinite(Number(quote.changePct)) ? null : Number(quote.changePct),
      updatedAt: String(quote.updatedAt || ''),
      source: String(quote.source || '')
    };
  }

  function mergeSimQuoteStore(quotes, options) {
    const opts = options || {};
    if (!ui.simQuotes || !ui.simQuotes.quotes) ui.simQuotes = { quotes: {}, updatedAt: '', source: '' };
    const store = ui.simQuotes;
    Object.entries(quotes || {}).forEach(([ticker, quote]) => {
      const q = normalizeSimQuoteFromCents(ticker, quote);
      if (!q) return;
      const existing = store.quotes[q.ticker];
      if (!opts.force && existing && existing.updatedAt && q.updatedAt && q.updatedAt < existing.updatedAt) return;
      store.quotes[q.ticker] = q;
    });
    if (opts.updatedAt) store.updatedAt = opts.updatedAt;
    if (opts.source) store.source = opts.source;
    saveSimQuotesCache(store);
  }

  function mergeSimQuoteStoreFromResponse(quotes, options) {
    const opts = options || {};
    const normalized = {};
    Object.entries(quotes || {}).forEach(([ticker, quote]) => {
      const q = normalizeSimQuote(ticker, quote, opts.updatedAt || '', opts.source || '');
      if (q) normalized[q.ticker] = q;
    });
    mergeSimQuoteStore(normalized, opts);
  }

  function getSimQuoteMap() {
    const map = {};
    const store = ui.simQuotes || { quotes: {} };
    Object.entries(store.quotes || {}).forEach(([ticker, quote]) => {
      const q = normalizeSimQuoteFromCents(ticker, quote);
      if (q) map[q.ticker] = q;
    });
    (state.investments || []).forEach((inv) => {
      if (!inv || !(Number(inv.quotePriceCents) > 0)) return;
      const ticker = C.inferTickerFromInvestment(inv);
      if (!ticker) return;
      const candidate = {
        ticker,
        priceCents: Math.round(Number(inv.quotePriceCents)),
        changePct: Number.isFinite(Number(inv.quoteChangePct)) ? Number(inv.quoteChangePct) : null,
        updatedAt: String(inv.quoteUpdatedAt || ''),
        source: String(inv.quoteSource || '')
      };
      const existing = map[ticker];
      if (!existing) {
        map[ticker] = candidate;
      } else if (candidate.updatedAt && (!existing.updatedAt || candidate.updatedAt >= existing.updatedAt)) {
        map[ticker] = candidate;
      }
    });
    return map;
  }

  async function fetchQuotesForTickers(tickers) {
    const list = Array.from(new Set((tickers || []).map((tk) => C.normalizeTicker(tk)).filter(Boolean)));
    const result = { quotes: {}, sourcesUsed: [] };
    if (!list.length) return result;
    const sources = new Set();
    const cfg = loadCloudConfig();
    if (cloudConfigValid(cfg)) {
      try {
        const res = await fetch(cfg.url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'fetchQuotes', token: cfg.token, tickers: list }),
          redirect: 'follow'
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.quotes && typeof data.quotes === 'object') {
            Object.entries(data.quotes).forEach(([ticker, quote]) => {
              const normalized = normalizeSimQuote(ticker, quote, '', 'Google Finance');
              if (normalized) {
                result.quotes[normalized.ticker] = { ...quote, source: quote.source || 'Google Finance' };
                sources.add('Google Finance');
              }
            });
          }
        }
      } catch (_) {
        // Fallback para a lista pública de cotações.
      }
    }
    const missing = list.filter((ticker) => !result.quotes[ticker]);
    if (missing.length) {
      try {
        const res = await fetch(`./data/quotes.json?_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          const map = (json && json.quotes && typeof json.quotes === 'object') ? json.quotes : {};
          for (const ticker of missing) {
            const quote = map[ticker];
            if (quote && Number(quote.price) > 0) {
              result.quotes[ticker] = {
                ...quote,
                updatedAt: quote.updatedAt || json.updatedAt || new Date().toISOString(),
                source: quote.source || 'GitHub / Mercado'
              };
              sources.add(quote.source || 'GitHub Actions');
            }
          }
        }
      } catch (_) {
        // Sem lista local/online.
      }
    }
    result.sourcesUsed = Array.from(sources);
    return result;
  }

  async function loadSimulatorQuotes(force) {
    if (ui.simQuotesLoading) return;
    if (!force && ui.simQuotesFetched) return;
    ui.simQuotesLoading = true;
    const btn = document.getElementById('btnSimRefreshQuotes');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '↻ Atualizando…';
    }
    try {
      const res = await fetch(`./data/quotes.json?_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('quotes');
      const json = await res.json();
      const quotes = {};
      Object.entries((json && json.quotes) || {}).forEach(([ticker, quote]) => {
        const normalized = normalizeSimQuote(ticker, quote, json.updatedAt || '', 'GitHub Actions');
        if (normalized) quotes[normalized.ticker] = normalized;
      });
      mergeSimQuoteStore(quotes, { updatedAt: json.updatedAt || '', source: 'GitHub Actions' });
      ui.simQuotesFetched = true;
      ui.simQuotesError = '';
    } catch (_) {
      ui.simQuotesFetched = true;
      ui.simQuotesError = 'Não foi possível carregar a lista pública de cotações.';
    } finally {
      ui.simQuotesLoading = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = '↻ Atualizar cotações';
      }
      if (ui.tab === 'metas' && ui.goalsSubTab === 'simulador') renderSimQuotePanel();
    }
  }

  function renderSimQuotePanel() {
    const productSelect = document.getElementById('simProduct');
    if (!IS || !productSelect) return;
    const product = IS.getProduct(productSelect.value);
    const variableFields = document.getElementById('simVariableFields');
    if (variableFields) variableFields.classList.toggle('hidden', !product.supportsTicker);
    const map = getSimQuoteMap();
    const tickers = Object.keys(map).sort();
    const datalist = document.getElementById('simTickerList');
    if (datalist) {
      datalist.innerHTML = tickers.map((ticker) => `<option value="${C.escapeHtml(ticker)}"></option>`).join('');
    }
    const tickerInput = document.getElementById('simTicker');
    const quantityInput = document.getElementById('simQuantity');
    const ticker = tickerInput ? C.normalizeTicker(tickerInput.value) : '';
    const quantity = quantityInput ? (parseSimQuantity(quantityInput.value) || 0) : 0;
    const quote = ticker ? map[ticker] : null;
    const priceEl = document.getElementById('simQuotePrice');
    const metaEl = document.getElementById('simQuoteMeta');
    const useBtn = document.getElementById('btnSimUseQuote');
    const fetchBtn = document.getElementById('btnSimFetchQuote');
    if (priceEl) priceEl.textContent = quote ? C.formatBRL(quote.priceCents) : '—';
    if (metaEl) {
      if (quote) {
        const parts = [];
        if (quote.changePct !== null) {
          const sign = quote.changePct > 0 ? '+' : quote.changePct < 0 ? '−' : '';
          parts.push(`Variação ${sign}${Math.abs(quote.changePct).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`);
        }
        if (quote.updatedAt) {
          const date = new Date(quote.updatedAt);
          if (!Number.isNaN(date.getTime())) parts.push(`Atualizada em ${date.toLocaleDateString('pt-BR')}`);
        }
        if (quote.source) parts.push(quote.source);
        if (quantity > 0) parts.push(`Posição: ${quantity.toLocaleString('pt-BR')} × ${C.formatBRL(quote.priceCents)} = ${C.formatBRL(Math.round(quantity * quote.priceCents))}`);
        metaEl.textContent = parts.join(' · ');
      } else if (ticker) {
        metaEl.textContent = `Sem cotação para ${ticker}. Use Buscar cotação ou informe o valor inicial manualmente.${ui.simQuotesError ? ' ' + ui.simQuotesError : ''}`;
      } else {
        metaEl.textContent = `Escolha um ticker ou busque uma cotação. A quantidade multiplica a cotação para preencher o valor inicial.${ui.simQuotesError ? ' ' + ui.simQuotesError : ''}`;
      }
    }
    if (useBtn) useBtn.disabled = !quote || !(quantity > 0);
    if (fetchBtn) {
      fetchBtn.disabled = ui.simQuoteFetching || !ticker;
      fetchBtn.textContent = ui.simQuoteFetching ? 'Buscando…' : 'Buscar cotação';
    }
  }

  async function handleSimFetchQuote() {
    if (!IS || ui.simQuoteFetching) return;
    const tickerInput = document.getElementById('simTicker');
    const ticker = tickerInput ? C.normalizeTicker(tickerInput.value) : '';
    if (!ticker) {
      ui.simQuotesError = 'Informe um ticker para buscar a cotação.';
      renderSimQuotePanel();
      return;
    }
    ui.simQuoteFetching = true;
    ui.simQuotesError = '';
    renderSimQuotePanel();
    try {
      const response = await fetchQuotesForTickers([ticker]);
      const quote = response.quotes[ticker];
      if (!quote) {
        ui.simQuotesError = `Cotação não encontrada para ${ticker}.`;
      } else {
        mergeSimQuoteStoreFromResponse({ [ticker]: quote }, {
          updatedAt: quote.updatedAt || '',
          source: response.sourcesUsed.join(' + ') || 'Google Finance',
          force: true
        });
        ui.sim.ticker = ticker;
        ui.sim.quantity = parseSimQuantity((document.getElementById('simQuantity') || {}).value) || 0;
        saveSimPrefs();
        ui.simQuotesError = '';
      }
    } catch (_) {
      ui.simQuotesError = `Não foi possível buscar a cotação de ${ticker}.`;
    } finally {
      ui.simQuoteFetching = false;
      renderSimQuotePanel();
      scheduleSimResults(80);
    }
  }

  function useSimQuoteValue() {
    if (!IS) return;
    const tickerInput = document.getElementById('simTicker');
    const quantityInput = document.getElementById('simQuantity');
    const ticker = tickerInput ? C.normalizeTicker(tickerInput.value) : '';
    const quantity = quantityInput ? parseSimQuantity(quantityInput.value) : 0;
    const quote = ticker ? getSimQuoteMap()[ticker] : null;
    if (!quote) {
      simShowError('Busque uma cotação para o ticker antes de usar o valor.');
      return;
    }
    if (!quantity || quantity <= 0) {
      simShowError('Informe a quantidade para calcular o valor da posição.');
      return;
    }
    const initialEl = document.getElementById('simInitial');
    if (initialEl) initialEl.value = simMoneyInputValue(Math.round(quantity * quote.priceCents));
    simHideError();
    renderSimQuotePanel();
    scheduleSimResults(40);
  }

  function formatSignedBRL(cents) {
    const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
    if (safe === 0) return C.formatBRL(0);
    return (safe > 0 ? '+' : '−') + C.formatBRL(Math.abs(safe));
  }

  function formatSignedPct(pct, decimals) {
    if (pct === null || pct === undefined || !Number.isFinite(Number(pct))) return '';
    const d = Number.isInteger(decimals) ? decimals : 1;
    const n = Number(pct);
    const abs = Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    if (Math.abs(n) < 0.005) return `${abs}%`;
    return `${n > 0 ? '+' : '−'}${abs}%`;
  }

  function renderReturnBadge(pct, suffix) {
    if (pct === null || pct === undefined || !Number.isFinite(Number(pct))) return '';
    const n = Number(pct);
    const cls = n > 0.005 ? 'pos' : (n < -0.005 ? 'neg' : 'zero');
    const txt = formatSignedPct(n, 1) + (suffix ? ` ${suffix}` : '');
    return `<span class="inv-pct-badge ${cls}">${C.escapeHtml(txt)}</span>`;
  }

  function formatQtyBR(qty) {
    const n = Number(qty);
    if (!Number.isFinite(n) || n <= 0) return '';
    const isInt = Math.abs(n - Math.round(n)) < 1e-8;
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: isInt ? 0 : 6 });
  }

  function parseDecimalQty(raw) {
    const s = String(raw || '').trim().replace(/\s+/g, '');
    if (!s) return 0;
    let normalized = s;
    if (s.includes(',') && s.includes('.')) {
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else if (s.includes(',')) {
      normalized = s.replace(',', '.');
    }
    const n = Number(normalized);
    if (!Number.isFinite(n) || n <= 0 || n > 1000000000) return null;
    return Math.round(n * 100000000) / 100000000;
  }

  const QUOTES_WORKFLOW_URL = 'https://github.com/matheusdochapeu-hub/Financas/actions/workflows/quotes.yml';

  function setQuotesUpdateBar(message, showWorkflowLink) {
    const bar = document.getElementById('quotesUpdateBar');
    if (!bar) return;
    if (!message) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `<span>${C.escapeHtml(message)}</span>`
      + (showWorkflowLink !== false
        ? `<a href="${QUOTES_WORKFLOW_URL}" target="_blank" rel="noopener noreferrer">Gatilho no GitHub ↗</a>`
        : '');
  }

  async function refreshInvestmentQuotes(onlyInvestmentId) {
    if (ui.quotesRefreshing) return;
    const allInvs = state.investments || [];
    const targets = allInvs.filter((inv) => {
      if (!inv) return false;
      if (onlyInvestmentId && inv.id !== onlyInvestmentId) return false;
      return Boolean(C.inferTickerFromInvestment(inv));
    });

    if (!targets.length) {
      setQuotesUpdateBar(
        'Cadastre o ticker (ex.: PETR4, MXRF11, IVVB11) e a quantidade em Editar nos seus ativos de renda variável para atualizar as cotações.',
        true
      );
      return;
    }

    const tickers = Array.from(new Set(targets.map((inv) => C.inferTickerFromInvestment(inv)).filter(Boolean)));
    ui.quotesRefreshing = true;
    const topBtn = document.getElementById('btnRefreshQuotes');
    if (topBtn) {
      topBtn.disabled = true;
      topBtn.textContent = '↻ Atualizando…';
    }
    setQuotesUpdateBar(`Buscando cotações (${tickers.join(', ')}) no Google Finance / GitHub…`, true);

    const mergedQuotes = {};
    const sourcesUsed = new Set();

    // 1) Tenta Google Finance ao vivo via Apps Script (fórmula nativa =GOOGLEFINANCE)
    const cfg = loadCloudConfig();
    if (cloudConfigValid(cfg)) {
      try {
        const res = await fetch(cfg.url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'fetchQuotes',
            token: cfg.token,
            tickers
          }),
          redirect: 'follow'
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.quotes && typeof data.quotes === 'object') {
            for (const [tk, q] of Object.entries(data.quotes)) {
              const norm = C.normalizeTicker(tk);
              if (norm && q && Number(q.price) > 0) {
                mergedQuotes[norm] = { ...q, source: q.source || 'Google Finance' };
                sourcesUsed.add('Google Finance');
              }
            }
          }
        }
      } catch (_) {
        // Fallback para data/quotes.json do repositório GitHub
      }
    }

    // 2) Complementa com data/quotes.json publicado pelo GitHub Actions do repositório
    const missingAfterLive = tickers.filter((tk) => !mergedQuotes[tk]);
    if (missingAfterLive.length > 0) {
      try {
        const res = await fetch(`./data/quotes.json?_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          const map = (json && json.quotes && typeof json.quotes === 'object') ? json.quotes : {};
          for (const tk of missingAfterLive) {
            const q = map[tk];
            if (q && Number(q.price) > 0) {
              mergedQuotes[tk] = {
                ...q,
                updatedAt: q.updatedAt || json.updatedAt || new Date().toISOString(),
                source: q.source || 'GitHub / Mercado'
              };
              sourcesUsed.add(q.source || 'GitHub Actions');
            }
          }
        }
      } catch (_) {
        // Sem arquivo local/online
      }
    }

    const todayISO = C.localDateISO(new Date());
    let updatedCount = 0;
    let recalculatedCount = 0;
    let missingQtyCount = 0;
    const notFound = [];

    for (let i = 0; i < state.investments.length; i++) {
      const inv = state.investments[i];
      if (!inv) continue;
      if (onlyInvestmentId && inv.id !== onlyInvestmentId) continue;
      const tk = C.inferTickerFromInvestment(inv);
      if (!tk) continue;
      const quote = mergedQuotes[tk];
      if (!quote) {
        notFound.push(tk);
        continue;
      }
      const applied = C.applyQuoteToInvestment(inv, quote, todayISO);
      if (applied.updated) {
        state.investments[i] = applied.investment;
        updatedCount += 1;
        if (applied.recalculatedValue) recalculatedCount += 1;
        else missingQtyCount += 1;
      }
    }

    ui.quotesRefreshing = false;
    if (topBtn) {
      topBtn.disabled = false;
      topBtn.textContent = '↻ Atualizar cotações';
    }

    if (updatedCount > 0) {
      saveState();
      renderInvestments();
      const timeLabel = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const srcLabel = Array.from(sourcesUsed).join(' + ') || 'Google Finance';
      const parts = [`${updatedCount} cotação${updatedCount === 1 ? '' : 'ões'} atualizada${updatedCount === 1 ? '' : 's'} (${srcLabel}, ${timeLabel})`];
      if (recalculatedCount > 0) parts.push(`${recalculatedCount} valor${recalculatedCount === 1 ? '' : 'es'} recalculado${recalculatedCount === 1 ? '' : 's'}`);
      if (missingQtyCount > 0) parts.push(`${missingQtyCount} sem quantidade (informe em Editar para recalcular)`);
      if (notFound.length) parts.push(`não encontrado: ${Array.from(new Set(notFound)).join(', ')}`);
      setQuotesUpdateBar(parts.join(' · '), true);
    } else {
      const missingStr = Array.from(new Set(notFound)).join(', ');
      setQuotesUpdateBar(
        `Nenhuma cotação encontrada para ${missingStr || tickers.join(', ')}. Dispare o gatilho no GitHub Actions ou reimplante o Apps Script para buscar ao vivo no Google Finance.`,
        true
      );
    }
  }

  function renderInvestments() {
    const summaryShell = document.getElementById('investmentsSummaryShell');
    const chartsBox = document.getElementById('investmentsChartsBox');
    const list = document.getElementById('investmentsList');
    const allInvestments = (state.investments || []).slice();
    const filterCard = document.getElementById('investmentsFiltersCard');
    if (filterCard) filterCard.classList.toggle('hidden', !allInvestments.length);

    // Popula chips dinâmicos de Bancos / Instituições e Tipos presentes
    const instList = C.getInvestmentInstitutions ? C.getInvestmentInstitutions(allInvestments) : [];
    if (ui.invInstitutionFilter !== 'all' && !instList.some((x) => x.key === ui.invInstitutionFilter)) {
      ui.invInstitutionFilter = 'all';
    }
    const instRow = document.getElementById('invInstitutionsFilterRow');
    if (instRow) {
      if (instList.length) {
        instRow.classList.remove('hidden');
        instRow.innerHTML = '<span class="mi-filter-lbl">Banco</span><div class="mi-filter-chips">'
          + `<button type="button" class="mi-chip${ui.invInstitutionFilter === 'all' ? ' active' : ''}" data-inv-filter-inst="all">Todos</button>`
          + instList.map((inst) =>
            `<button type="button" class="mi-chip${ui.invInstitutionFilter === inst.key ? ' active' : ''}" data-inv-filter-inst="${C.escapeHtml(inst.key)}">${C.escapeHtml(inst.label)} (${inst.count})</button>`
          ).join('') + '</div>';
      } else {
        instRow.classList.add('hidden');
        instRow.innerHTML = '';
      }
    }

    const presentTypesMap = new Map();
    for (const inv of allInvestments) {
      const tid = inv.type || 'outros';
      presentTypesMap.set(tid, (presentTypesMap.get(tid) || 0) + 1);
    }
    const presentTypes = Array.from(presentTypesMap.entries())
      .map(([id, count]) => ({ ...C.getInvestmentType(id), count }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
    if (ui.invTypeFilter !== 'all' && !presentTypesMap.has(ui.invTypeFilter)) {
      ui.invTypeFilter = 'all';
    }
    const typesRow = document.getElementById('invTypesFilterRow');
    if (typesRow) {
      if (presentTypes.length) {
        typesRow.classList.remove('hidden');
        typesRow.innerHTML = '<span class="mi-filter-lbl">Tipo</span><div class="mi-filter-chips">'
          + `<button type="button" class="mi-chip${ui.invTypeFilter === 'all' ? ' active' : ''}" data-inv-filter-type="all">Todos</button>`
          + presentTypes.map((tp) =>
            `<button type="button" class="mi-chip${ui.invTypeFilter === tp.id ? ' active' : ''}" data-inv-filter-type="${C.escapeHtml(tp.id)}">${C.escapeHtml(tp.emoji)} ${C.escapeHtml(tp.label)} (${tp.count})</button>`
          ).join('') + '</div>';
      } else {
        typesRow.classList.add('hidden');
        typesRow.innerHTML = '';
      }
    }

    document.querySelectorAll('[data-inv-filter-owner]').forEach((b) => {
      b.classList.toggle('active', b.dataset.invFilterOwner === ui.invOwnerFilter);
    });
    document.querySelectorAll('[data-inv-filter-meta]').forEach((b) => {
      b.classList.toggle('active', b.dataset.invFilterMeta === ui.invMetaFilter);
    });
    const searchEl = document.getElementById('investmentsSearchInput');
    if (searchEl && document.activeElement !== searchEl) searchEl.value = ui.invSearch || '';

    const drawer = document.getElementById('investmentsFiltersDrawer');
    if (drawer) drawer.classList.toggle('hidden', !ui.invFiltersOpen);
    const extraCount = (ui.invInstitutionFilter !== 'all' ? 1 : 0)
      + (ui.invTypeFilter !== 'all' ? 1 : 0)
      + (ui.invMetaFilter !== 'all' ? 1 : 0);
    const toggleBtn = document.getElementById('btnToggleInvFilters');
    if (toggleBtn) {
      toggleBtn.textContent = `Filtros${extraCount ? ` (${extraCount})` : ''} ${ui.invFiltersOpen ? '▴' : '▾'}`;
      toggleBtn.classList.toggle('has-active', extraCount > 0);
      toggleBtn.setAttribute('aria-expanded', String(Boolean(ui.invFiltersOpen)));
    }

    const activeTagsEl = document.getElementById('invActiveTags');
    if (activeTagsEl) {
      const tags = [];
      if (!ui.invFiltersOpen) {
        if (ui.invInstitutionFilter !== 'all') {
          const found = instList.find((x) => x.key === ui.invInstitutionFilter);
          tags.push(`<button type="button" class="mi-active-tag" data-inv-filter-inst="all">Banco: ${C.escapeHtml(found ? found.label : ui.invInstitutionFilter)} ×</button>`);
        }
        if (ui.invTypeFilter !== 'all') {
          const tp = C.getInvestmentType(ui.invTypeFilter);
          tags.push(`<button type="button" class="mi-active-tag" data-inv-filter-type="all">Tipo: ${C.escapeHtml(tp.label)} ×</button>`);
        }
        if (ui.invMetaFilter !== 'all') {
          tags.push(`<button type="button" class="mi-active-tag" data-inv-filter-meta="all">${ui.invMetaFilter === 'with_target' ? 'Com meta' : 'Sem meta'} ×</button>`);
        }
      }
      if (tags.length) {
        activeTagsEl.innerHTML = tags.join('') + '<button type="button" class="btn-sm" data-clear-inv-filters="1">Limpar</button>';
        activeTagsEl.classList.remove('hidden');
      } else {
        activeTagsEl.innerHTML = '';
        activeTagsEl.classList.add('hidden');
      }
    }

    const activeFilters = hasActiveInvestmentFilters();
    const clearBtn = document.getElementById('btnClearInvestmentsFilters');
    if (clearBtn) clearBtn.classList.toggle('hidden', !activeFilters);

    const investments = C.filterInvestments(allInvestments, {
      owner: ui.invOwnerFilter,
      institution: ui.invInstitutionFilter,
      type: ui.invTypeFilter,
      metaMode: ui.invMetaFilter,
      search: ui.invSearch
    }).slice().sort((a, b) => (b.amountCents || 0) - (a.amountCents || 0) || (b.createdAt || 0) - (a.createdAt || 0));

    const infoEl = document.getElementById('investmentsFilterInfo');
    if (infoEl) {
      infoEl.textContent = activeFilters && allInvestments.length
        ? `Mostrando ${investments.length} de ${allInvestments.length} investimento${allInvestments.length === 1 ? '' : 's'} (totais e gráficos refletem o filtro).`
        : `${allInvestments.length} investimento${allInvestments.length === 1 ? '' : 's'} em ${instList.length} instituiç${instList.length === 1 ? 'ão' : 'ões'}.`;
    }

    if (!allInvestments.length) {
      if (summaryShell) summaryShell.classList.add('hidden');
      if (chartsBox) chartsBox.classList.add('hidden');
      list.innerHTML = '<div class="card"><div class="empty-txt">Nenhum investimento cadastrado ainda. Toque em "Novo investimento" para começar.</div></div>';
      return;
    }

    if (!investments.length) {
      if (summaryShell) summaryShell.classList.add('hidden');
      if (chartsBox) chartsBox.classList.add('hidden');
      list.innerHTML = '<div class="card"><div class="empty-txt">Nenhum investimento encontrado com os filtros atuais. <button type="button" class="btn-sm" data-clear-inv-filters="1" style="margin-left:6px;">Limpar filtros</button></div></div>';
      return;
    }

    // Gráficos de Evolução Patrimonial e Distribuição dos Investimentos
    if (chartsBox) {
      const dist = C.calcInvestmentDistribution(investments);
      const matchingGoals = C.filterGoals(state.goals || [], { owner: ui.invOwnerFilter });
      const hasGoals = matchingGoals.length > 0;
      const scopeMode = (!hasGoals || ui.patrimonyChartScope === 'invest') ? 'invest' : 'all';
      const evo = C.calcPatrimonyEvolution(investments, matchingGoals);

      const chartMode = ['institution', 'type', 'owner'].includes(ui.invChartMode) ? ui.invChartMode : 'institution';
      let donutItems = [];
      let donutDataAttr = '';
      let donutActiveKey = '';
      if (chartMode === 'institution') {
        donutItems = dist.byInstitution.map((x) => ({ key: x.key, label: x.label, valueCents: x.amountCents, pct: x.pct, color: x.color, subBadgeHtml: renderReturnBadge(x.returnPct) }));
        donutDataAttr = 'data-inv-filter-inst';
        donutActiveKey = ui.invInstitutionFilter !== 'all' ? ui.invInstitutionFilter : '';
      } else if (chartMode === 'type') {
        donutItems = dist.byType.map((x) => ({ key: x.id, label: `${x.emoji} ${x.label}`, valueCents: x.amountCents, pct: x.pct, color: x.color, subBadgeHtml: renderReturnBadge(x.returnPct) }));
        donutDataAttr = 'data-inv-filter-type';
        donutActiveKey = ui.invTypeFilter !== 'all' ? ui.invTypeFilter : '';
      } else {
        donutItems = dist.byOwner.map((x) => ({ key: x.id, label: x.label, valueCents: x.amountCents, pct: x.pct, color: x.color, subBadgeHtml: renderReturnBadge(x.returnPct) }));
        donutDataAttr = 'data-inv-filter-owner';
        donutActiveKey = ui.invOwnerFilter !== 'todos' ? ui.invOwnerFilter : '';
      }

      const topBars = investments.slice(0, 6).map((inv, idx) => {
        const cur = inv.amountCents || 0;
        const share = dist.totalCurrentCents > 0 ? (cur / dist.totalCurrentCents) * 100 : 0;
        const retPct = C.calcReturnPct(inv.investedCents, cur);
        const barColor = ['#B5542E', '#2B7FB8', '#2E6F40', '#6A3FA0', '#C28A2E', '#1B8A9E'][idx % 6];
        const targetSub = inv.targetCents > 0
          ? ` · meta ${Math.min(100, (cur / inv.targetCents) * 100).toFixed(0)}%`
          : '';
        return `
          <div>
            <div class="mi-bar-item-head">
              <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${C.escapeHtml(inv.name)}${inv.institution ? ` <span style="color:var(--muted);font-weight:500;">· ${C.escapeHtml(inv.institution)}</span>` : ''}</span>
              <span style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;"><strong>${C.escapeHtml(C.formatBRL(cur))}</strong> ${renderReturnBadge(retPct)} <span style="color:var(--muted);font-size:11px;">(${share.toFixed(0)}%${targetSub})</span></span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${share.toFixed(1)}%;background:${barColor};"></div></div>
          </div>
        `;
      }).join('');

      const evoProfitCents = (evo.currentInvestCents || 0) - (evo.currentInvestedCents || 0);
      const evoReturnPct = C.calcReturnPct(evo.currentInvestedCents, evo.currentInvestCents);

      chartsBox.classList.remove('hidden');
      chartsBox.innerHTML = `
        <div class="card mi-chart-card full">
          <div class="mi-chart-head">
            <div>
              <h3 class="card-title serif" style="margin:0;font-size:16px;">Evolução patrimonial</h3>
              <div class="page-sub" style="margin:2px 0 0;">${hasGoals ? 'Histórico mensal de investimentos e metas' : 'Histórico mensal da carteira · metas cadastradas também entram aqui'}</div>
            </div>
            ${hasGoals ? `
              <div class="mi-chart-tabs" role="group" aria-label="Escopo da evolução patrimonial">
                <button type="button" class="mi-chip${scopeMode === 'all' ? ' active' : ''}" data-patrimony-scope="all">Total (Invest. + Metas)</button>
                <button type="button" class="mi-chip${scopeMode === 'invest' ? ' active' : ''}" data-patrimony-scope="invest">Só investimentos</button>
              </div>
            ` : ''}
          </div>
          ${buildPatrimonyLineSvg(evo, scopeMode, 'patGradInv')}
          <div class="mi-evol-meta">
            <span>Patrimônio atual: <strong>${C.escapeHtml(C.formatBRL(scopeMode === 'invest' ? evo.currentInvestCents : evo.currentTotalCents))}</strong></span>
            <span>Investido: <strong>${C.escapeHtml(C.formatBRL(evo.currentInvestedCents))}</strong></span>
            <span>Rendimento: <strong>${C.escapeHtml(formatSignedBRL(evoProfitCents))}</strong> ${renderReturnBadge(evoReturnPct)}</span>
            ${hasGoals ? `<span>Metas: <strong>${C.escapeHtml(C.formatBRL(evo.currentGoalsCents))}</strong></span>` : ''}
            <span style="color:var(--muted);">Linha tracejada = total aplicado</span>
          </div>
        </div>
        <div class="card mi-chart-card">
          <div class="mi-chart-head">
            <h3 class="card-title serif" style="margin:0;font-size:16px;">Alocação</h3>
            <div class="mi-chart-tabs" role="group" aria-label="Agrupar gráfico de alocação">
              <button type="button" class="mi-chip${chartMode === 'institution' ? ' active' : ''}" data-inv-chart-mode="institution">Banco</button>
              <button type="button" class="mi-chip${chartMode === 'type' ? ' active' : ''}" data-inv-chart-mode="type">Tipo</button>
              <button type="button" class="mi-chip${chartMode === 'owner' ? ' active' : ''}" data-inv-chart-mode="owner">Titular</button>
            </div>
          </div>
          ${buildInteractiveDonutSvg(donutItems, dist.totalCurrentCents, {
            centerLabel: 'Carteira',
            ariaLabel: 'Alocação dos investimentos',
            dataAttr: donutDataAttr,
            activeKey: donutActiveKey
          })}
          <div class="page-sub" style="margin:8px 0 0;font-size:11.5px;">Toque em uma fatia ou item da legenda para filtrar.</div>
        </div>
        <div class="card mi-chart-card">
          <div class="mi-chart-head"><h3 class="card-title serif" style="margin:0;font-size:16px;">Participação por ativo</h3></div>
          <div class="mi-bar-list">${topBars}</div>
        </div>
      `;
    }

    const totalCurrent = investments.reduce((sum, inv) => sum + (inv.amountCents || 0), 0);
    const totalInvested = investments.reduce((sum, inv) => sum + (inv.investedCents || 0), 0);
    const totalProfit = totalCurrent - totalInvested;
    const institutions = new Set(investments.map((inv) => String(inv.institution || '').trim().toLowerCase()).filter(Boolean)).size;
    const targetItems = investments.filter((inv) => inv.targetCents > 0);
    const totalTarget = targetItems.reduce((sum, inv) => sum + inv.targetCents, 0);
    const targetCurrent = targetItems.reduce((sum, inv) => sum + (inv.amountCents || 0), 0);
    const targetPct = totalTarget > 0 ? Math.min(100, (targetCurrent / totalTarget) * 100) : 0;

    if (summaryShell) summaryShell.classList.remove('hidden');
    document.getElementById('investmentsTotalValue').textContent = C.formatBRL(totalCurrent);
    document.getElementById('investmentsSummarySub').textContent =
      `${investments.length} investimento${investments.length === 1 ? '' : 's'} · ${institutions} instituiç${institutions === 1 ? 'ão' : 'ões'}`;
    document.getElementById('investmentsInvestedTotal').textContent = C.formatBRL(totalInvested);
    document.getElementById('investmentsProfit').textContent = formatSignedBRL(totalProfit);
    const totalProfitPct = C.calcReturnPct(totalInvested, totalCurrent);
    const profitPctEl = document.getElementById('investmentsProfitPct');
    if (profitPctEl) {
      profitPctEl.textContent = totalProfitPct !== null
        ? `${formatSignedPct(totalProfitPct, 2)} sobre o investido`
        : '';
    }
    const profitCard = document.getElementById('investmentsProfitCard');
    if (profitCard) profitCard.className = `kpi-card ${totalProfit < 0 ? 'red' : 'green'}`;
    document.getElementById('investmentsTargetTotal').textContent = C.formatBRL(totalTarget);
    document.getElementById('investmentsTargetCount').textContent = targetItems.length
      ? `${targetItems.length} investimento${targetItems.length === 1 ? '' : 's'} com meta`
      : 'Nenhuma meta específica';
    document.getElementById('investmentsProgressPct').textContent = totalTarget > 0 ? `${targetPct.toFixed(0)}%` : '—';
    document.getElementById('investmentsProgressText').textContent = totalTarget > 0
      ? `${C.formatBRL(targetCurrent)} de ${C.formatBRL(totalTarget)}`
      : 'Nenhuma meta específica';

    list.innerHTML = investments.map((inv) => {
      const typeInfo = C.getInvestmentType(inv.type);
      const ownerLabel = (C.OWNERS.find((o) => o.id === (inv.owner || 'casal')) || C.OWNERS[0]).label;
      const invested = inv.investedCents || 0;
      const current = inv.amountCents || 0;
      const target = inv.targetCents || 0;
      const profit = current - invested;
      const returnPct = C.calcReturnPct(invested, current);
      const profitClass = profit > 0 ? 'pos' : (profit < 0 ? 'neg' : 'zero');
      const targetPct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
      const ticker = C.inferTickerFromInvestment(inv);
      const isVar = C.isVariableIncomeType(inv.type) || Boolean(ticker) || Number(inv.quotePriceCents) > 0;
      const metaParts = [`<span class="investment-type">${C.escapeHtml(typeInfo.emoji)} ${C.escapeHtml(typeInfo.label)}</span>`];
      if (inv.institution) metaParts.push(`Instituição: ${C.escapeHtml(inv.institution)}`);
      metaParts.push(C.escapeHtml(ownerLabel));

      let quoteStripHtml = '';
      if (isVar) {
        const quoteParts = [];
        if (ticker) quoteParts.push(`<span class="inv-ticker-pill">${C.escapeHtml(ticker)}</span>`);
        if (Number(inv.quantity) > 0) quoteParts.push(`<span>${C.escapeHtml(formatQtyBR(inv.quantity))} ${inv.type === 'fii' ? 'cotas' : (inv.type === 'cripto' ? 'un.' : 'ações/cotas')}</span>`);
        if (Number(inv.quotePriceCents) > 0) {
          quoteParts.push(`<span>Cotação: <strong>${C.escapeHtml(C.formatBRL(inv.quotePriceCents))}</strong></span>`);
          if (inv.quoteChangePct !== null && inv.quoteChangePct !== undefined && Number.isFinite(Number(inv.quoteChangePct))) {
            quoteParts.push(renderReturnBadge(inv.quoteChangePct, 'hoje'));
          }
        }
        if (inv.quoteUpdatedAt) {
          const dt = new Date(inv.quoteUpdatedAt);
          const timeStr = Number.isNaN(dt.getTime()) ? '' : dt.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
          const src = inv.quoteSource ? `${inv.quoteSource}${timeStr ? ` · ${timeStr}` : ''}` : timeStr;
          if (src) quoteParts.push(`<span>${C.escapeHtml(src)}</span>`);
        } else if (!ticker || !(Number(inv.quantity) > 0)) {
          quoteParts.push('<span>Informe ticker e quantidade em Editar para atualizar cotação</span>');
        }
        quoteStripHtml = `
          <div class="inv-quote-strip">
            <div class="inv-quote-meta">${quoteParts.join(' ')}</div>
            ${ticker ? `<button type="button" class="btn-sm" data-refresh-inv-quote="${C.escapeHtml(inv.id)}">↻ Cotação</button>` : ''}
          </div>
        `;
      }
      const goalHtml = target > 0 ? `
        <div class="investment-goal">
          <div class="investment-goal-head">
            <span>Meta específica</span>
            <strong>${targetPct.toFixed(0)}%</strong>
          </div>
          <div class="page-sub" style="margin:0 0 6px;">${C.escapeHtml(C.formatBRL(current))} de ${C.escapeHtml(C.formatBRL(target))}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${targetPct.toFixed(1)}%;background:var(--accent)"></div></div>
          ${targetPct >= 100 ? '<div class="page-sub" style="margin:6px 0 0;">Meta atingida.</div>' : ''}
        </div>
      ` : `
        <div class="investment-goal">
          <div class="page-sub" style="margin:0;">Sem meta específica para este investimento.</div>
        </div>
      `;
      const contribEntries = [...(inv.contributions || [])]
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || 0) - (a.createdAt || 0)));
      const contribHtml = contribEntries.length ? `
        <div class="goal-hist">
          <div class="page-sub" style="margin:0 0 6px;font-weight:600;">Aportes e resgates</div>
          ${contribEntries.slice(0, 6).map((c) => `
            <div class="hist-row">
              <div>
                <strong>${c.type === 'withdraw' ? '− Resgatou' : '+ Aportou'} ${C.escapeHtml(C.formatBRL(c.amountCents))}</strong>
                <span class="page-sub" style="margin-left:6px;">${C.escapeHtml(C.formatDateBR(c.date))}${c.note ? ` · ${C.escapeHtml(c.note)}` : ''}</span>
              </div>
              <div class="tx-actions">
                <button type="button" class="btn-sm danger" data-del-inv-contrib="${C.escapeHtml(inv.id)}:${C.escapeHtml(c.id)}">Excluir</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : '';
      const confirmHtml = ui.confirmDeleteInvestmentId === inv.id ? `
        <div class="confirm-box">
          <div>Excluir o investimento "${C.escapeHtml(inv.name)}"?</div>
          <div class="confirm-actions">
            <button type="button" class="btn-sm danger" data-confirm-del-investment="${C.escapeHtml(inv.id)}">Confirmar exclusão</button>
            <button type="button" class="btn-sm" data-cancel-del-investment="1">Cancelar</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="goal-card investment-card">
          <div class="card-head" style="margin-bottom:6px;">
            <div>
              <h2 class="card-title serif">${C.escapeHtml(inv.name)}</h2>
              <div class="page-sub" style="margin-top:2px;">${metaParts.join(' · ')}</div>
            </div>
            <div class="tx-actions">
              <button type="button" class="btn-sm" data-edit-investment="${C.escapeHtml(inv.id)}">Editar</button>
              <button type="button" class="btn-sm danger" data-ask-del-investment="${C.escapeHtml(inv.id)}">Excluir</button>
            </div>
          </div>

          <div class="investment-values">
            <div>
              <span class="investment-value-label">Investido</span>
              <strong class="serif">${C.escapeHtml(C.formatBRL(invested))}</strong>
            </div>
            <div>
              <span class="investment-value-label">Valor atual</span>
              <strong class="serif">${C.escapeHtml(C.formatBRL(current))}</strong>
            </div>
            <div>
              <span class="investment-value-label">Rendimento</span>
              <strong class="serif investment-profit ${profitClass}" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${C.escapeHtml(formatSignedBRL(profit))} ${renderReturnBadge(returnPct)}</strong>
            </div>
          </div>

          ${quoteStripHtml}
          ${goalHtml}
          <div class="goal-actions" style="margin-top:10px;">
            <button type="button" class="btn" data-inv-move="${C.escapeHtml(inv.id)}:deposit">+ Aportar</button>
            <button type="button" class="btn-ghost" data-inv-move="${C.escapeHtml(inv.id)}:withdraw">Resgatar</button>
          </div>
          ${confirmHtml}
          ${contribHtml}
        </div>
      `;
    }).join('');
  }

  function formatWeekdayShort(iso) {
    if (!C.isValidDateISO(iso)) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const names = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
    return names[new Date(y, m - 1, d).getDay()] || '';
  }

  function formatBillScheduleMeta(b) {
    if (!b) return '';
    if (b.dueRule === 'business_day') {
      return `${b.dueDay}º dia útil · ${formatWeekdayShort(b.dueDateISO)} ${C.formatDateBR(b.dueDateISO)}`;
    }
    if (b.anticipatedFromWeekend) {
      const origW = b.originalWeekday === 0 ? 'dom.' : 'sáb.';
      return `Dia ${b.effectiveDay} (${C.formatDateBR(b.dueDateISO)} · antecipado de ${origW} dia ${b.originalDay})`;
    }
    return `Dia ${b.effectiveDay}`;
  }

  function renderBillsAndCalendar() {
    document.getElementById('billsPeriodLabel').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    const bills = C.getMonthBillsStatus(state, ui.year, ui.month, ui.ownerFilter);

    // Resumo de status (separa despesas de receitas recorrentes como Salário)
    let paidTotal = 0;
    let pendingTotal = 0;
    let overdueTotal = 0;
    let incomeExpected = 0;
    let incomeReceived = 0;
    for (const b of bills) {
      if (b.type === 'income') {
        incomeExpected += b.effectiveAmountCents;
        if (b.status === 'paid') incomeReceived += b.effectiveAmountCents;
      } else if (b.status === 'paid') paidTotal += b.effectiveAmountCents;
      else if (b.status === 'overdue') overdueTotal += b.effectiveAmountCents;
      else pendingTotal += b.effectiveAmountCents;
    }
    const incomeSummary = incomeExpected > 0
      ? ` · Receitas: ${C.formatBRL(incomeExpected)} (recebido: ${C.formatBRL(incomeReceived)})`
      : '';
    document.getElementById('billsSummaryStrip').textContent =
      `Pago: ${C.formatBRL(paidTotal)} · A pagar: ${C.formatBRL(pendingTotal)} · Atrasado: ${C.formatBRL(overdueTotal)}${incomeSummary}`;

    // Calendário mensal (inclui também contas do próximo mês antecipadas para o final deste mês)
    const firstDayWeekday = new Date(ui.year, ui.month, 1).getDay();
    const daysInMonth = new Date(ui.year, ui.month + 1, 0).getDate();
    const todayISO = C.localDateISO(new Date());
    const monthKey = C.getMonthKey(ui.year, ui.month);

    const nextIdx = ymIndex(ui.year, ui.month) + 1;
    const nextY = Math.floor(nextIdx / 12);
    const nextM = ((nextIdx % 12) + 12) % 12;
    const nextMonthBills = C.getMonthBillsStatus(state, nextY, nextM, ui.ownerFilter)
      .filter((b) => b.effectiveMonthKey === monthKey);

    const byDay = new Map();
    for (const b of bills) {
      if (b.effectiveMonthKey !== monthKey) continue;
      if (!byDay.has(b.effectiveDay)) byDay.set(b.effectiveDay, []);
      byDay.get(b.effectiveDay).push(b);
    }
    for (const b of nextMonthBills) {
      if (!byDay.has(b.effectiveDay)) byDay.set(b.effectiveDay, []);
      byDay.get(b.effectiveDay).push(b);
    }

    const holidaysByDate = B ? B.getHolidaysByDate(ui.year) : {};
    const monthHolidays = B ? B.getHolidaysForMonth(ui.year, ui.month) : [];

    const cells = [];
    for (let i = 0; i < firstDayWeekday; i++) {
      cells.push('<div class="cal-cell empty"></div>');
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${monthKey}-${String(day).padStart(2, '0')}`;
      const isToday = iso === todayISO;
      const weekday = new Date(ui.year, ui.month, day).getDay();
      const dayHolidays = holidaysByDate[iso] || [];
      const holiday = dayHolidays[0];
      const dayBills = byDay.get(day) || [];
      const pills = dayBills.map((b) => {
        const cls = b.type === 'income' ? `cal-pill income ${b.status}` : `cal-pill ${b.status}`;
        const label = b.type === 'income' ? `+ ${b.name}` : b.name;
        return `<button type="button" class="${cls}" data-toggle-bill="${C.escapeHtml(b.id)}" title="${C.escapeHtml(b.name)} · ${C.escapeHtml(C.formatBRL(b.effectiveAmountCents))} · ${C.escapeHtml(b.statusLabel)} · ${C.escapeHtml(formatBillScheduleMeta(b))}">${C.escapeHtml(label)}</button>`;
      }).join('');
      const classes = ['cal-cell'];
      if (isToday) classes.push('today');
      if (weekday === 0 || weekday === 6) classes.push('weekend');
      if (holiday) classes.push('holiday');
      cells.push(`<div class="${classes.join(' ')}">
        <div class="cal-top"><span class="cal-day">${day}</span>${isToday ? '<span class="cal-today-badge">Hoje</span>' : ''}</div>
        ${holiday ? `<div class="cal-holiday" title="${C.escapeHtml(dayHolidays.map((h) => `${h.name} · ${h.scope}`).join(' / '))}">${C.escapeHtml(holiday.name)}</div>` : ''}
        ${pills}
      </div>`);
    }
    document.getElementById('billsCalendar').innerHTML = cells.join('');
    const legend = document.getElementById('calendarLegend');
    if (legend) {
      legend.innerHTML = `
        <span><i style="background:var(--green-bg)"></i>Pago / Recebido</span>
        <span><i style="background:var(--orange-bg)"></i>A pagar</span>
        <span><i style="background:var(--red-bg)"></i>Atrasado</span>
        <span><i style="background:#E6F4EA;border:1px solid rgba(30,107,56,0.3)"></i>Receita</span>
        <span><i style="background:var(--orange-bg);border:1px solid var(--line)"></i>Feriado</span>
        <span><i style="border:2px solid var(--accent);background:transparent"></i>Hoje</span>`;
    }
    const holidaysList = document.getElementById('holidaysList');
    const holidaysCard = document.getElementById('holidaysCard');
    if (holidaysCard) holidaysCard.classList.toggle('hidden', false);
    if (holidaysList) {
      holidaysList.innerHTML = monthHolidays.length
        ? monthHolidays.map((h) => {
            const day = Number(h.date.slice(8, 10));
            const dateLabel = `${String(day).padStart(2, '0')}/${String(ui.month + 1).padStart(2, '0')}`;
            return `<div class="holiday-row">
              <span class="holiday-date">${dateLabel}</span>
              <span style="flex:1;min-width:0;"><strong>${C.escapeHtml(h.name)}</strong><br><span class="holiday-scope">${C.escapeHtml(h.scope)}</span></span>
            </div>`;
          }).join('')
        : '<div class="empty-txt">Nenhum feriado neste mês.</div>';
    }

    // Lista detalhada de contas fixas do mês
    const listBox = document.getElementById('billsList');
    if (!bills.length) {
      listBox.innerHTML = '<div class="empty-txt">Nenhuma conta fixa cadastrada. Toque em "Nova conta" para adicionar.</div>';
    } else {
      listBox.innerHTML = '<div class="tx-list">' + bills.map((b) => {
        const isInc = b.type === 'income';
        const cat = C.getCategoryInfo(isInc ? 'income' : 'expense', b.category, state);
        const ownerLabel = (C.OWNERS.find((o) => o.id === (b.owner || 'casal')) || C.OWNERS[0]).label;
        const linkedTx = b.payment && b.payment.txId
          ? (state.transactions || []).find((t) => t.id === b.payment.txId)
          : null;
        const autoLinked = linkedTx && isBillGeneratedTransaction(linkedTx);
        const badgeCls = b.status === 'paid' ? 'ok' : (isInc ? 'warn' : (b.status === 'overdue' ? 'over' : 'warn'));
        const toggleLabel = b.status === 'paid'
          ? (linkedTx && !autoLinked ? 'Desvincular' : 'Desmarcar')
          : (isInc ? 'Marcar recebido' : 'Marcar paga');
        const paidInfo = b.payment && b.payment.date
          ? `<span class="owner-tag bill-tag">${C.escapeHtml((isInc ? 'Recebido em ' : 'Pago em ') + C.formatDateBR(b.payment.date))}</span>`
          : '';
        const confirmHtml = ui.confirmDeleteBillId === b.id ? `
          <div class="confirm-box" style="width:100%;margin-top:8px;">
            <div>Remover "${C.escapeHtml(b.name)}" dos próximos meses? Os lançamentos já feitos continuam no extrato.</div>
            <div class="confirm-actions">
              <button type="button" class="btn-sm danger" data-confirm-del-bill="${C.escapeHtml(b.id)}">Confirmar</button>
              <button type="button" class="btn-sm" data-cancel-del-bill="1">Cancelar</button>
            </div>
          </div>
        ` : '';

        const recMeta = b.recurring === false
          ? ' · somente este mês'
          : (b.endMonth ? ` · até ${b.endMonth.split('-').reverse().join('/')}` : '');
        const schedMeta = formatBillScheduleMeta(b);
        return `
          <div class="tx-row" style="flex-wrap:wrap;">
            <div class="tx-main">
              <div class="tx-desc">${isInc ? '+ ' : ''}${C.escapeHtml(b.name)} <span class="status-badge ${badgeCls}">${C.escapeHtml(b.statusLabel)}</span></div>
              <div class="tx-meta">
                <span class="cat-tag"><span class="dot" style="background:${cat.color}"></span>${C.escapeHtml(cat.label)}</span>
                <span class="owner-tag">${C.escapeHtml(ownerLabel)}</span>
                ${paidInfo}
                <span>${C.escapeHtml(schedMeta)}${b.variableAmount ? ' · valor variável' : ''}${C.escapeHtml(recMeta)}</span>
              </div>
            </div>
            <div class="tx-right">
              <div class="tx-amt${isInc ? ' income' : ''}">${isInc ? '+ ' : ''}${C.escapeHtml(C.formatBRL(b.effectiveAmountCents))}</div>
              <div class="tx-actions">
                <button type="button" class="btn-sm" data-toggle-bill="${C.escapeHtml(b.id)}">${toggleLabel}</button>
                <button type="button" class="btn-sm" data-edit-bill="${C.escapeHtml(b.id)}">Editar</button>
                <button type="button" class="btn-sm danger" data-ask-del-bill="${C.escapeHtml(b.id)}">Excluir</button>
              </div>
            </div>
            ${confirmHtml}
          </div>
        `;
      }).join('') + '</div>';
    }
    renderUpcomingBillsHome(bills);
  }

  function renderUpcomingBillsHome(precomputedBills) {
    const upcomingBox = document.getElementById('upcomingBillsBox');
    if (!upcomingBox) return;
    const bills = Array.isArray(precomputedBills)
      ? precomputedBills
      : C.getMonthBillsStatus(state, ui.year, ui.month, ui.ownerFilter);
    const prioritized = [
      ...bills.filter((b) => b.type !== 'income' && b.status === 'overdue'),
      ...bills.filter((b) => b.status === 'pending' || (b.type === 'income' && b.status !== 'paid')),
      ...bills.filter((b) => b.status === 'paid')
    ].slice(0, 5);

    if (!prioritized.length) {
      upcomingBox.innerHTML = '<div class="empty-txt">Nenhuma conta fixa cadastrada para este mês.</div>';
    } else {
      upcomingBox.innerHTML = '<div class="tx-list">' + prioritized.map((b) => {
        const isInc = b.type === 'income';
        const badgeCls = b.status === 'paid' ? 'ok' : (isInc ? 'warn' : (b.status === 'overdue' ? 'over' : 'warn'));
        return `
          <div class="tx-row">
            <button type="button" class="tx-main-btn" data-edit-bill="${C.escapeHtml(b.id)}">
              <div class="tx-desc">${isInc ? '+ ' : ''}${C.escapeHtml(b.name)}</div>
              <div class="tx-meta">
                <span>${C.escapeHtml(formatBillScheduleMeta(b))}</span>
                <span class="status-badge ${badgeCls}">${C.escapeHtml(b.statusLabel)}</span>
              </div>
            </button>
            <div class="tx-right">
              <div class="tx-amt${isInc ? ' income' : ''}">${isInc ? '+ ' : ''}${C.escapeHtml(C.formatBRL(b.effectiveAmountCents))}</div>
              <div class="tx-actions">
                <button type="button" class="btn-sm" data-toggle-bill="${C.escapeHtml(b.id)}">${b.status === 'paid' ? 'Desmarcar' : (isInc ? 'Receber' : 'Pagar')}</button>
                <button type="button" class="btn-sm" data-edit-bill="${C.escapeHtml(b.id)}">Editar</button>
              </div>
            </div>
          </div>
        `;
      }).join('') + '</div>';
    }
  }

  function renderBenefitsAndPurchases() {
    if (!B) return;
    const activeCycle = ui.benefitsCycle || B.getCurrentBenefitCycleKey(state);
    const ben = B.getMonthlyBenefitDetails(state, activeCycle);
    const history = B.getBenefitsHistory(state);

    // Resumo compacto na tela Início (não soma na pecúnia)
    const homeBenBox = document.getElementById('homeBenefitsBox');
    if (homeBenBox) {
      const curBen = B.getMonthlyBenefitDetails(state, B.getCurrentBenefitCycleKey(state));
      homeBenBox.innerHTML = `
        <div class="kpi-grid" style="grid-template-columns:1fr 1fr;">
          <div class="kpi-card green">
            <div class="kpi-lbl">VA disponível</div>
            <div class="kpi-val serif">${C.escapeHtml(B.formatCurrencyBRL(curBen.vaBalance))}</div>
            <div class="kpi-sub">${C.escapeHtml(curBen.cycleLabel)}</div>
          </div>
          <div class="kpi-card orange">
            <div class="kpi-lbl">VR disponível</div>
            <div class="kpi-val serif">${C.escapeHtml(B.formatCurrencyBRL(curBen.vrBalance))}</div>
            <div class="kpi-sub">${curBen.vrDays} dias úteis</div>
          </div>
        </div>
      `;
    }

    // Tela VA & VR
    document.getElementById('benefitsSubtitle').textContent = `${ben.cycleLabel} · ${ben.cycleRange} · Crédito no 4º dia útil · ${ben.creditDateFormatted}`;
    document.getElementById('benefitsCyclePills').innerHTML = history.slice(0, 4).map((c) => {
      const active = c.cycleKey === ben.cycleKey ? ' active' : '';
      return `<button type="button" class="pill-btn${active}" data-ben-cycle="${C.escapeHtml(c.cycleKey)}" style="border:1px solid var(--line);">${C.escapeHtml(c.cycleLabel)}</button>`;
    }).join('');

    document.getElementById('benefitsCycleNotice').textContent = ben.isCurrentCycle
      ? `Ciclo ativo · Total disponível no ciclo: ${B.formatCurrencyBRL(ben.totalBenefit)}`
      : (ben.isPastCycle ? 'Ciclo encerrado · Sobra transferida para o ciclo seguinte.' : `Ciclo futuro · Crédito previsto em ${ben.creditDateFormatted}.`);

    document.getElementById('vaTagInfo').textContent = ben.vaRollover > 0 ? `+ ${B.formatCurrencyBRL(ben.vaRollover)} sobra` : 'Fixo';
    document.getElementById('vaBalanceVal').textContent = B.formatCurrencyBRL(ben.vaBalance);
    document.getElementById('vaMetaText').textContent = `Gasto: ${B.formatCurrencyBRL(ben.vaSpent)} · Total: ${B.formatCurrencyBRL(ben.vaTotal)}`;
    document.getElementById('vaBarFill').style.width = `${ben.vaUsagePercent}%`;

    document.getElementById('vrTagInfo').textContent = ben.vrRollover > 0
      ? `${ben.vrDays}d + ${B.formatCurrencyBRL(ben.vrRollover)} sobra`
      : `${ben.vrDays}d × ${B.formatCurrencyBRL(ben.vrDaily)}`;
    document.getElementById('vrBalanceVal').textContent = B.formatCurrencyBRL(ben.vrBalance);
    document.getElementById('vrMetaText').textContent = `Gasto: ${B.formatCurrencyBRL(ben.vrSpent)} · Total: ${B.formatCurrencyBRL(ben.vrTotal)}`;
    document.getElementById('vrBarFill').style.width = `${ben.vrUsagePercent}%`;

    const vaCardBtn = document.getElementById('btnFilterVaCard');
    const vrCardBtn = document.getElementById('btnFilterVrCard');
    if (vaCardBtn) vaCardBtn.classList.toggle('active', ui.benefitsMethodFilter === 'va');
    if (vrCardBtn) vrCardBtn.classList.toggle('active', ui.benefitsMethodFilter === 'vr');

    // Notas e resumo de mercados
    const allPurchases = (state.purchases || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const scoped = ui.notesScope === 'cycle' ? ben.purchases : allPurchases;
    const methodFiltered = ui.benefitsMethodFilter === 'all'
      ? scoped
      : scoped.filter((p) => B.getPurchasePayments(p).some((s) => s.method === ui.benefitsMethodFilter));
    const query = ui.purchaseSearch.trim().toLowerCase();
    const filtered = !query ? methodFiltered : methodFiltered.filter((p) => {
      const inMarket = (p.marketName || '').toLowerCase().includes(query);
      const inNotes = (p.notes || '').toLowerCase().includes(query);
      const inItems = (p.items || []).some((it) => (it.name || '').toLowerCase().includes(query));
      return inMarket || inNotes || inItems;
    });

    const filterBar = document.getElementById('purchasesMethodFilterBar');
    if (filterBar) {
      if (ui.benefitsMethodFilter === 'all') {
        filterBar.innerHTML = '';
        filterBar.classList.add('hidden');
      } else {
        const mLabel = ui.benefitsMethodFilter === 'va' ? 'Vale Alimentação (VA)' : 'Vale Refeição (VR)';
        const mSum = methodFiltered.reduce((sum, p) => {
          const hit = B.getPurchasePayments(p).filter((s) => s.method === ui.benefitsMethodFilter);
          return sum + hit.reduce((a, b) => a + b.amount, 0);
        }, 0);
        filterBar.innerHTML = `<span>Filtrando ${C.escapeHtml(mLabel)}: ${filtered.length} ${filtered.length === 1 ? 'nota' : 'notas'} · ${C.escapeHtml(B.formatCurrencyBRL(mSum))}</span><button type="button" class="btn-sm" data-ben-method-filter="all">Mostrar todas</button>`;
        filterBar.classList.remove('hidden');
      }
    }

    // Analytics por forma de pagamento & mercados recorrentes
    const payTotals = { va: 0, vr: 0, pix: 0, credito: 0, debito: 0, dinheiro: 0, outro: 0 };
    const marketMap = new Map();
    let scopeSum = 0;
    for (const p of scoped) {
      scopeSum += Number(p.total) || 0;
      const mName = (p.marketName || 'Supermercado').trim();
      const prev = marketMap.get(mName) || { name: mName, total: 0, count: 0 };
      prev.total += Number(p.total) || 0;
      prev.count += 1;
      marketMap.set(mName, prev);
      for (const s of B.getPurchasePayments(p)) {
        payTotals[s.method] = (payTotals[s.method] || 0) + s.amount;
      }
    }

    const payBadges = Object.entries(payTotals)
      .filter(([, val]) => val > 0)
      .map(([mId, val]) => {
        const info = B.getPaymentMethodInfo(mId);
        return `<span class="pay-badge" data-pay-method="${C.escapeHtml(mId)}" style="${payBadgeStyle(info)}">${C.escapeHtml(info.label)}: ${C.escapeHtml(B.formatCurrencyBRL(val))}</span>`;
      }).join(' ');

    const topMarkets = Array.from(marketMap.values()).sort((a, b) => b.total - a.total).slice(0, 4);
    const marketsHtml = topMarkets.map((m) =>
      `<div class="legend-row"><span>${C.escapeHtml(m.name)} · ${m.count}x</span><strong>${C.escapeHtml(B.formatCurrencyBRL(m.total))}</strong></div>`
    ).join('');

    document.getElementById('marketAnalyticsBox').innerHTML = scoped.length ? `
      <div style="margin-bottom:8px;font-size:13px;">Total no período: <strong>${C.escapeHtml(B.formatCurrencyBRL(scopeSum))}</strong> · ${scoped.length} notas</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${payBadges}</div>
      <div class="legend-list">${marketsHtml}</div>
    ` : '<div class="empty-txt">Nenhuma compra registrada neste período.</div>';

    document.querySelectorAll('[data-notes-scope]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.notesScope === ui.notesScope);
    });

    const listBox = document.getElementById('purchasesListBox');
    if (!filtered.length) {
      listBox.innerHTML = '<div class="empty-txt">Nenhuma nota encontrada. Use "Ler QR Code", "Lançar compra" ou "Recuperar notas".</div>';
      return;
    }

    const fState = F ? F.ensureFaturasState(state) : null;
    listBox.innerHTML = '<div class="tx-list">' + filtered.map((p) => {
      const splits = B.getPurchasePayments(p);
      const badges = splits.map((s) => {
        const info = B.getPaymentMethodInfo(s.method);
        return `<span class="pay-badge" data-pay-method="${C.escapeHtml(s.method)}" style="${payBadgeStyle(info)}">${C.escapeHtml(info.label)}${splits.length > 1 ? ' ' + C.escapeHtml(B.formatCurrencyBRL(s.amount)) : ''}</span>`;
      }).join(' ');
      const desc = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
      const cat = resolveStandardExpenseCat(fState, desc, 'nfe_' + p.id, 'alimentacao', p.category);
      const items = Array.isArray(p.items) ? p.items : [];
      const expanded = ui.expandedPurchaseIds.has(p.id);
      const itemsHtml = items.length && expanded ? `
        <div class="items-mini" style="width:100%;">
          ${items.map((it) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0;"><span>${C.escapeHtml(it.name)} · ${it.quantity} ${C.escapeHtml(it.unit || 'UN')}</span><strong>${C.escapeHtml(B.formatCurrencyBRL(it.totalPrice))}</strong></div>`).join('')}
        </div>
      ` : '';

      return `
        <div class="tx-row" style="flex-wrap:wrap;">
          <div class="tx-main">
            <div class="tx-desc">${C.escapeHtml(p.marketName || 'Supermercado')}</div>
            <div class="tx-meta">
              <span>${C.escapeHtml(C.formatDateBR(p.date))}</span>
              ${badges}
              <button type="button" class="cat-chip" data-open-gasto-cat="beneficios" data-cat-id="${C.escapeHtml(p.id)}" data-cat-desc="${C.escapeHtml(desc)}" data-cat-scope="nfe_${C.escapeHtml(p.id)}" style="${categoryChipStyle(cat.color)}">${C.escapeHtml(cat.emoji || '🏷️')} ${C.escapeHtml(cat.label)} ▾</button>
              ${items.length ? `<button type="button" class="btn-sm" data-toggle-items="${C.escapeHtml(p.id)}" style="min-height:30px;padding:3px 9px;">${expanded ? 'Ocultar' : (items.length === 1 ? '1 item' : items.length + ' itens')}</button>` : ''}
            </div>
            ${p.notes ? `<div class="page-sub" style="margin-top:2px;">${C.escapeHtml(p.notes)}</div>` : ''}
          </div>
          <div class="tx-right">
            <div class="tx-amt">${C.escapeHtml(B.formatCurrencyBRL(p.total))}</div>
            <div class="tx-actions">
              <button type="button" class="btn-sm" data-edit-purchase="${C.escapeHtml(p.id)}">Editar</button>
              <button type="button" class="btn-sm danger" data-del-purchase="${C.escapeHtml(p.id)}">Excluir</button>
            </div>
          </div>
          ${itemsHtml}
        </div>
      `;
    }).join('') + '</div>';
  }

  function formatBRLNumber(val) {
    if (ui.hideValues) return 'R$ ••••';
    return (Number(val) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function cleanUiText(text) {
    return String(text == null ? '' : text)
      .replace(/\s*\(([^()]*)\)/g, ' $1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function categoryChipStyle(color) {
    const safe = /^#[0-9a-fA-F]{3,8}$/.test(String(color || '')) ? color : '#B5542E';
    return `background:${safe}2B;color:${safe};border-color:${safe};`;
  }

  // Transforma <select> nativos em grupos de botões, e mantém o select oculto como fonte do valor.
  function rebuildChipSelect(select) {
    if (!select) return;
    if (!select.__chipRow) enhanceSelect(select);
    const row = select.__chipRow;
    if (!row) return;
    const options = Array.from(select.options || []);
    row.innerHTML = '';
    const wrap = row.parentElement;
    if (wrap) wrap.classList.toggle('chip-select-many', options.length > 12);
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn' + (idx === select.selectedIndex ? ' active' : '');
      btn.dataset.chipIndex = String(idx);
      btn.textContent = opt.textContent.trim() || '—';
      btn.disabled = Boolean(opt.disabled);
      btn.setAttribute('aria-pressed', idx === select.selectedIndex ? 'true' : 'false');
      row.appendChild(btn);
    });
  }

  function syncChipSelect(select) {
    const row = select && select.__chipRow;
    if (!row) return;
    row.querySelectorAll('button[data-chip-index]').forEach((btn) => {
      const active = Number(btn.dataset.chipIndex) === select.selectedIndex;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function syncAllChipSelects() {
    const activeView = document.getElementById(`view-${ui.tab}`);
    const openModals = document.querySelectorAll('.modal-bg:not(.hidden)');
    if (activeView) activeView.querySelectorAll('select[data-chip-enhanced="1"]').forEach(syncChipSelect);
    openModals.forEach((m) => m.querySelectorAll('select[data-chip-enhanced="1"]').forEach(syncChipSelect));
  }

  function enhanceSelect(select) {
    if (!select || select.dataset.chipEnhanced === '1') {
      if (select) syncChipSelect(select);
      return;
    }
    select.dataset.chipEnhanced = '1';
    const wrap = document.createElement('div');
    wrap.className = 'chip-select';
    const row = document.createElement('div');
    row.className = 'chip-select-row';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    wrap.appendChild(row);
    select.classList.add('native-select-hidden');
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;
    select.__chipRow = row;
    const label = select.id ? document.querySelector(`label[for="${select.id}"]`) : null;
    if (label) wrap.setAttribute('aria-label', label.textContent.trim());
    wrap.setAttribute('role', 'group');
    select.addEventListener('change', () => syncChipSelect(select));
    row.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-chip-index]');
      if (!btn || btn.disabled) return;
      const idx = Number(btn.dataset.chipIndex);
      if (!Number.isInteger(idx) || !select.options[idx]) return;
      select.selectedIndex = idx;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      syncChipSelect(select);
    });
    const observer = new MutationObserver(() => rebuildChipSelect(select));
    observer.observe(select, { childList: true });
    rebuildChipSelect(select);
  }

  function enhanceAllSelects() {
    document.querySelectorAll('select').forEach(enhanceSelect);
  }

  function applyPrivacyFlags() {
    C.setHideValues(ui.hideValues);
    if (B) B.setHideValues(ui.hideValues);
  }

  function updatePrivacyButtons() {
    document.querySelectorAll('[data-toggle-values]').forEach((btn) => {
      if (btn.classList.contains('privacy-inline')) {
        btn.textContent = ui.hideValues ? '👁️ Exibir valores' : '🙈 Ocultar valores';
      } else {
        btn.textContent = ui.hideValues ? '👁️' : '🙈';
      }
      btn.setAttribute('aria-label', ui.hideValues ? 'Exibir valores' : 'Ocultar valores');
      btn.setAttribute('title', ui.hideValues ? 'Exibir valores' : 'Ocultar valores');
      btn.classList.toggle('active', ui.hideValues);
    });
  }

  function togglePrivacyValues() {
    ui.hideValues = !ui.hideValues;
    applyPrivacyFlags();
    saveUiPrefs();
    updatePrivacyButtons();
    render();
  }

  function resolveStandardExpenseCat(f, desc, scopeKey, fallbackCoreCat, explicitId) {
    const expenseCats = C.getCategories(state, 'expense');
    const byId = new Map(expenseCats.map((c) => [c.id, c]));
    const withEmoji = (cat) => ({ ...cat, emoji: cat.emoji || '🏷️' });

    if (explicitId && byId.has(explicitId)) return withEmoji(byId.get(explicitId));
    const sDesc = String(desc || '').trim();
    const map = (f && f.itemCatMap) || {};
    if (sDesc) {
      if (scopeKey != null && map[`${scopeKey}::${sDesc}`] && byId.has(map[`${scopeKey}::${sDesc}`])) {
        return withEmoji(byId.get(map[`${scopeKey}::${sDesc}`]));
      }
      if (map[sDesc] && byId.has(map[sDesc])) {
        return withEmoji(byId.get(map[sDesc]));
      }
      const low = sDesc.toLowerCase();
      for (const r of (f && f.userCatRules) || []) {
        if (r && r.match && byId.has(r.cat) && low.includes(String(r.match).toLowerCase().trim())) {
          return withEmoji(byId.get(r.cat));
        }
      }
    }
    if (F) {
      const fCat = F.getItemCategory(f || {}, sDesc, scopeKey, fallbackCoreCat);
      const mappedId = C.mapFaturaCategoryToExpenseId(fCat, expenseCats);
      if (byId.has(mappedId)) return withEmoji(byId.get(mappedId));
    }
    if (fallbackCoreCat && byId.has(fallbackCoreCat)) return withEmoji(byId.get(fallbackCoreCat));
    return withEmoji(expenseCats[0] || { id: 'casa', label: 'Casa', color: '#B5542E', emoji: '🏠' });
  }

  function mapFaturaCatToCore(catId) {
    if (catId === 'alim' || catId === 'alimentacao') return 'alimentacao';
    if (catId === 'transp' || catId === 'carro') return 'carro';
    if (catId === 'compras' || catId === 'moda' || catId === 'lazer') return 'lazer';
    if (['casa', 'pets', 'saude'].includes(catId)) return catId;
    if (catId === 'invest' || catId === 'investimentos') return 'investimentos';
    if (catId === 'servicos' || catId === 'outros') return 'casa';
    return null;
  }

  function getUnifiedExpenses(f, opts) {
    const out = [];
    const curM = F.getCurrentMonthIndex();
    const maxM = F.getMaxActiveMonth(f);
    const includeSim = Boolean(opts && opts.includeSim);
    const validIds = new Set(C.getCategories(state, 'expense').map((c) => c.id));

    for (let m = 1; m <= maxM; m++) {
      const mKey = typeof F.invoiceMIdxToSpendMonthKey === 'function' ? F.invoiceMIdxToSpendMonthKey(m) : F.mIdxToMonthKey(m - 1);
      const fatLabel = `Cartão · fat. ${F.getMonthName(m)}`;
      const items = F.getMonthItems(f, m);
      items.forEach((it) => {
        if (!it || (it.isSimul && !includeSim)) return;
        const cents = Math.round((Number(it.val) || 0) * 100);
        if (cents <= 0) return;
        const scopeKey = F.overKey(it.desc, m);
        const catObj = resolveStandardExpenseCat(f, it.desc, scopeKey, 'casa', null);
        const note = F.getItemNote(f, it.desc, m, it.val);
        const uncategorized = typeof C.isExpenseItemUncategorized === 'function'
          ? C.isExpenseItemUncategorized(state, F, { sourceType: 'faturas', desc: it.desc, scopeKey }, validIds)
          : false;
        out.push({
          sourceType: 'faturas',
          sourceId: it.isBase ? it.key : String(it.extraIdx),
          scopeKey,
          desc: it.desc,
          monthKey: mKey,
          mIdx: m,
          date: mKey + '-10',
          valBRL: it.val,
          methodLabel: it.isSimul ? `Cartão (simulado) · fat. ${F.getMonthName(m)}` : fatLabel,
          isSimul: Boolean(it.isSimul),
          uncategorized,
          origin: 'faturas',
          catObj,
          note,
          isPast: m < curM
        });
      });
    }

    (state.transactions || []).forEach((tx) => {
      if (tx.type !== 'expense') return;
      const pmInfo = (C.PAYMENT_METHODS_TX || []).find((m) => m.id === (tx.paymentMethod || 'debito'));
      const coreLabel = C.getCategoryInfo('expense', tx.category, state).label;
      const desc = tx.description || coreLabel;
      const scopeKey = 'tx_' + tx.id;
      const catObj = resolveStandardExpenseCat(f, desc, scopeKey, tx.category, tx.category);
      const uncategorized = typeof C.isExpenseItemUncategorized === 'function'
        ? C.isExpenseItemUncategorized(state, F, { sourceType: 'extrato', category: tx.category }, validIds)
        : false;
      out.push({
        sourceType: 'extrato',
        sourceId: tx.id,
        scopeKey,
        desc,
        monthKey: String(tx.date || '').slice(0, 7),
        mIdx: F.monthKeyToMIdx(String(tx.date || '').slice(0, 7)),
        date: tx.date || '',
        valBRL: (tx.amountCents || 0) / 100,
        methodLabel: tx.billId ? 'Conta fixa' : (pmInfo ? pmInfo.label : 'Débito/Conta'),
        owner: tx.owner || 'casal',
        uncategorized,
        origin: 'extrato',
        catObj,
        note: ''
      });
    });

    (state.purchases || []).forEach((p) => {
      if (!p || (Number(p.total) || 0) <= 0) return;
      const desc = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
      const scopeKey = 'nfe_' + p.id;
      const pm = B ? B.getPaymentMethodInfo(p.paymentMethod) : { label: p.paymentMethod || 'VA' };
      const catObj = resolveStandardExpenseCat(f, desc, scopeKey, 'alimentacao', p.category);
      const uncategorized = typeof C.isExpenseItemUncategorized === 'function'
        ? C.isExpenseItemUncategorized(state, F, { sourceType: 'beneficios', category: p.category, desc, scopeKey }, validIds)
        : false;
      out.push({
        sourceType: 'beneficios',
        sourceId: p.id,
        scopeKey,
        desc,
        monthKey: p.monthKey || String(p.date || '').slice(0, 7),
        mIdx: F.monthKeyToMIdx(p.monthKey || String(p.date || '').slice(0, 7)),
        date: p.date || '',
        valBRL: Number(p.total) || 0,
        methodLabel: pm.label,
        payments: B ? B.getPurchasePayments(p) : [],
        uncategorized,
        origin: 'beneficios',
        catObj,
        note: p.notes || ''
      });
    });

    return out;
  }

  function buildMonthOptionsHtml(f, selectedIdx) {
    const cur = F.getCurrentMonthIndex();
    const maxM = Math.max(F.getMaxActiveMonth(f), cur + 18);
    let html = '';
    for (let m = 1; m <= maxM; m++) {
      html += `<option value="${m}"${m === selectedIdx ? ' selected' : ''}>${C.escapeHtml(F.getMonthName(m))}</option>`;
    }
    return html;
  }

  function renderFaturasMonths(f) {
    const curM = F.getCurrentMonthIndex();
    const firstOpen = F.getFirstOpenMonth(f);
    const defaultM = F.getDefaultInvoiceMonth(f);
    if (!ui.expandedFaturaMonths) {
      ui.expandedFaturaMonths = new Set([firstOpen]);
    }
    const maxM = F.getMaxActiveMonth(f);

    const curItems = F.getMonthItems(f, firstOpen);
    const curTotal = F.getMonthTotal(f, firstOpen);
    const curSimTotal = curItems.filter((it) => it && it.isSimul).reduce((s, it) => s + (Number(it.val) || 0), 0);
    const curRealTotal = Math.max(0, curTotal - curSimTotal);
    const nextTotal = F.getMonthTotal(f, firstOpen + 1);
    const meta = f.profile.meta || 4000;
    const diffMeta = meta - curTotal;
    let total12m = 0;
    for (let m = firstOpen; m < firstOpen + 12; m++) total12m += F.getMonthTotal(f, m);

    const finishingItems = curItems.filter((it) => F.isItemFinishing(it, firstOpen).finishing);
    const finishingSum = finishingItems.reduce((s, it) => s + it.val, 0);
    const estMiles = Math.round(F.miles(curTotal, f.profile));
    const estMilesVal = F.milesVal(estMiles, f.profile);

    document.getElementById('faturaKpiGrid').innerHTML = `
      <div class="kpi k-out"><div class="kpi-lbl">Fatura aberta · ${C.escapeHtml(F.getMonthName(firstOpen))}</div><div class="kpi-val">${C.escapeHtml(formatBRLNumber(curTotal))}</div>${curSimTotal > 0 ? `<div class="page-sub" style="margin:3px 0 0;">Reais: ${C.escapeHtml(formatBRLNumber(curRealTotal))} · Simul.: ${C.escapeHtml(formatBRLNumber(curSimTotal))}</div>` : ''}</div>
      <div class="kpi ${diffMeta >= 0 ? 'k-in' : 'k-out'}"><div class="kpi-lbl">Meta ${C.escapeHtml(formatBRLNumber(meta))}</div><div class="kpi-val">${C.escapeHtml(diffMeta >= 0 ? 'Livre ' + formatBRLNumber(diffMeta) : 'Passou ' + formatBRLNumber(-diffMeta))}</div></div>
      <div class="kpi k-pay"><div class="kpi-lbl">Próxima · ${C.escapeHtml(F.getMonthName(firstOpen + 1))}</div><div class="kpi-val">${C.escapeHtml(formatBRLNumber(nextTotal))}</div></div>
      <div class="kpi k-save"><div class="kpi-lbl">Comprometido em 12 meses</div><div class="kpi-val">${C.escapeHtml(formatBRLNumber(total12m))}</div></div>
      <div class="kpi k-in"><div class="kpi-lbl">Alívio acabando 🏁</div><div class="kpi-val">${C.escapeHtml(formatBRLNumber(finishingSum))} · ${finishingItems.length} parcelas</div></div>
      <div class="kpi k-pay"><div class="kpi-lbl">Milhas na fatura</div><div class="kpi-val">${estMiles} pts · ≈ ${C.escapeHtml(formatBRLNumber(estMilesVal))}</div></div>
    `;

    document.querySelectorAll('[data-fatura-filter]').forEach((b) => {
      b.classList.toggle('active', b.dataset.faturaFilter === ui.faturaFilter);
    });

    const cards = [];
    for (let m = 1; m <= maxM; m++) {
      const items = F.getMonthItems(f, m);
      if (!items.length && m > firstOpen + 3) continue;
      const ms = (f.monthStatus && f.monthStatus[m]) || (m < firstOpen ? 'fechada' : 'aberta');
      const isClosed = ms === 'paga' || ms === 'fechada' || m < firstOpen;
      if (ui.faturaFilter === 'open' && isClosed) continue;
      if (ui.faturaFilter === 'closed' && !isClosed) continue;

      const total = items.reduce((s, x) => s + x.val, 0);
      const simItemsInMonth = items.filter((x) => x && x.isSimul);
      const simTotalInMonth = simItemsInMonth.reduce((s, x) => s + (Number(x.val) || 0), 0);
      const realTotalInMonth = Math.max(0, total - simTotalInMonth);
      const realCountInMonth = items.length - simItemsInMonth.length;
      const pctMeta = meta > 0 ? Math.round((total / meta) * 100) : 0;
      const expanded = ui.expandedFaturaMonths.has(m);
      const statusBadge = ms === 'paga'
        ? '<span class="status-badge ok">Paga</span>'
        : isClosed
          ? '<span class="status-badge">Fechada</span>'
          : (pctMeta > 100 ? `<span class="status-badge over">${pctMeta}% da meta</span>` : `<span class="status-badge warn">${pctMeta}% da meta</span>`);

      const simNoticeHtml = simItemsInMonth.length ? `
        <div class="status-msg" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;background:#FFF7ED;border:1px solid #FED7AA;color:#9A3412;">
          <span><strong>${simItemsInMonth.length} ${simItemsInMonth.length === 1 ? 'simulado' : 'simulados'} (${C.escapeHtml(formatBRLNumber(simTotalInMonth))})</strong> nesta fatura não entram em Relatórios/Orçamento até confirmar.</span>
          <button type="button" class="btn-sm" data-fatura-confirm-all-sim="${m}">Confirmar todos como reais</button>
        </div>
      ` : '';

      const rowsHtml = expanded ? `
        <div class="fatura-month-body">
          ${simNoticeHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <button type="button" class="btn-sm" data-fatura-add-m="${m}">+ Item neste mês</button>
            <button type="button" class="btn-sm" data-fatura-toggle-status="${m}">${ms === 'paga' ? 'Reabrir fatura' : 'Marcar como paga'}</button>
          </div>
          ${items.length ? '<div class="tx-list">' + items.map((it) => {
            const scopeKey = F.overKey(it.desc, m);
            const cat = resolveStandardExpenseCat(f, it.desc, scopeKey, 'casa', null);
            const note = F.getItemNote(f, it.desc, m, it.val);
            const fin = F.isItemFinishing(it, m).finishing;
            return `
              <div class="tx-row">
                <div class="tx-main">
                  <div class="tx-desc">${C.escapeHtml(cleanUiText(it.desc))} ${fin ? '<span title="Última parcela">🏁</span>' : ''} ${it.isSimul ? '<span class="status-badge warn">Simulado</span>' : ''}</div>
                  <div class="tx-meta">
                    <button type="button" class="cat-chip" data-open-gasto-cat="faturas" data-cat-desc="${C.escapeHtml(it.desc)}" data-cat-scope="${C.escapeHtml(scopeKey)}" style="${categoryChipStyle(cat.color)}">${C.escapeHtml(cat.emoji)} ${C.escapeHtml(cat.label)}</button>
                    ${note ? `<span class="page-sub" style="margin:0;">📝 ${C.escapeHtml(note)}</span>` : ''}
                  </div>
                </div>
                <div class="tx-right">
                  <div class="tx-amt">${C.escapeHtml(formatBRLNumber(it.val))}</div>
                  <div class="tx-actions">
                    <button type="button" class="btn-sm" data-fatura-note="${C.escapeHtml(it.desc)}" data-note-m="${m}" data-note-v="${it.val}" title="Anotação">📝</button>
                    ${it.isSimul ? `<button type="button" class="btn-sm" data-fatura-confirm-sim="${m}" data-confirm-desc="${C.escapeHtml(it.desc)}" data-confirm-group="${C.escapeHtml(it.group || it.desc)}">Confirmar</button>` : `<button type="button" class="btn-sm" data-fatura-edit="${m}" data-edit-base="${it.isBase ? C.escapeHtml(it.key) : ''}" data-edit-extra="${it.isExtra ? it.extraIdx : ''}">Editar</button>`}
                    <button type="button" class="btn-sm danger" data-fatura-del="${m}" data-del-desc="${C.escapeHtml(it.desc)}" data-del-val="${it.val}" data-del-base="${it.isBase ? C.escapeHtml(it.key) : ''}" data-del-extra="${it.isExtra ? it.extraIdx : ''}" data-del-sim="${it.isSimul ? C.escapeHtml(it.group || it.desc) : ''}">Excluir</button>
                  </div>
                </div>
              </div>
            `;
          }).join('') + '</div>' : '<div class="empty-txt">Nenhum lançamento nesta fatura.</div>'}
        </div>
      ` : '';

      cards.push(`
        <div class="fatura-month-card">
          <div class="fatura-month-head" data-fatura-toggle-month="${m}">
            <div>
              <strong>${C.escapeHtml(F.getMonthName(m))}</strong>
              <span class="page-sub" style="margin-left:6px;">gastos de ${C.escapeHtml(F.getMonthName(m - 1))} · ${simItemsInMonth.length ? `${realCountInMonth} reais + ${simItemsInMonth.length} simul.` : (items.length === 1 ? '1 item' : items.length + ' itens')}</span>
              ${statusBadge}
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="text-align:right;">
                <strong>${C.escapeHtml(formatBRLNumber(total))}</strong>
                ${simItemsInMonth.length ? `<div class="page-sub" style="margin:0;font-size:11px;">Reais: ${C.escapeHtml(formatBRLNumber(realTotalInMonth))}</div>` : ''}
              </div>
              <span style="font-size:12px;color:var(--muted);">${expanded ? '▲' : '▼'}</span>
            </div>
          </div>
          ${rowsHtml}
        </div>
      `);
    }

    document.getElementById('faturasMonthsList').innerHTML = cards.length
      ? cards.join('')
      : '<div class="empty-txt">Nenhuma fatura encontrada para este filtro.</div>';
  }

  function readCalcParams(f) {
    const cashCents = C.parseBRL(document.getElementById('calcCashPrice').value) || 0;
    const discPct = parseFloat(String(document.getElementById('calcDiscountPct').value || '0').replace(',', '.')) || 0;
    const instCents = C.parseBRL(document.getElementById('calcInstTotal').value) || 0;
    const instRaw = instCents / 100;
    const cashRaw = cashCents > 0 ? (cashCents / 100) : instRaw;
    const payType = document.getElementById('calcPayType').value;
    const cashMethod = payType === 'card1x' ? 'cartao' : (payType === 'boletos' ? 'entrada' : 'pix');
    document.getElementById('calcBoletosRow').classList.toggle('hidden', payType !== 'boletos');
    const investRate = parseFloat(String(document.getElementById('calcInvestRate').value || '12.11').replace(',', '.')) || 12.11;
    const entrada = (C.parseBRL(document.getElementById('calcBoletoEntry').value) || 0) / 100;
    const boletoInterval = parseInt(document.getElementById('calcBoletoInterval').value, 10) || 30;
    const maxN = Math.max(2, Math.min(24, parseInt(document.getElementById('calcMaxParc').value, 10) || 10));
    const mOff = parseInt(document.getElementById('calcStartMonth').value, 10) || F.getDefaultInvoiceMonth(f);

    return {
      name: document.getElementById('calcItemName').value.trim().slice(0, 80) || 'Compra simulada',
      cashRaw,
      discPct: cashCents > 0 ? 0 : discPct,
      instRaw,
      maxN,
      payType,
      cashMethod,
      investRate,
      ar: investRate / 100,
      entrada,
      boletos: maxN,
      boletoInterval,
      mOff,
      useMiles: document.getElementById('calcUseMiles').checked,
      useBudget: document.getElementById('calcUseBudget').checked
    };
  }

  function renderFaturaCalcResults(f) {
    const params = readCalcParams(f);
    const box = document.getElementById('faturaCalcResults');
    if (params.cashRaw <= 0 && params.instRaw <= 0) {
      box.innerHTML = '<div class="empty-txt">Preencha os valores à vista e parcelado para comparar.</div>';
      return;
    }

    const res = F.calculateComparison(f, params);
    const bestIsInst = !res.vistaWins && res.best && res.best.n > 1;
    const winN = res.best ? res.best.n : 1;
    const rowsHtml = res.opts.filter((o) => o.n >= 2).map((o) => `
      <tr${!res.vistaWins && res.best && o.n === res.best.n ? ' style="background:var(--green-bg);font-weight:700;"' : ''}>
        <td>${o.n}x</td>
        <td>${C.escapeHtml(formatBRLNumber(o.per))}/mês</td>
        <td>${C.escapeHtml(formatBRLNumber(o.net))}</td>
        <td style="color:${o.net <= res.cNet ? 'var(--green-fg)' : 'var(--red-fg)'};">${o.net <= res.cNet ? '+' : '−'}${C.escapeHtml(formatBRLNumber(Math.abs(res.cNet - o.net)))}</td>
        <td>${o.canAff ? '✓' : '⚠️ Meta'}</td>
      </tr>
    `).join('');

    box.innerHTML = `
      <div class="calc-best-box">
        <strong>${bestIsInst ? `Melhor: Parcelar em ${winN}x` : 'Melhor: Pagar à vista'}</strong>
        — economia real de <strong>${C.escapeHtml(formatBRLNumber(res.savings))}</strong> trazida a valor presente com Selic líquida de ${params.investRate.toFixed(2)}% ao ano.
        ${params.useMiles ? ` Milhas à vista: ${C.escapeHtml(formatBRLNumber(res.cMiV))} · Parcelado: ${C.escapeHtml(formatBRLNumber(res.best ? res.best.iMiV : 0))}.` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" class="btn" id="btnSaveCalcToHist">Salvar simulação no histórico</button>
        <button type="button" class="btn-ghost" id="btnApplyBestToFatura">Lançar em ${bestIsInst ? winN + 'x' : '1x'}</button>
      </div>
      <div style="overflow-x:auto;">
        <table class="calc-table">
          <thead><tr><th>Parcelas</th><th>Valor/mês</th><th>VPL Líquido</th><th>Vantagem vs À vista</th><th>Meta</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderFaturaHistory(f) {
    const hist = f.purchHist || [];
    const active = [];
    const archived = [];
    hist.forEach((h, idx) => {
      if (h.archived) archived.push({ h, idx });
      else active.push({ h, idx });
    });

    document.getElementById('comboSelCount').textContent = String(ui.selectedComboIndices.size);
    const listEl = document.getElementById('faturaHistList');
    if (!active.length) {
      listEl.innerHTML = '<div class="empty-txt">Nenhuma simulação salva ainda.</div>';
    } else {
      listEl.innerHTML = '<div class="tx-list">' + active.map(({ h, idx }) => {
        const checked = ui.selectedComboIndices.has(idx) ? ' checked' : '';
        return `
          <div class="tx-row">
            <div class="tx-main">
              <label class="check-row" style="font-weight:700;">
                <input type="checkbox" data-combo-check="${idx}"${checked}>
                <span>${C.escapeHtml(h.name || 'Compra')}</span>
              </label>
              <div class="tx-meta">
                <span>À vista ${C.escapeHtml(formatBRLNumber(h.cashPrice))} · Parcelado ${h.maxN}x de ${C.escapeHtml(formatBRLNumber((h.instTot || 0) / Math.max(1, h.maxN)))}</span>
                <span class="status-badge ${h.bestN > 0 ? 'ok' : ''}">${h.bestN > 0 ? h.bestN + 'x melhor' : 'À vista melhor'} · ${C.escapeHtml(formatBRLNumber(Math.abs(h.bestDiff || 0)))}</span>
              </div>
            </div>
            <div class="tx-actions">
              <button type="button" class="btn-sm" data-hist-apply="${idx}">Aplicar</button>
              <button type="button" class="btn-sm" data-hist-archive="${idx}">Arquivar</button>
              <button type="button" class="btn-sm danger" data-hist-del="${idx}">Excluir</button>
            </div>
          </div>
        `;
      }).join('') + '</div>';
    }

    const archWrap = document.getElementById('faturaArchivedWrap');
    document.getElementById('faturaArchivedCount').textContent = String(archived.length);
    archWrap.classList.toggle('hidden', archived.length === 0);
    document.getElementById('faturaArchivedList').innerHTML = archived.map(({ h, idx }) => `
      <div class="tx-row">
        <div class="tx-main">
          <div class="tx-desc">${C.escapeHtml(h.name || 'Compra')}</div>
          <div class="tx-meta"><span>${C.escapeHtml(formatBRLNumber(h.instTot || h.cashPrice))}</span></div>
        </div>
        <div class="tx-actions">
          <button type="button" class="btn-sm" data-hist-unarchive="${idx}">Reabrir</button>
          <button type="button" class="btn-sm danger" data-hist-del="${idx}">Excluir</button>
        </div>
      </div>
    `).join('');
  }

  const REPORT_SCOPE_LABELS = {
    all: 'Todos',
    matheus: 'Matheus',
    scarlet: 'Scarlet',
    faturas: 'Cartão de crédito',
    beneficios: 'VA & VR',
    va: 'Só VA',
    vr: 'Só VR'
  };

  function filterUnifiedByReportScope(items, scope) {
    const s = scope || 'all';
    if (s === 'all') return items;
    if (s === 'matheus' || s === 'scarlet') {
      return items.filter((it) => it.origin === 'extrato' && (it.owner || 'casal') === s);
    }
    if (s === 'faturas' || s === 'beneficios') {
      return items.filter((it) => it.origin === s);
    }
    if (s === 'va' || s === 'vr') {
      const out = [];
      items.forEach((it) => {
        if (it.origin !== 'beneficios') return;
        const splits = Array.isArray(it.payments) && it.payments.length ? it.payments : [];
        const matched = splits.filter((p) => p.method === s);
        if (!matched.length) return;
        const partVal = matched.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
        out.push({
          ...it,
          valBRL: partVal,
          methodLabel: s.toUpperCase()
        });
      });
      return out;
    }
    return items;
  }

  function reportMonthList() {
    const end = ymIndex(ui.year, ui.month);
    let start;
    if (ui.reportMonths === 'ytd') {
      start = Math.max(PERIOD_FLOOR, ymIndex(ui.year, 0));
    } else {
      const requested = [1, 3, 6, 12].includes(Number(ui.reportMonths)) ? Number(ui.reportMonths) : 6;
      start = Math.max(PERIOD_FLOOR, end - (requested - 1));
    }
    const months = [];
    for (let idx = start; idx <= end; idx++) {
      const year = Math.floor(idx / 12);
      const month = ((idx % 12) + 12) % 12;
      months.push({
        year,
        month,
        key: C.getMonthKey(year, month),
        label: `${C.MONTHS[month].short}/${String(year).slice(-2)}`,
        periodLabel: `${C.MONTHS[month].short}/${year}`,
        fullLabel: `${C.MONTHS[month].name} de ${year}`
      });
    }
    return months;
  }

  function collectReportData() {
    const scope = ui.reportScope || 'all';
    const isOwnerScope = scope === 'matheus' || scope === 'scarlet';
    const isExtratoScope = scope === 'all' || isOwnerScope;
    const isCardOnly = scope === 'faturas';
    const isBenefitsScope = scope === 'beneficios' || scope === 'va' || scope === 'vr';

    const months = reportMonthList();
    const keys = new Set(months.map((m) => m.key));
    const transactions = isExtratoScope
      ? (state.transactions || []).filter((tx) => tx && keys.has(String(tx.date || '').slice(0, 7)) && (!isOwnerScope || (tx.owner || 'casal') === scope))
      : [];
    const byMonth = months.map((m) => {
      let entrou = 0;
      let saiu = 0;
      for (const tx of transactions) {
        if (String(tx.date || '').slice(0, 7) !== m.key) continue;
        if (tx.type === 'income') entrou += tx.amountCents || 0;
        else if (tx.type === 'expense') saiu += tx.amountCents || 0;
      }
      return { ...m, entrou, saiu, saldo: entrou - saiu };
    });
    let totalIncome = 0;
    let totalExpense = 0;
    for (const m of byMonth) {
      totalIncome += m.entrou;
      totalExpense += m.saiu;
    }
    const catMap = new Map();
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const info = C.getCategoryInfo('expense', tx.category, state);
      const current = catMap.get(info.id) || { id: info.id, label: info.label, color: info.color, totalCents: 0 };
      current.totalCents += tx.amountCents || 0;
      catMap.set(info.id, current);
    }
    const categories = Array.from(catMap.values()).sort((a, b) => b.totalCents - a.totalCents);
    const topExpenses = transactions.filter((tx) => tx.type === 'expense')
      .sort((a, b) => (b.amountCents || 0) - (a.amountCents || 0))
      .slice(0, 5);
    const owners = C.OWNERS.map((owner) => {
      let entrou = 0;
      let saiu = 0;
      for (const tx of transactions) {
        if ((tx.owner || 'casal') !== owner.id) continue;
        if (tx.type === 'income') entrou += tx.amountCents || 0;
        else if (tx.type === 'expense') saiu += tx.amountCents || 0;
      }
      return { id: owner.id, label: owner.label, entrou, saiu, saldo: entrou - saiu };
    });

    // Gastos unificados filtrados pelo escopo do relatório.
    const faturasState = F ? F.ensureFaturasState(state) : null;
    const allUnified = faturasState ? filterUnifiedByReportScope(getUnifiedExpenses(faturasState, { includeSim: ui.reportIncludeSim }), scope) : [];
    const unifiedExpenses = allUnified.filter((it) => keys.has(it.monthKey));
    let faturasSimCount = 0;
    let faturasSimCents = 0;
    if (faturasState && (scope === 'all' || scope === 'faturas')) {
      for (const m of months) {
        const invMIdx = typeof F.spendMonthKeyToInvoiceMIdx === 'function' ? F.spendMonthKeyToInvoiceMIdx(m.key) : (F.monthKeyToMIdx(m.key) + 1);
        for (const it of F.getMonthItems(faturasState, invMIdx)) {
          if (it && it.isSimul && Number(it.val) > 0) {
            faturasSimCount += 1;
            faturasSimCents += Math.round(Number(it.val) * 100);
          }
        }
      }
    }
    let faturasTotal = 0;
    let beneficiosTotal = 0;
    let extratoUnifiedTotal = 0;
    let faturasCount = 0;
    let beneficiosCount = 0;
    const unifiedByMonth = months.map((m) => ({ ...m, faturas: 0, beneficios: 0, extrato: 0, total: 0, count: 0 }));
    const unifiedMonthMap = new Map(unifiedByMonth.map((m) => [m.key, m]));
    const unifiedCatMap = new Map();
    for (const it of unifiedExpenses) {
      const cents = Math.round((Number(it.valBRL) || 0) * 100);
      const monthRow = unifiedMonthMap.get(it.monthKey);
      if (it.origin === 'faturas') {
        faturasTotal += cents;
        faturasCount++;
        if (monthRow) monthRow.faturas += cents;
      } else if (it.origin === 'beneficios') {
        beneficiosTotal += cents;
        beneficiosCount++;
        if (monthRow) monthRow.beneficios += cents;
      } else {
        extratoUnifiedTotal += cents;
        if (monthRow) monthRow.extrato += cents;
      }
      if (monthRow) {
        monthRow.total += cents;
        monthRow.count += 1;
      }
      const cat = it.catObj || { id: 'outros', label: 'Outros', color: '#455A64' };
      const current = unifiedCatMap.get(cat.id) || { id: cat.id, label: cat.label, color: cat.color, totalCents: 0 };
      current.totalCents += cents;
      unifiedCatMap.set(cat.id, current);
    }
    const unifiedTotal = faturasTotal + beneficiosTotal + extratoUnifiedTotal;
    const unifiedCategories = Array.from(unifiedCatMap.values()).sort((a, b) => b.totalCents - a.totalCents);
    const unifiedTopExpenses = unifiedExpenses.slice()
      .sort((a, b) => (Number(b.valBRL) || 0) - (Number(a.valBRL) || 0))
      .slice(0, 5);

    // Gastos por meio de pagamento + contas fixas vs avulsas + dia da semana
    const paymentMap = new Map();
    const addPaymentStat = (label, cents) => {
      if (cents <= 0) return;
      const cur = paymentMap.get(label) || { label, totalCents: 0, count: 0 };
      cur.totalCents += cents;
      cur.count += 1;
      paymentMap.set(label, cur);
    };
    let fixedBillCents = 0;
    let variableExtratoCents = 0;
    const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const weekdayCents = [0, 0, 0, 0, 0, 0, 0];
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const cents = tx.amountCents || 0;
      if (tx.billId) {
        fixedBillCents += cents;
        addPaymentStat('Conta fixa', cents);
      } else {
        variableExtratoCents += cents;
        const pm = (C.PAYMENT_METHODS_TX || []).find((m) => m.id === (tx.paymentMethod || 'debito'));
        addPaymentStat(pm ? pm.label : 'Débito/Conta', cents);
      }
      if (C.isValidDateISO(tx.date)) {
        const [yy, mm, dd] = tx.date.split('-').map(Number);
        const wd = new Date(yy, mm - 1, dd).getDay();
        if (wd >= 0 && wd <= 6) weekdayCents[wd] += cents;
      }
    }
    for (const it of unifiedExpenses) {
      const cents = Math.round((Number(it.valBRL) || 0) * 100);
      if (it.origin === 'faturas') addPaymentStat('Cartão de Crédito', cents);
      else if (it.origin === 'beneficios') addPaymentStat(scope === 'va' ? 'VA' : (scope === 'vr' ? 'VR' : 'VA & VR'), cents);
    }
    const paymentBreakdown = Array.from(paymentMap.values()).sort((a, b) => b.totalCents - a.totalCents);

    // Top supermercados no período (VA/VR & Notas)
    const periodPurchases = (scope === 'all' || isBenefitsScope)
      ? (state.purchases || []).filter((p) => {
        const mk = p && (p.monthKey || String(p.date || '').slice(0, 7));
        if (!keys.has(mk)) return false;
        if (scope === 'va' || scope === 'vr') {
          return B ? B.getPurchasePayments(p).some((s) => s.method === scope) : p.paymentMethod === scope;
        }
        return true;
      })
      : [];
    const marketMap = new Map();
    for (const p of periodPurchases) {
      const name = String(p.marketName || 'Supermercado').trim();
      let cents = Math.round((Number(p.total) || 0) * 100);
      if ((scope === 'va' || scope === 'vr') && B) {
        const part = B.getPurchasePayments(p).filter((s) => s.method === scope).reduce((a, b) => a + b.amount, 0);
        cents = Math.round(part * 100);
      }
      const cur = marketMap.get(name) || { name, totalCents: 0, count: 0 };
      cur.totalCents += cents;
      cur.count += 1;
      marketMap.set(name, cur);
      if (C.isValidDateISO(p.date)) {
        const [yy, mm, dd] = p.date.split('-').map(Number);
        const wd = new Date(yy, mm - 1, dd).getDay();
        if (wd >= 0 && wd <= 6) weekdayCents[wd] += cents;
      }
    }
    const topMarket = Array.from(marketMap.values()).sort((a, b) => b.totalCents - a.totalCents)[0] || null;
    const avgPurchaseCents = periodPurchases.length ? Math.round(beneficiosTotal / periodPurchases.length) : 0;

    let topWeekday = null;
    const maxWdCents = Math.max(...weekdayCents);
    if (maxWdCents > 0) {
      const wdIdx = weekdayCents.indexOf(maxWdCents);
      topWeekday = { name: weekdayNames[wdIdx], totalCents: maxWdCents };
    }

    // Investimentos & Autonomia (runway) + Metas no período
    const investments = (C.sanitizeInvestments ? C.sanitizeInvestments(state.investments) : (state.investments || []))
      .filter((inv) => !isOwnerScope || (inv.owner || 'casal') === scope);
    const investTotalCents = (isCardOnly || isBenefitsScope) ? 0 : investments.reduce((s, inv) => s + (inv.amountCents || 0), 0);
    const investedBaseCents = (isCardOnly || isBenefitsScope) ? 0 : investments.reduce((s, inv) => s + (inv.investedCents || 0), 0);
    const investProfitCents = investTotalCents - investedBaseCents;
    const goalsPeriodCents = (isCardOnly || isBenefitsScope)
      ? 0
      : months.reduce((s, m) => s + C.calcGoalMonthNetCents(state.goals, m.year, m.month, isOwnerScope ? scope : 'todos'), 0);

    // Previsão Fisio Scarlet vs Real Lançado no período
    let fisioForecastCents = 0;
    let fisioRealCents = 0;
    if (S && state.scarletFisio && (scope === 'all' || scope === 'scarlet')) {
      for (const m of months) {
        const fc = S.resolveFisioCaixaMes(state.scarletFisio, m.year, m.month);
        if (fc && fc.valor > 0) fisioForecastCents += Math.round(fc.valor * 100);
        fisioRealCents += getLaunchedScarletIncomeCents(m.year, m.month);
      }
    }

    // Alívio de parcelas no cartão nos próximos 3 meses
    let finishingSoonCount = 0;
    let finishingSoonMonthlyCents = 0;
    if (F && faturasState && (scope === 'all' || scope === 'faturas')) {
      const firstOpen = F.getFirstOpenMonth(faturasState);
      for (let off = 0; off < 3; off++) {
        for (const it of F.getMonthItems(faturasState, firstOpen + off)) {
          if (F.isItemFinishing(it, firstOpen + off).finishing) {
            finishingSoonCount += 1;
            finishingSoonMonthlyCents += Math.round((Number(it.val) || 0) * 100);
          }
        }
      }
    }

    // Correlações estatísticas e variações mês a mês
    const activeUnifiedMonths = unifiedByMonth.filter((m) => m.total > 0);
    const activeCashflowMonths = byMonth.filter((m) => m.entrou > 0 || m.saiu > 0);
    const pearsonIncomeVsExpense = activeCashflowMonths.length >= 3
      ? C.calcPearsonCorrelation(activeCashflowMonths.map((m) => m.entrou), activeCashflowMonths.map((m) => m.saiu))
      : null;

    const pairedCardExtrato = byMonth.map((m, idx) => ({
      entrou: m.entrou,
      extratoSaiu: m.saiu,
      card: unifiedByMonth[idx] ? unifiedByMonth[idx].faturas : 0,
      totalUnified: unifiedByMonth[idx] ? unifiedByMonth[idx].total : 0
    })).filter((p) => p.card > 0 && p.totalUnified > 0);
    const pearsonCardVsTotal = pairedCardExtrato.length >= 3
      ? C.calcPearsonCorrelation(pairedCardExtrato.map((p) => p.card), pairedCardExtrato.map((p) => p.totalUnified - p.card))
      : null;

    let topCatMomDriver = null;
    if (activeUnifiedMonths.length >= 2) {
      const lastKey = activeUnifiedMonths[activeUnifiedMonths.length - 1].key;
      const prevKey = activeUnifiedMonths[activeUnifiedMonths.length - 2].key;
      const catDelta = new Map();
      for (const it of unifiedExpenses) {
        if (it.monthKey !== lastKey && it.monthKey !== prevKey) continue;
        const cat = it.catObj || { id: 'outros', label: 'Outros' };
        const cur = catDelta.get(cat.id) || { label: cat.label, last: 0, prev: 0 };
        const c = Math.round((Number(it.valBRL) || 0) * 100);
        if (it.monthKey === lastKey) cur.last += c;
        else cur.prev += c;
        catDelta.set(cat.id, cur);
      }
      const drivers = Array.from(catDelta.values())
        .map((d) => ({ ...d, diff: d.last - d.prev }))
        .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
      if (drivers.length && drivers[0].diff !== 0) {
        topCatMomDriver = { ...drivers[0], lastKey, prevKey };
      }
    }

    const avgUnifiedMonthCents = activeUnifiedMonths.length
      ? Math.round(unifiedTotal / activeUnifiedMonths.length)
      : 0;
    const runwayMonths = investTotalCents > 0 && avgUnifiedMonthCents > 0
      ? investTotalCents / avgUnifiedMonthCents
      : 0;

    return {
      scope,
      months,
      transactions,
      byMonth,
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      categories,
      topExpenses,
      owners,
      unifiedExpenses,
      unifiedTotal,
      faturasTotal,
      faturasSimCount,
      faturasSimCents,
      beneficiosTotal,
      extratoUnifiedTotal,
      faturasCount,
      beneficiosCount,
      unifiedCategories,
      unifiedTopExpenses,
      unifiedByMonth,
      paymentBreakdown,
      fixedBillCents,
      variableExtratoCents,
      periodPurchasesCount: periodPurchases.length,
      avgPurchaseCents,
      topMarket,
      topWeekday,
      investTotalCents,
      investedBaseCents,
      investProfitCents,
      goalsPeriodCents,
      fisioForecastCents,
      fisioRealCents,
      finishingSoonCount,
      finishingSoonMonthlyCents,
      pearsonIncomeVsExpense,
      pearsonCardVsTotal,
      topCatMomDriver,
      avgUnifiedMonthCents,
      runwayMonths,
      cardMetaCents: faturasState && faturasState.profile ? Math.round((faturasState.profile.meta || 3000) * 100) : 300000
    };
  }

  function renderReportKpis(data) {
    const host = document.getElementById('relatoriosKpis');
    if (!host) return;
    const monthCount = data.months.length || 1;
    const avgExpense = Math.round(data.unifiedTotal / monthCount);
    const savingsRate = data.totalIncome > 0 ? (data.net / data.totalIncome) * 100 : 0;
    const topCat = data.unifiedCategories[0];
    const topPct = topCat && data.unifiedTotal > 0 ? (topCat.totalCents / data.unifiedTotal) * 100 : 0;
    const baseFaturaLabel = data.faturasCount === 1 ? '1 item' : `${data.faturasCount} itens`;
    const faturaLabel = data.faturasSimCount > 0
      ? (ui.reportIncludeSim ? `${baseFaturaLabel} (c/ ${data.faturasSimCount} simul.)` : `${baseFaturaLabel} · +${data.faturasSimCount} simul. (${C.formatBRL(data.faturasSimCents)})`)
      : baseFaturaLabel;
    const beneficioLabel = data.beneficiosCount === 1 ? '1 compra' : `${data.beneficiosCount} compras`;
    const extraKpi = data.investTotalCents > 0
      ? `<button type="button" class="kpi-card kpi-link green" data-report-nav="investimentos"><div class="kpi-lbl">Patrimônio investido</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.investTotalCents))}</div><div class="kpi-sub">${data.runwayMonths > 0 ? `cobre ~${data.runwayMonths.toFixed(1).replace('.', ',')} meses de gastos` : 'em carteira'}</div></button>`
      : `<button type="button" class="kpi-card kpi-link report-kpi-neutral" data-report-nav="contas"><div class="kpi-lbl">Contas fixas no extrato</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.fixedBillCents))}</div><div class="kpi-sub">${data.totalExpense > 0 ? ((data.fixedBillCents / data.totalExpense) * 100).toFixed(0) + '% do que saiu' : '—'}</div></button>`;
    host.innerHTML = `
      <button type="button" class="kpi-card kpi-link green" data-report-nav="extrato-income"><div class="kpi-lbl">Entrou no extrato</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.totalIncome))}</div><div class="kpi-sub">${data.months.length} meses</div></button>
      <button type="button" class="kpi-card kpi-link red" data-report-nav="extrato-expense"><div class="kpi-lbl">Saiu no extrato</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.totalExpense))}</div><div class="kpi-sub">despesas lançadas</div></button>
      <button type="button" class="kpi-card kpi-link report-kpi-neutral" data-report-nav="faturas"><div class="kpi-lbl">Cartão de crédito</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.faturasTotal))}</div><div class="kpi-sub">${faturaLabel}</div></button>
      <button type="button" class="kpi-card kpi-link report-kpi-neutral" data-report-nav="beneficios"><div class="kpi-lbl">VA &amp; VR</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.beneficiosTotal))}</div><div class="kpi-sub">${beneficioLabel}${data.avgPurchaseCents > 0 ? ` · média ${C.escapeHtml(C.formatBRL(data.avgPurchaseCents))}` : ''}</div></button>
      <button type="button" class="kpi-card kpi-link ${data.net >= 0 ? 'green' : 'red'}" data-report-nav="extrato-all"><div class="kpi-lbl">Saldo do período</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(data.net))}</div><div class="kpi-sub">entradas menos saídas do extrato</div></button>
      <button type="button" class="kpi-card kpi-link yellow" data-report-nav="metas"><div class="kpi-lbl">Taxa de poupança</div><div class="kpi-val">${savingsRate.toFixed(1).replace('.', ',')}%</div><div class="kpi-sub">${data.goalsPeriodCents > 0 ? `+ ${C.escapeHtml(C.formatBRL(data.goalsPeriodCents))} em metas` : 'do que entrou no extrato'}</div></button>
      <button type="button" class="kpi-card kpi-link orange" data-report-nav="gastos-all"><div class="kpi-lbl">Média mensal de gastos</div><div class="kpi-val">${C.escapeHtml(C.formatBRL(avgExpense))}</div><div class="kpi-sub">cartão + VA &amp; VR + extrato</div></button>
      <button type="button" class="kpi-card kpi-link report-kpi-neutral" data-report-nav="gastos-cat" data-report-cat="${C.escapeHtml(topCat ? topCat.id : 'all')}"><div class="kpi-lbl">Maior categoria</div><div class="report-kpi-main">${topCat ? C.escapeHtml(topCat.label) : 'Sem despesas'}</div><div class="kpi-sub">${topCat ? `${C.escapeHtml(C.formatBRL(topCat.totalCents))} · ${topPct.toFixed(0)}%` : '—'}</div></button>
      ${extraKpi}
    `;
  }

  function renderReportCashflow(data) {
    const chartHost = document.getElementById('reportCashflow');
    const tableHost = document.getElementById('reportCashflowTable');
    const titleEl = document.getElementById('reportCashflowTitle');
    if (!chartHost || !tableHost) return;
    const scope = data.scope || ui.reportScope || 'all';
    const isSourceMode = scope === 'faturas' || scope === 'beneficios' || scope === 'va' || scope === 'vr';
    if (titleEl) {
      titleEl.textContent = isSourceMode
        ? `Fluxo mensal · ${REPORT_SCOPE_LABELS[scope] || 'Gastos'}`
        : (scope === 'matheus' || scope === 'scarlet' ? `Fluxo de caixa · ${REPORT_SCOPE_LABELS[scope]}` : 'Fluxo de caixa do extrato');
    }

    if (isSourceMode) {
      const um = data.unifiedByMonth || [];
      if (!data.unifiedExpenses.length) {
        chartHost.innerHTML = `<div class="empty-txt">Sem lançamentos em ${C.escapeHtml(REPORT_SCOPE_LABELS[scope] || 'filtro')} neste período.</div>`;
        tableHost.innerHTML = '';
        return;
      }
      const maxVal = Math.max(1, ...um.map((m) => m.total));
      const groupW = 54;
      const barW = 26;
      const padL = 10;
      const padR = 10;
      const chartH = 120;
      const baseY = 138;
      const width = Math.max(280, padL + um.length * groupW + padR);
      const bars = um.map((m, idx) => {
        const x = padL + idx * groupW + (groupW - barW) / 2;
        const hOut = m.total > 0 ? Math.max(3, Math.round((m.total / maxVal) * chartH)) : 0;
        return `<g><rect x="${x}" y="${baseY - hOut}" width="${barW}" height="${hOut}" rx="4" class="chart-expense" /><text x="${x + barW / 2}" y="${baseY + 18}" text-anchor="middle" font-size="10" class="chart-label">${C.escapeHtml(m.label)}</text></g>`;
      }).join('');
      chartHost.innerHTML = `
        <div class="report-chart-legend"><span><i style="background:var(--red-fg)"></i>${C.escapeHtml(REPORT_SCOPE_LABELS[scope])}</span></div>
        <div class="svg-bars-wrap"><svg width="${width}" height="164" viewBox="0 0 ${width} 164" role="img" aria-label="Gastos mensais filtrados">
          <line x1="${padL}" y1="${baseY}" x2="${width - padR}" y2="${baseY}" class="chart-axis" stroke-width="1" />
          ${bars}
        </svg></div>
      `;
      const rows = um.map((m) => `<tr><td>${C.escapeHtml(m.label)}</td><td>${C.escapeHtml(C.formatBRL(m.total))}</td><td>${m.count}</td></tr>`).join('');
      tableHost.innerHTML = `<div class="report-table-wrap"><table class="calc-table report-table"><thead><tr><th>Mês</th><th>Total gasto</th><th>Itens</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Total</td><td>${C.escapeHtml(C.formatBRL(data.unifiedTotal))}</td><td>${data.unifiedExpenses.length}</td></tr></tfoot></table></div>`;
      return;
    }

    if (!data.transactions.length) {
      chartHost.innerHTML = '<div class="empty-txt">Sem lançamentos no período.</div>';
      tableHost.innerHTML = '';
      return;
    }
    const months = data.byMonth;
    const maxVal = Math.max(1, ...months.map((m) => Math.max(m.entrou, m.saiu)));
    const groupW = 58;
    const barW = 18;
    const gap = 6;
    const padL = 10;
    const padR = 10;
    const chartH = 120;
    const baseY = 138;
    const width = Math.max(300, padL + months.length * groupW + padR);
    const bars = months.map((m, idx) => {
      const x = padL + idx * groupW + (groupW - (barW * 2 + gap)) / 2;
      const hIn = m.entrou > 0 ? Math.max(3, Math.round((m.entrou / maxVal) * chartH)) : 0;
      const hOut = m.saiu > 0 ? Math.max(3, Math.round((m.saiu / maxVal) * chartH)) : 0;
      return `<g><rect x="${x}" y="${baseY - hIn}" width="${barW}" height="${hIn}" rx="3" class="chart-income" /><rect x="${x + barW + gap}" y="${baseY - hOut}" width="${barW}" height="${hOut}" rx="3" class="chart-expense" /><text x="${x + barW + gap / 2}" y="${baseY + 18}" text-anchor="middle" font-size="10" class="chart-label">${C.escapeHtml(m.label)}</text></g>`;
    }).join('');
    chartHost.innerHTML = `
      <div class="report-chart-legend"><span><i style="background:var(--green-fg)"></i>Entrou</span><span><i style="background:var(--red-fg)"></i>Saiu</span></div>
      <div class="svg-bars-wrap"><svg width="${width}" height="164" viewBox="0 0 ${width} 164" role="img" aria-label="Fluxo de caixa por mês">
        <line x1="${padL}" y1="${baseY}" x2="${width - padR}" y2="${baseY}" class="chart-axis" stroke-width="1" />
        ${bars}
      </svg></div>
    `;
    const rows = data.byMonth.map((m) => {
      const rate = m.entrou > 0 ? (m.saldo / m.entrou) * 100 : 0;
      return `<tr><td>${C.escapeHtml(m.label)}</td><td>${C.escapeHtml(C.formatBRL(m.entrou))}</td><td>${C.escapeHtml(C.formatBRL(m.saiu))}</td><td class="${m.saldo < 0 ? 'neg' : ''}">${C.escapeHtml(C.formatBRL(m.saldo))}</td><td>${m.entrou > 0 ? rate.toFixed(0) + '%' : '—'}</td></tr>`;
    }).join('');
    const totalRate = data.totalIncome > 0 ? (data.net / data.totalIncome) * 100 : 0;
    tableHost.innerHTML = `<div class="report-table-wrap"><table class="calc-table report-table"><thead><tr><th>Mês</th><th>Entrou</th><th>Saiu</th><th>Saldo</th><th>Poupança</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Total</td><td>${C.escapeHtml(C.formatBRL(data.totalIncome))}</td><td>${C.escapeHtml(C.formatBRL(data.totalExpense))}</td><td>${C.escapeHtml(C.formatBRL(data.net))}</td><td>${data.totalIncome > 0 ? totalRate.toFixed(0) + '%' : '—'}</td></tr></tfoot></table></div>`;
  }

  function renderReportCategoryRanking(data) {
    const host = document.getElementById('reportCategoryRanking');
    if (!host) return;
    if (!data.unifiedCategories.length) {
      host.innerHTML = '<div class="empty-txt">Sem despesas no período.</div>';
      return;
    }
    const max = data.unifiedCategories[0].totalCents || 1;
    host.innerHTML = '<div class="report-rank-list">' + data.unifiedCategories.slice(0, 8).map((cat) => {
      const pct = data.unifiedTotal > 0 ? (cat.totalCents / data.unifiedTotal) * 100 : 0;
      return `<button type="button" class="report-rank-row report-rank-btn" data-report-nav="gastos-cat" data-report-cat="${C.escapeHtml(cat.id)}">
        <span class="report-rank-label"><span class="dot" style="background:${C.escapeHtml(cat.color)}"></span>${C.escapeHtml(cat.label)}</span>
        <div class="bar-track report-rank-track"><div class="bar-fill" style="width:${Math.max(2, (cat.totalCents / max) * 100).toFixed(1)}%;background:${C.escapeHtml(cat.color)}"></div></div>
        <span class="report-rank-val"><strong>${C.escapeHtml(C.formatBRL(cat.totalCents))}</strong><span>${pct.toFixed(0)}%</span></span>
      </button>`;
    }).join('') + '</div>';
  }

  function renderReportByOwner(data) {
    const host = document.getElementById('reportByOwner');
    if (!host) return;
    const rows = data.owners.map((owner) => `<tr><td>${C.escapeHtml(owner.label)}</td><td>${C.escapeHtml(C.formatBRL(owner.entrou))}</td><td>${C.escapeHtml(C.formatBRL(owner.saiu))}</td><td class="${owner.saldo < 0 ? 'neg' : ''}">${C.escapeHtml(C.formatBRL(owner.saldo))}</td></tr>`).join('');
    host.innerHTML = `<div class="report-table-wrap"><table class="calc-table report-table"><thead><tr><th>Pessoa</th><th>Entrou</th><th>Saiu</th><th>Saldo</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function renderReportTopExpenses(data) {
    const host = document.getElementById('reportTopExpenses');
    if (!host) return;
    if (!data.unifiedTopExpenses.length) {
      host.innerHTML = '<div class="empty-txt">Sem despesas no período.</div>';
      return;
    }
    host.innerHTML = '<div class="tx-list">' + data.unifiedTopExpenses.map((it) => {
      const cat = it.catObj || { label: 'Outros', color: '#455A64' };
      const cents = Math.round((Number(it.valBRL) || 0) * 100);
      const dateLabel = it.sourceType === 'faturas'
        ? (F && it.monthKey ? F.getMonthName(F.monthKeyToMIdx(it.monthKey)) : String(it.monthKey || ''))
        : (it.date ? C.formatDateBR(it.date) : String(it.monthKey || ''));
      return `
        <button type="button" class="tx-row report-item-btn" data-report-expense="${C.escapeHtml(it.sourceType)}" data-expense-month="${C.escapeHtml(it.monthKey || '')}" data-expense-midx="${C.escapeHtml(String(it.mIdx || ''))}">
          <div class="tx-main">
            <div class="tx-desc">${C.escapeHtml(cleanUiText(it.desc || cat.label))}</div>
            <div class="tx-meta"><span class="cat-tag"><span class="dot" style="background:${C.escapeHtml(cat.color)}"></span>${C.escapeHtml(cat.label)}</span>${it.methodLabel ? `<span class="owner-tag">${C.escapeHtml(it.methodLabel)}</span>` : ''}<span>${C.escapeHtml(dateLabel)}</span></div>
          </div>
          <div class="tx-right"><div class="tx-amt">${C.escapeHtml(C.formatBRL(cents))}</div></div>
        </button>`;
    }).join('') + '</div>';
  }

  function renderReportProjection() {
    const host = document.getElementById('reportProjection');
    if (!host) return;
    const today = new Date();
    const activePeriod = getActivePeriod(today);
    const year = activePeriod.year;
    const month = activePeriod.month;
    const monthKey = C.getMonthKey(year, month);
    const scope = ui.reportScope || 'all';
    const f = F ? F.ensureFaturasState(state) : null;
    const allUnified = f ? filterUnifiedByReportScope(getUnifiedExpenses(f), scope) : [];
    const sumCentsForMonth = (key) => allUnified
      .filter((it) => it.monthKey === key)
      .reduce((sum, it) => sum + Math.round((Number(it.valBRL) || 0) * 100), 0);
    const spent = sumCentsForMonth(monthKey);
    const totalDays = Math.max(1, activePeriod.totalDays || new Date(year, month + 1, 0).getDate());
    const todayISO = C.localDateISO(today);
    const elapsedDays = Math.min(totalDays, Math.max(1, C.diffDaysISO(activePeriod.startISO, todayISO) + 1));
    const projection = Math.round((spent / elapsedDays) * totalDays);
    const prevDate = new Date(year, month - 1, 1);
    const prevKey = C.getMonthKey(prevDate.getFullYear(), prevDate.getMonth());
    const prevSpent = sumCentsForMonth(prevKey);
    const diff = prevSpent > 0 ? ((projection - prevSpent) / prevSpent) * 100 : null;
    const daysLeft = Math.max(0, totalDays - elapsedDays);
    const scopeSubtitle = scope === 'all' ? 'Cartão de crédito + VA & VR + extrato' : `Filtro ativo: ${REPORT_SCOPE_LABELS[scope] || scope}`;
    const projHeading = activePeriod.rule && activePeriod.rule.mode !== 'calendar_end'
      ? `Projeção até o encerramento de ${C.MONTHS[month].name} (${C.formatDateBR(activePeriod.closeDateISO)})`
      : `Projeção até o fim de ${C.MONTHS[month].name}`;
    host.innerHTML = `
      <div class="report-projection-hero">
        <div class="page-sub" style="margin:0;">${C.escapeHtml(projHeading)}</div>
        <div class="report-projection-value serif">${C.escapeHtml(C.formatBRL(projection))}</div>
        <div class="page-sub" style="margin:0;">${daysLeft} ${daysLeft === 1 ? 'dia restante' : 'dias restantes'} · média diária ${C.escapeHtml(C.formatBRL(Math.round(spent / elapsedDays)))}</div>
        <div class="page-sub" style="margin:4px 0 0;">${C.escapeHtml(scopeSubtitle)}</div>
      </div>
      <div class="report-projection-row"><span>Gasto até agora</span><strong>${C.escapeHtml(C.formatBRL(spent))}</strong></div>
      <div class="report-projection-row"><span>Mês anterior</span><strong>${C.escapeHtml(C.formatBRL(prevSpent))}</strong></div>
      ${diff !== null ? `<div class="report-projection-note">${diff >= 0 ? 'Tendência de alta' : 'Tendência de queda'} de ${Math.abs(diff).toFixed(0)}% em relação ao mês anterior</div>` : '<div class="page-sub" style="margin:0;">Sem base do mês anterior para comparar.</div>'}
    `;
  }

  function renderReportPaymentBreakdown(data) {
    const host = document.getElementById('reportPaymentBreakdown');
    if (!host) return;
    if (!data.paymentBreakdown.length) {
      host.innerHTML = '<div class="empty-txt">Sem despesas lançadas para agrupar por meio de pagamento.</div>';
      return;
    }
    const max = data.paymentBreakdown[0].totalCents || 1;
    const total = data.paymentBreakdown.reduce((s, x) => s + x.totalCents, 0) || 1;
    host.innerHTML = '<div class="report-rank-list">' + data.paymentBreakdown.map((item) => {
      const pct = (item.totalCents / total) * 100;
      const qtyTxt = item.count === 1 ? '1 lançamento' : `${item.count} lançamentos`;
      const navAttrs = item.label === 'Cartão de Crédito'
        ? 'data-report-nav="faturas"'
        : item.label === 'VA & VR'
          ? 'data-report-nav="beneficios"'
          : item.label === 'Conta fixa'
            ? 'data-report-nav="contas"'
            : `data-report-nav="gastos-method" data-report-method="${C.escapeHtml(item.label)}"`;
      return `<button type="button" class="report-rank-row report-rank-btn" ${navAttrs}>
        <span class="report-rank-label">${C.escapeHtml(item.label)} <span class="page-sub" style="margin:0;">(${qtyTxt})</span></span>
        <div class="bar-track report-rank-track"><div class="bar-fill" style="width:${Math.max(3, (item.totalCents / max) * 100).toFixed(1)}%;background:var(--accent)"></div></div>
        <span class="report-rank-val"><strong>${C.escapeHtml(C.formatBRL(item.totalCents))}</strong><span>${pct.toFixed(0)}%</span></span>
      </button>`;
    }).join('') + '</div>';
  }

  function renderReportCorrelations(data) {
    const host = document.getElementById('reportCorrelations');
    if (!host) return;
    const cards = [];

    if (data.totalIncome > 0 && data.faturasTotal > 0) {
      const pct = (data.faturasTotal / data.totalIncome) * 100;
      const tone = pct > 45 ? 'over' : (pct > 30 ? 'warn' : 'ok');
      cards.push({
        nav: 'faturas',
        title: 'Renda × Cartão de crédito',
        badge: `${pct.toFixed(0)}% da renda`,
        tone,
        desc: `O cartão somou ${C.formatBRL(data.faturasTotal)} diante de ${C.formatBRL(data.totalIncome)} recebidos no extrato.${data.cardMetaCents > 0 ? ` Média mensal no cartão vs meta (${C.formatBRL(data.cardMetaCents)}): ${((data.faturasTotal / Math.max(1, data.months.length)) / data.cardMetaCents * 100).toFixed(0)}%.` : ''}`
      });
    }

    if (data.totalExpense > 0) {
      const fixPct = (data.fixedBillCents / data.totalExpense) * 100;
      cards.push({
        nav: 'contas',
        title: 'Custo fixo × Gastos avulsos',
        badge: `${fixPct.toFixed(0)}% fixo`,
        tone: fixPct > 65 ? 'warn' : 'ok',
        desc: `Contas fixas pagas somaram ${C.formatBRL(data.fixedBillCents)} contra ${C.formatBRL(data.variableExtratoCents)} em despesas variáveis do extrato.`
      });
    }

    if (data.fisioForecastCents > 0 || data.fisioRealCents > 0) {
      const pct = data.fisioForecastCents > 0 ? (data.fisioRealCents / data.fisioForecastCents) * 100 : 0;
      cards.push({
        nav: 'extrato-income',
        title: 'Fisio Scarlet · Previsto × Real',
        badge: data.fisioForecastCents > 0 ? `${pct.toFixed(0)}% confirmado` : 'Somente manual',
        tone: data.fisioRealCents > 0 ? 'ok' : 'warn',
        desc: `Previsão vinda do app da Scarlet: ${C.formatBRL(data.fisioForecastCents)}. Recebido e lançado manualmente no extrato: ${C.formatBRL(data.fisioRealCents)}.`
      });
    }

    if (data.topMarket) {
      cards.push({
        nav: 'beneficios',
        title: 'Mercado dominante (VA/VR & Notas)',
        badge: `${data.topMarket.count}x`,
        tone: 'none',
        desc: `${data.topMarket.name} concentra ${C.formatBRL(data.topMarket.totalCents)} no período (ticket médio geral de ${C.formatBRL(data.avgPurchaseCents)} por compra).`
      });
    }

    if (data.pearsonIncomeVsExpense !== null) {
      const r = data.pearsonIncomeVsExpense;
      const lbl = r >= 0.5 ? 'Forte ligação positiva' : (r <= -0.35 ? 'Compensação inversa' : 'Independentes');
      cards.push({
        nav: 'extrato-expense',
        title: 'Correlação Renda × Gasto mensal',
        badge: `r = ${r.toFixed(2).replace('.', ',')}`,
        tone: r >= 0.65 ? 'warn' : 'ok',
        desc: r >= 0.5
          ? `${lbl}: quando entra mais dinheiro no mês, os gastos do extrato sobem juntos (atenção à inflação de estilo de vida).`
          : (r <= -0.35
            ? `${lbl}: meses de menor renda tiveram maior gasto ou os meses mais fortes ampliaram a sobra.`
            : `${lbl}: seus gastos mensais no extrato seguem estáveis, sem disparar quando a renda varia.`)
      });
    }

    if (data.pearsonCardVsTotal !== null) {
      const r = data.pearsonCardVsTotal;
      cards.push({
        nav: 'gastos-all',
        title: 'Correlação Cartão × Débito/PIX',
        badge: `r = ${r.toFixed(2).replace('.', ',')}`,
        tone: 'none',
        desc: r >= 0.45
          ? 'Meses com fatura mais alta também tiveram mais gastos no débito/PIX e VA/VR.'
          : (r <= -0.35
            ? 'Quando a fatura do cartão sobe, vocês compensam segurando os gastos à vista (e vice-versa).'
            : 'Os gastos no cartão variam de forma independente das compras no débito/PIX e VA/VR.')
      });
    }

    if (data.investTotalCents > 0 && data.avgUnifiedMonthCents > 0) {
      cards.push({
        nav: 'investimentos',
        title: 'Fôlego da carteira (Investimentos)',
        badge: `${data.runwayMonths.toFixed(1).replace('.', ',')} meses`,
        tone: data.runwayMonths >= 6 ? 'ok' : 'warn',
        desc: `Seus ${C.formatBRL(data.investTotalCents)} (${data.investProfitCents >= 0 ? '+' : '−'}${C.formatBRL(Math.abs(data.investProfitCents))} de resultado) cobrem cerca de ${data.runwayMonths.toFixed(1).replace('.', ',')} meses no ritmo atual de gastos (${C.formatBRL(data.avgUnifiedMonthCents)}/mês).`
      });
    }

    if (!cards.length) {
      host.innerHTML = '<div class="empty-txt">Lance receitas, despesas, notas ou sincronize cartões para ver correlações automáticas.</div>';
      return;
    }

    host.innerHTML = '<div class="corr-list">' + cards.map((c) => `
      <button type="button" class="corr-item corr-link" data-report-nav="${C.escapeHtml(c.nav)}">
        <div class="corr-head">
          <span>${C.escapeHtml(c.title)}</span>
          <span class="status-badge ${c.tone}">${C.escapeHtml(c.badge)}</span>
        </div>
        <div class="corr-desc">${C.escapeHtml(c.desc)}</div>
      </button>
    `).join('') + '</div>';
  }

  function renderReportInsights(data) {
    const host = document.getElementById('reportInsights');
    if (!host) return;
    const lines = [];
    if (!data.transactions.length && !data.unifiedExpenses.length) {
      lines.push('Sem lançamentos no período selecionado.');
    }
    if (data.unifiedCategories.length >= 2 && data.unifiedTotal > 0) {
      const top2 = data.unifiedCategories[0].totalCents + data.unifiedCategories[1].totalCents;
      const pct2 = (top2 / data.unifiedTotal) * 100;
      lines.push(`Concentração (80/20): as 2 maiores categorias (${data.unifiedCategories[0].label} e ${data.unifiedCategories[1].label}) somam ${pct2.toFixed(0)}% de todos os gastos (${C.formatBRL(top2)}).`);
    } else if (data.unifiedCategories.length === 1 && data.unifiedTotal > 0) {
      lines.push(`Maior categoria do período: ${data.unifiedCategories[0].label} (${C.formatBRL(data.unifiedCategories[0].totalCents)}).`);
    }
    if (data.totalIncome > 0) {
      const rate = (data.net / data.totalIncome) * 100;
      const totalCommitPct = ((data.totalExpense + data.faturasTotal) / data.totalIncome) * 100;
      lines.push(`Saldo do extrato: ${data.net >= 0 ? `poupança de ${rate.toFixed(0)}% (${C.formatBRL(data.net)})` : `déficit de ${C.formatBRL(Math.abs(data.net))}`}; somando faturas de cartão ao extrato, o comprometimento sobre a renda é de ${totalCommitPct.toFixed(0)}%.`);
    }
    const activeUnifiedMonths = data.unifiedByMonth.filter((m) => m.total > 0);
    if (activeUnifiedMonths.length >= 2) {
      const last = activeUnifiedMonths[activeUnifiedMonths.length - 1];
      const prev = activeUnifiedMonths[activeUnifiedMonths.length - 2];
      const diff = ((last.total - prev.total) / prev.total) * 100;
      const driverTxt = data.topCatMomDriver
        ? ` — principal motor: ${data.topCatMomDriver.label} (${data.topCatMomDriver.diff >= 0 ? '+' : '−'}${C.formatBRL(Math.abs(data.topCatMomDriver.diff))})`
        : '';
      lines.push(`Comparativo mensal: em ${last.fullLabel}, os gastos ${diff >= 0 ? 'subiram' : 'caíram'} ${Math.abs(diff).toFixed(0)}% frente a ${prev.fullLabel}${driverTxt}.`);
    }
    if (data.finishingSoonCount > 0) {
      lines.push(`Alívio próximo no cartão: ${data.finishingSoonCount} ${data.finishingSoonCount === 1 ? 'parcela termina' : 'parcelas terminam'} nos próximos 3 meses (🏁), liberando ${C.formatBRL(data.finishingSoonMonthlyCents)}/mês.`);
    }
    if (data.topWeekday) {
      lines.push(`Dia de maior gasto no extrato e notas: ${data.topWeekday.name} (${C.formatBRL(data.topWeekday.totalCents)} acumulados no período).`);
    }
    if (data.pearsonIncomeVsExpense !== null) {
      const r = data.pearsonIncomeVsExpense;
      lines.push(r >= 0.5
        ? `Correlação renda × gasto (r = ${r.toFixed(2).replace('.', ',')}): seus gastos tendem a acompanhar as altas de renda; definir um teto antes do salário cair ajuda a preservar a sobra.`
        : `Correlação renda × gasto (r = ${r.toFixed(2).replace('.', ',')}): o padrão de despesas está descolado das variações de receita — bom sinal de previsibilidade.`);
    }
    if (data.unifiedTopExpenses.length) {
      const top = data.unifiedTopExpenses[0];
      const month = data.months.find((m) => m.key === top.monthKey);
      lines.push(`Maior gasto isolado: ${cleanUiText(top.desc)} (${C.formatBRL(Math.round((Number(top.valBRL) || 0) * 100))}) em ${month ? month.fullLabel : top.monthKey}.`);
    }
    if (!lines.length) lines.push('Ainda não há dados suficientes para gerar insights.');
    host.innerHTML = `<ul class="report-insights">${lines.map((line) => `<li>${C.escapeHtml(line)}</li>`).join('')}</ul>`;
  }

  function renderRelatoriosView() {
    if (!F) return;
    const f = F.ensureFaturasState(state);
    const months = reportMonthList();
    const labelEl = document.getElementById('relatoriosPeriodLabel');
    const scopeSuffix = ui.reportScope !== 'all' ? ` · Filtro: ${REPORT_SCOPE_LABELS[ui.reportScope] || ui.reportScope}` : '';
    if (labelEl) {
      if (!months.length) {
        labelEl.textContent = '';
      } else if (ui.reportMonths === 'ytd') {
        labelEl.textContent = `Neste ano (${ui.year}): ${months[0].periodLabel} a ${months[months.length - 1].periodLabel} · ${months.length} ${months.length === 1 ? 'mês' : 'meses'}${scopeSuffix}`;
      } else if (Number(ui.reportMonths) === 1) {
        labelEl.textContent = `Mês atual: ${months[0].fullLabel}${scopeSuffix}`;
      } else if (months.length < Number(ui.reportMonths)) {
        labelEl.textContent = `Mostrando ${months.length} ${months.length === 1 ? 'mês' : 'meses'} com dados (janela de ${ui.reportMonths}m): ${months[0].periodLabel} a ${months[months.length - 1].periodLabel}${scopeSuffix}`;
      } else {
        labelEl.textContent = `Período do relatório: ${months[0].periodLabel} a ${months[months.length - 1].periodLabel} · ${months.length} meses${scopeSuffix}`;
      }
    }
    document.querySelectorAll('[data-report-months]').forEach((btn) => {
      btn.classList.toggle('active', String(btn.dataset.reportMonths) === String(ui.reportMonths));
    });
    const filterBar = document.getElementById('reportGlobalFilterBar');
    if (filterBar) filterBar.classList.toggle('hidden', !ui.reportGlobalFiltersOpen);
    const filterBtn = document.getElementById('btnToggleReportFilters');
    if (filterBtn) {
      const base = ui.reportGlobalFiltersOpen ? 'Ocultar filtros' : 'Mostrar filtros';
      filterBtn.textContent = ui.reportScope !== 'all' ? `${base} (${REPORT_SCOPE_LABELS[ui.reportScope] || ui.reportScope})` : base;
      filterBtn.classList.toggle('active', ui.reportScope !== 'all' || ui.reportIncludeSim);
    }
    const simChk = document.getElementById('chkReportIncludeSim');
    if (simChk) simChk.checked = Boolean(ui.reportIncludeSim);
    document.querySelectorAll('[data-report-scope]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.reportScope === ui.reportScope);
    });
    const data = collectReportData();
    const reportUncatBanner = document.getElementById('reportUncatBanner');
    if (reportUncatBanner) {
      const uncatInPeriod = (data.unifiedExpenses || []).filter((it) => it.uncategorized);
      if (uncatInPeriod.length) {
        const preview = uncatInPeriod.slice(0, 4).map((it) => `
          <button type="button" class="budget-uncat-item" data-open-gasto-cat="${C.escapeHtml(it.sourceType)}" data-cat-id="${C.escapeHtml(it.sourceId || '')}" data-cat-desc="${C.escapeHtml(it.desc)}" data-cat-scope="${C.escapeHtml(it.scopeKey || '')}">
            <span><strong>${C.escapeHtml(cleanUiText(it.desc))}</strong> · <span style="color:var(--muted);">${C.escapeHtml(it.methodLabel)}</span></span>
            <span><strong>${C.escapeHtml(formatBRLNumber(it.valBRL))}</strong> · Escolher ▾</span>
          </button>
        `).join('');
        reportUncatBanner.innerHTML = `
          <div class="budget-uncat-head">
            <span>⚠️ ${uncatInPeriod.length} ${uncatInPeriod.length === 1 ? 'lançamento sem categoria neste período' : 'lançamentos sem categoria neste período'}</span>
            <button type="button" class="btn-sm" data-jump-gastos-uncat="1">Ver todos em Categorização ▾</button>
          </div>
          <div class="budget-uncat-list">${preview}</div>
        `;
        reportUncatBanner.classList.remove('hidden');
      } else {
        reportUncatBanner.innerHTML = '';
        reportUncatBanner.classList.add('hidden');
      }
    }
    renderReportKpis(data);
    renderReportCashflow(data);
    renderReportProjection();
    renderReportCategoryRanking(data);
    renderReportByOwner(data);
    renderReportTopExpenses(data);
    renderReportPaymentBreakdown(data);
    renderReportCorrelations(data);
    renderReportInsights(data);
    applyGastosFiltersVisibility();
    renderGastosCategorization(f);
  }

  function applyGastosFiltersVisibility() {
    const layout = document.getElementById('gastosReportsLayout');
    if (layout) layout.classList.toggle('filters-collapsed', Boolean(ui.gastosFiltersCollapsed));
    const btn = document.getElementById('btnGastosFiltersToggle');
    if (btn) btn.textContent = ui.gastosFiltersCollapsed ? 'Mostrar filtros' : 'Recolher filtros';
  }

  function renderGastosCategorization(f) {
    const allItems = filterUnifiedByReportScope(getUnifiedExpenses(f, { includeSim: ui.reportIncludeSim }), ui.reportScope || 'all');
    const monthsMap = new Map();
    allItems.forEach((it) => {
      if (!it.monthKey) return;
      const mIdx = F.monthKeyToMIdx(it.monthKey);
      monthsMap.set(it.monthKey, F.getMonthName(mIdx));
    });
    const mKeys = Array.from(monthsMap.keys()).sort().reverse();
    const mSel = document.getElementById('gastosMonthSelect');
    const prevM = ui.gastosMonth;
    mSel.innerHTML = '<option value="all">Todos os meses</option>' + mKeys.map((mk) =>
      `<option value="${mk}"${mk === prevM ? ' selected' : ''}>${C.escapeHtml(monthsMap.get(mk))}</option>`
    ).join('');
    ui.gastosMonth = mSel.value || 'all';
    rebuildChipSelect(mSel);

    const allCats = C.getCategories(state, 'expense');
    const cSel = document.getElementById('gastosCatSelect');
    const prevC = ui.gastosCat;
    cSel.innerHTML = '<option value="all">Todas as categorias</option>' + allCats.map((c) =>
      `<option value="${c.id}"${c.id === prevC ? ' selected' : ''}>${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label)}</option>`
    ).join('');
    ui.gastosCat = cSel.value || 'all';
    rebuildChipSelect(cSel);

    const onlyUncatChk = document.getElementById('chkGastosOnlyUncat');
    if (onlyUncatChk) onlyUncatChk.checked = Boolean(ui.gastosOnlyUncat);

    const q = ui.gastosSearch.trim().toLowerCase();
    const baseFiltered = allItems.filter((it) => {
      if (ui.gastosOrigin !== 'all' && it.origin !== ui.gastosOrigin) return false;
      if (ui.gastosMonth !== 'all' && it.monthKey !== ui.gastosMonth) return false;
      if (q && !it.desc.toLowerCase().includes(q) && !it.methodLabel.toLowerCase().includes(q)) return false;
      return true;
    });
    const uncatBase = baseFiltered.filter((it) => it.uncategorized);
    const uncatAll = allItems.filter((it) => it.uncategorized);
    const filtered = baseFiltered.filter((it) => {
      if (ui.gastosCat !== 'all' && it.catObj.id !== ui.gastosCat) return false;
      if (ui.gastosOnlyUncat && !it.uncategorized) return false;
      return true;
    }).sort((a, b) => b.valBRL - a.valBRL);

    const gastosUncatEl = document.getElementById('gastosUncatBanner');
    if (gastosUncatEl) {
      if (uncatBase.length > 0) {
        const preview = uncatBase.slice(0, 5).map((it) => `
          <button type="button" class="budget-uncat-item" data-open-gasto-cat="${C.escapeHtml(it.sourceType)}" data-cat-id="${C.escapeHtml(it.sourceId || '')}" data-cat-desc="${C.escapeHtml(it.desc)}" data-cat-scope="${C.escapeHtml(it.scopeKey || '')}">
            <span><strong>${C.escapeHtml(cleanUiText(it.desc))}</strong> · <span style="color:var(--muted);">${C.escapeHtml(it.methodLabel)} (${C.escapeHtml(it.monthKey)})</span></span>
            <span><strong>${C.escapeHtml(formatBRLNumber(it.valBRL))}</strong> · Escolher ▾</span>
          </button>
        `).join('');
        gastosUncatEl.innerHTML = `
          <div class="budget-uncat-head">
            <span>⚠️ ${uncatBase.length} ${uncatBase.length === 1 ? 'item sem categoria definida neste filtro' : 'itens sem categoria definida neste filtro'}</span>
            <button type="button" class="btn-sm" data-toggle-gastos-uncat="scope">${ui.gastosOnlyUncat ? 'Mostrar todos' : `Filtrar sem categoria (${uncatBase.length})`}</button>
          </div>
          <div class="budget-uncat-list">${preview}</div>
          ${uncatBase.length > 5 ? `<div class="page-sub" style="margin:6px 0 0;color:inherit;">Mostrando 5 de ${uncatBase.length}. Use "Filtrar sem categoria" para listar todos.</div>` : ''}
        `;
        gastosUncatEl.style.marginBottom = '12px';
        gastosUncatEl.classList.remove('hidden');
      } else if (uncatAll.length > 0) {
        gastosUncatEl.innerHTML = `
          <div class="budget-uncat-head" style="margin-bottom:0;">
            <span>ℹ️ Nenhum item sem categoria neste filtro, mas há <strong>${uncatAll.length}</strong> em outros meses ou meios.</span>
            <button type="button" class="btn-sm" data-toggle-gastos-uncat="all">Ver todos sem categoria (${uncatAll.length})</button>
          </div>
        `;
        gastosUncatEl.style.marginBottom = '12px';
        gastosUncatEl.classList.remove('hidden');
      } else {
        gastosUncatEl.innerHTML = '';
        gastosUncatEl.classList.add('hidden');
      }
    }

    const catTotals = new Map();
    const monthlyTotals = new Map();
    let grandTotal = 0;
    let filteredTotal = 0;
    baseFiltered.forEach((it) => {
      grandTotal += it.valBRL;
      catTotals.set(it.catObj.id, (catTotals.get(it.catObj.id) || 0) + it.valBRL);
    });
    filtered.forEach((it) => { filteredTotal += it.valBRL; });
    allItems.forEach((it) => {
      if (ui.gastosOrigin !== 'all' && it.origin !== ui.gastosOrigin) return;
      if (!it.monthKey) return;
      monthlyTotals.set(it.monthKey, (monthlyTotals.get(it.monthKey) || 0) + it.valBRL);
    });

    // Donut SVG + legenda por categoria. O gráfico mostra o todo; clicar filtra os itens.
    const r = 52;
    const circ = 2 * Math.PI * r;
    let off = 0;
    const selectedCatId = ui.gastosCat !== 'all' ? ui.gastosCat : '';
    const catList = Array.from(catTotals.entries())
      .map(([id, val]) => {
        const info = C.getCategoryInfo('expense', id, state);
        return { ...info, emoji: info.emoji || '🏷️', val };
      })
      .sort((a, b) => b.val - a.val);

    const slices = grandTotal > 0 ? catList.map((c) => {
      const len = (c.val / grandTotal) * circ;
      const isSelected = selectedCatId && c.id === selectedCatId;
      const opacity = selectedCatId && !isSelected ? 0.22 : 1;
      const svg = `<circle class="donut-slice${isSelected ? ' active' : ''}" cx="72" cy="72" r="${r}" fill="none" stroke="${c.color}" stroke-width="${isSelected ? 26 : 22}" opacity="${opacity}" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 72 72)" data-gastos-cat-filter="${C.escapeHtml(c.id)}"><title>${C.escapeHtml(c.label)}</title></circle>`;
      off += len;
      return svg;
    }).join('') : '';

    const legendHtml = catList.map((c) => {
      const pct = grandTotal > 0 ? ((c.val / grandTotal) * 100).toFixed(0) : '0';
      const active = selectedCatId === c.id;
      return `<button type="button" class="legend-row legend-filter${active ? ' active' : ''}" data-gastos-cat-filter="${C.escapeHtml(c.id)}"><span class="legend-left"><span class="dot" style="background:${c.color}"></span><span>${C.escapeHtml(c.emoji)} ${C.escapeHtml(c.label)}</span></span><span><strong>${C.escapeHtml(formatBRLNumber(c.val))}</strong> · ${pct}%</span></button>`;
    }).join('');

    // Barras mensais clicáveis para filtrar por mês.
    const recentMonths = Array.from(monthlyTotals.keys()).sort().slice(-10);
    const maxMonthVal = Math.max(1, ...recentMonths.map((mk) => monthlyTotals.get(mk) || 0));
    const barW = 28;
    const gap = 12;
    const svgW = Math.max(260, recentMonths.length * (barW + gap) + 16);
    const selectedMonthKey = ui.gastosMonth !== 'all' ? ui.gastosMonth : '';
    const barsSvg = recentMonths.length ? `
      <div class="svg-bars-wrap">
        <svg width="${svgW}" height="106" viewBox="0 0 ${svgW} 106" role="img" aria-label="Evolução mensal">
          ${recentMonths.map((mk, idx) => {
            const val = monthlyTotals.get(mk) || 0;
            const h = Math.max(4, Math.round((val / maxMonthVal) * 64));
            const x = 8 + idx * (barW + gap);
            const y = 78 - h;
            const lbl = mk.slice(5) + '/' + mk.slice(2, 4);
            const active = selectedMonthKey === mk;
            const opacity = selectedMonthKey && !active ? 0.3 : 1;
            return `<g class="report-month-click" data-gastos-month-filter="${mk}" opacity="${opacity}"><rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" class="chart-bar${active ? ' chart-bar-active' : ''}" /><text x="${x + barW / 2}" y="95" text-anchor="middle" font-size="9.5" class="chart-label${active ? ' chart-label-active' : ''}">${C.escapeHtml(lbl)}</text></g>`;
          }).join('')}
        </svg>
      </div>
    ` : '';

    document.getElementById('gastosChartsBox').innerHTML = baseFiltered.length ? `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 144 144" role="img" aria-label="Gastos por categoria. Clique em uma fatia para filtrar">
          <circle cx="72" cy="72" r="${r}" fill="none" class="chart-ring" stroke-width="22" />
          ${slices}
          <text x="72" y="69" text-anchor="middle" font-size="10.5" class="chart-muted">Total</text>
          <text x="72" y="85" text-anchor="middle" font-size="12" font-weight="700" class="chart-text">${C.escapeHtml(formatBRLNumber(grandTotal))}</text>
        </svg>
        <div class="legend-list">${legendHtml}</div>
      </div>
      ${barsSvg}
    ` : '<div class="empty-txt">Nenhum gasto neste filtro.</div>';

    document.getElementById('gastosCountLabel').textContent = String(filtered.length);
    document.getElementById('gastosTotalLabel').textContent = formatBRLNumber(filteredTotal);
    document.getElementById('gastosItemsList').innerHTML = filtered.length ? '<div class="tx-list">' + filtered.slice(0, 120).map((it) => `
      <div class="tx-row">
        <div class="tx-main">
          <div class="tx-desc">${C.escapeHtml(cleanUiText(it.desc))}</div>
          <div class="tx-meta">
            <span class="owner-tag">${C.escapeHtml(it.methodLabel)}</span>
            <span>${C.escapeHtml(it.monthKey)}</span>
            ${it.uncategorized ? '<span class="status-badge warn">Sem categoria</span>' : ''}
            <button type="button" class="cat-chip" data-open-gasto-cat="${C.escapeHtml(it.sourceType)}" data-cat-id="${C.escapeHtml(it.sourceId)}" data-cat-desc="${C.escapeHtml(it.desc)}" data-cat-scope="${C.escapeHtml(it.scopeKey)}" style="${categoryChipStyle(it.catObj.color)}">${C.escapeHtml(it.catObj.emoji)} ${C.escapeHtml(it.catObj.label)}${it.uncategorized ? ' (padrão)' : ''} ▾</button>
          </div>
        </div>
        <div class="tx-right">
          <div class="tx-amt">${C.escapeHtml(formatBRLNumber(it.valBRL))}</div>
        </div>
      </div>
    `).join('') + '</div>' : '<div class="empty-txt">Nenhum item encontrado.</div>';
  }

  function getLaunchedScarletIncomeCents(year, monthIdx) {
    const mk = C.getMonthKey(year, monthIdx);
    return (state.transactions || [])
      .filter((tx) => tx.type === 'income' && tx.category === 'fisio_scarlet' && String(tx.date || '').slice(0, 7) === mk)
      .reduce((s, tx) => s + (tx.amountCents || 0), 0);
  }

  function renderScarletFisioCard() {
    const card = document.getElementById('scarletFisioCard');
    if (!card || !S) return;
    if (ui.ownerFilter === 'matheus') {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const res = S.resolveFisioCaixaMes(state.scarletFisio, ui.year, ui.month);
    const monthLabel = `${C.MONTHS[ui.month].short}/${ui.year}`;
    document.getElementById('scarletFisioSub').textContent =
      `Atendimentos de ${res.prevLabel || 'm\u00eas anterior'} entram em ${monthLabel}. O valor real \u00e9 lan\u00e7ado por voc\u00eas.`;

    const syncBtn = document.getElementById('btnSyncFisioHome');
    syncBtn.disabled = ui.fisioSyncing;
    syncBtn.textContent = ui.fisioSyncing ? 'Atualizando\u2026' : '\u21bb Atualizar';

    const launchedCents = getLaunchedScarletIncomeCents(ui.year, ui.month);
    const errHtml = ui.fisioError
      ? `<div class="status-msg err" style="margin:0 0 8px;">${C.escapeHtml(ui.fisioError)}</div>`
      : '';
    const realRow = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--line-soft);">
        <span style="font-size:13px;">Real lan\u00e7ado em ${C.escapeHtml(monthLabel)}: <strong>${C.escapeHtml(C.formatBRL(launchedCents))}</strong></span>
        <span class="status-badge ${launchedCents > 0 ? 'ok' : 'warn'}">${launchedCents > 0 ? 'Lan\u00e7ado' : 'Falta lan\u00e7ar'}</span>
      </div>`;

    const box = document.getElementById('scarletFisioBox');
    if (!state.scarletFisio) {
      box.innerHTML = `
        ${errHtml}
        <div class="empty-txt" style="padding:4px 0 8px;">Conecte o App Fisio da Scarlet em Configurações para ver a previs\u00e3o de ${C.escapeHtml(res.prevLabel || 'm\u00eas anterior')}.</div>
        <button type="button" class="btn-sm" data-go-fisio-cfg="1" style="margin-bottom:8px;">Configurar conex\u00e3o</button>
        ${realRow}`;
      return;
    }

    const fonteLabel = {
      real_fechado: 'M\u00eas fechado',
      real_mais_previsto: 'Realizado + agenda',
      real_parcial: 'Realizado at\u00e9 agora',
      agenda_futura: 'Agenda futura',
      projecao_recorrente: 'Proje\u00e7\u00e3o da carteira',
      sem_dados: 'Sem atendimentos'
    }[res.fonte] || 'Sem atendimentos';
    const det = res.detalhe;
    const updatedStr = state.scarletFisio.atualizadoEm
      ? new Date(state.scarletFisio.atualizadoEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      : '';

    box.innerHTML = `
      ${errHtml}
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div>
          <span class="pill-forecast">Previsto \u00b7 ${C.escapeHtml(res.prevLabel)}</span>
          <strong class="serif" style="font-size:22px;margin-left:6px;">${C.escapeHtml(formatBRLNumber(res.valor))}</strong>
        </div>
        <span class="page-sub" style="margin:0;">${C.escapeHtml(fonteLabel)}</span>
      </div>
      <div class="page-sub" style="margin:0 0 8px;">
        Realizado ${C.escapeHtml(formatBRLNumber(det.realizado))} \u00b7
        A receber ${C.escapeHtml(formatBRLNumber(det.aReceber))} \u00b7
        Agendado ${C.escapeHtml(formatBRLNumber(det.previsto))} \u00b7
        ${det.sessoes} sess\u00f5es${updatedStr ? ` \u00b7 sincronizado ${C.escapeHtml(updatedStr)}` : ''}
      </div>
      ${realRow}`;
  }

  async function requestFisioData(url, token) {
    try {
      const sep = url.includes('?') ? '&' : '?';
      const resGet = await fetch(`${url}${sep}token=${encodeURIComponent(token)}&_t=${Date.now()}`, {
        method: 'GET',
        mode: 'cors',
        redirect: 'follow',
        cache: 'no-store'
      });
      if (resGet.ok) {
        const j = await resGet.json();
        if (j) return j;
      }
    } catch {
      // Fallback para POST caso o GET falhe
    }
    try {
      const resPost = await fetch(url, {
        method: 'POST',
        mode: 'cors',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'get_data', token })
      });
      return await resPost.json();
    } catch {
      return null;
    }
  }

  async function syncScarletFisio(silent) {
    if (!S || ui.fisioSyncing) return { ok: false, changed: false };
    const cfg = loadCloudConfig();
    const urlInput = document.getElementById('fisioUrlInput');
    const tokInput = document.getElementById('fisioTokenInput');
    const rawUrl = ((urlInput && !silent && urlInput.value) || cfg.fisioUrl || (urlInput && urlInput.value) || '').trim();
    const token = ((tokInput && !silent && tokInput.value) || cfg.fisioToken || (tokInput && tokInput.value) || '').trim();
    const urlCheck = C.normalizeAppsScriptUrl(rawUrl);
    const status = document.getElementById('fisioImportStatus');
    const btn = document.getElementById('btnSyncFisioBackup');
    const show = (msg, isErr) => {
      if (!status || (silent && !isErr)) return;
      status.textContent = msg;
      status.className = `status-msg ${isErr ? 'err' : 'ok'}`;
    };

    if (!urlCheck.ok || !token) {
      if (!silent) {
        ui.fisioError = !urlCheck.ok ? (urlCheck.error || 'Informe a URL e o Token do App Fisio abaixo.') : 'Informe o Token do App Fisio abaixo.';
        show(ui.fisioError, true);
        render();
      }
      return { ok: false, changed: false };
    }
    const url = urlCheck.url;
    if (urlInput && urlInput.value.trim() !== url) urlInput.value = url;

    ui.fisioSyncing = true;
    ui.fisioError = '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sincronizando…'; }
    saveCloudPatch({
      fisioUrl: url,
      fisioToken: token,
      fisioAutoSync: document.getElementById('fisioAutoSyncCheck').checked
    });
    show('Consultando atendimentos da Scarlet · somente leitura…', false);
    renderScarletFisioCard();

    let changed = false;
    try {
      const json = await requestFisioData(url, token);
      const hasData = Boolean(json) && (Array.isArray(json.atendimentos) || Array.isArray(json.agendamentos));
      if (!hasData) {
        const authFail = Boolean(json && (json.authRequired || json.rateLimited));
        ui.fisioError = (json && json.error) ||
          'Sem resposta leg\u00edvel do App Fisio. Confirme a URL /exec e se a implanta\u00e7\u00e3o est\u00e1 como "Qualquer pessoa".';
        saveCloudPatch({ fisioAuthBlocked: authFail });
        show(ui.fisioError, true);
        return { ok: false, changed: false };
      }
      const before = JSON.stringify(state.scarletFisio || null);
      state.scarletFisio = S.processFisioData(json);
      changed = JSON.stringify(state.scarletFisio) !== before;
      saveCloudPatch({ fisioAuthBlocked: false, fisioLastOk: Date.now(), lastSourceSyncAt: Date.now() });
      if (changed) saveState();
      const view = S.resolveFisioCaixaMes(state.scarletFisio, ui.year, ui.month);
      show(`App Fisio sincronizado. Previsto em ${C.MONTHS[ui.month].short}/${ui.year}, competência ${view.prevLabel}: ${formatBRLNumber(view.valor)}.`, false);
      return { ok: true, changed };
    } catch {
      ui.fisioError = 'Erro de conex\u00e3o ao consultar o App Fisio.';
      show(ui.fisioError, true);
      return { ok: false, changed: false };
    } finally {
      ui.fisioSyncing = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Sincronizar Fisio Scarlet'; }
      if (!silent || changed || ui.fisioError) render();
      else if (ui.tab === 'inicio') renderScarletFisioCard();
    }
  }

  async function autoSyncOnOpen() {
    const cfg = loadCloudConfig();
    const jobs = [];
    if (cloudConfigValid(cfg)) {
      jobs.push(syncMainCloud({ auto: true, reason: 'open' }));
    }
    if (S && cfg.fisioUrl && cfg.fisioToken && cfg.fisioAutoSync !== false && !cfg.fisioAuthBlocked) {
      jobs.push(syncScarletFisio(true));
    }
    if (jobs.length) await Promise.allSettled(jobs);
  }

  function openFaturaEditModal(opts) {
    if (!F) return;
    const f = F.ensureFaturasState(state);
    document.getElementById('faturaEditError').classList.add('hidden');
    const mIdx = opts.mIdx || F.getDefaultInvoiceMonth(f);
    document.getElementById('faturaItemDe').innerHTML = buildMonthOptionsHtml(f, mIdx);
    document.getElementById('faturaEditMIdx').value = String(mIdx);
    if (opts.mode === 'edit' && opts.item) {
      document.getElementById('faturaEditTitle').textContent = 'Editar item da fatura';
      document.getElementById('faturaEditMode').value = 'edit';
      document.getElementById('faturaEditKey').value = opts.item.isBase ? opts.item.key : '';
      document.getElementById('faturaEditExtraIdx').value = opts.item.isExtra ? String(opts.item.extraIdx) : '';
      document.getElementById('faturaItemDesc').value = opts.item.desc;
      document.getElementById('faturaItemVal').value = Number(opts.item.val).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('faturaItemParcWrap').classList.add('hidden');
      document.getElementById('faturaEditAllWrap').classList.remove('hidden');
      document.getElementById('faturaEditApplyAll').checked = false;
    } else {
      document.getElementById('faturaEditTitle').textContent = 'Nova compra no cartão';
      document.getElementById('faturaEditMode').value = 'new';
      document.getElementById('faturaEditKey').value = '';
      document.getElementById('faturaEditExtraIdx').value = '';
      document.getElementById('faturaItemDesc').value = '';
      document.getElementById('faturaItemVal').value = '';
      document.getElementById('faturaItemParc').value = '1';
      document.getElementById('faturaItemParcWrap').classList.remove('hidden');
      document.getElementById('faturaEditAllWrap').classList.add('hidden');
    }
    document.getElementById('faturaEditModal').classList.remove('hidden');
    const deSel = document.getElementById('faturaItemDe');
    if (deSel) rebuildChipSelect(deSel);
    refreshFaturaDescriptionSuggestions();
    document.getElementById('faturaItemDesc').focus();
  }

  function renderFaturasView() {
    if (!F) return;
    const f = F.ensureFaturasState(state);

    document.querySelectorAll('[data-fatura-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.faturaSubtab === ui.faturaSubTab);
    });
    ['faturas', 'calc'].forEach((sub) => {
      const el = document.getElementById(`faturaSub-${sub}`);
      if (el) el.classList.toggle('hidden', ui.faturaSubTab !== sub);
    });

    if (ui.faturaSubTab === 'faturas') {
      renderFaturasMonths(f);
    } else if (ui.faturaSubTab === 'calc') {
      const startSel = document.getElementById('calcStartMonth');
      const defStart = Number(startSel.value) || F.getDefaultInvoiceMonth(f);
      startSel.innerHTML = buildMonthOptionsHtml(f, defStart);
      rebuildChipSelect(startSel);
      document.getElementById('calcUseMiles').checked = f.useMiles !== false;
      document.getElementById('calcUseBudget').checked = f.useBudget !== false;
      renderFaturaCalcResults(f);
      renderFaturaHistory(f);
    }
  }

  function render() {
    syncLegacyCustomCategories(state);
    if (ymIndex(ui.year, ui.month) < PERIOD_FLOOR) {
      ui.year = 2026;
      ui.month = 8;
    }
    document.getElementById('storageAlert').classList.toggle('hidden', !ui.storageBlocked);

    const who = ui.ownerFilter === 'matheus'
      ? 'Matheus'
      : ui.ownerFilter === 'scarlet'
        ? 'Scarlet'
        : 'Scarlet e Matheus';
    document.getElementById('greetingTitle').textContent = `${C.getGreeting()}, ${who}`;
    document.getElementById('greetingSub').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;

    document.querySelectorAll('[data-owner-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ownerFilter === ui.ownerFilter);
    });

    renderPeriodBar();

    // Renderização sob demanda: calcula e monta apenas a aba ativa (evita travar o boot e trocas de aba)
    const activeTab = ui.tab;
    if (activeTab === 'inicio') {
      const closingRule = getActiveClosingRule();
      const summary = C.calcMonthSummary(state, ui.year, ui.month, ui.ownerFilter, undefined, closingRule);
      const freeEl = document.getElementById('heroFreeValue');
      freeEl.textContent = C.formatBRL(summary.livreCents);
      freeEl.classList.toggle('neg', summary.isNegative);

      const dailyEl = document.getElementById('heroDailyText');
      if (summary.remainingDays > 0) {
        if (closingRule.mode !== 'calendar_end' && summary.periodBounds) {
          dailyEl.textContent = `${C.formatBRL(summary.perDayCents)} por dia nos próximos ${summary.remainingDays} ${summary.remainingDays === 1 ? 'dia' : 'dias'} (encerra em ${C.formatDateBR(summary.periodBounds.closeDateISO)})`;
        } else {
          dailyEl.textContent = `${C.formatBRL(summary.perDayCents)} por dia nos próximos ${summary.remainingDays} ${summary.remainingDays === 1 ? 'dia' : 'dias'}, contando hoje`;
        }
      } else {
        dailyEl.textContent = closingRule.mode !== 'calendar_end' && summary.periodBounds
          ? `Mês encerrado em ${C.formatDateBR(summary.periodBounds.closeDateISO)}`
          : 'Mês encerrado';
      }
      document.getElementById('heroNegAlert').classList.toggle('hidden', !summary.isNegative);

      document.getElementById('kpiEntrou').textContent = C.formatBRL(summary.entrouCents);
      document.getElementById('kpiSaiu').textContent = C.formatBRL(summary.saiuCents);
      document.getElementById('kpiGuardado').textContent = C.formatBRL(summary.guardadoCents);
      document.getElementById('kpiAPagar').textContent = C.formatBRL(summary.aPagarCents);
      const incomeCount = (summary.list || []).filter((tx) => tx && tx.type === 'income').length;
      const expenseCount = (summary.list || []).filter((tx) => tx && tx.type === 'expense').length;
      const entrouSub = document.getElementById('kpiEntrouSub');
      if (entrouSub) {
        entrouSub.textContent = incomeCount > 0
          ? `${incomeCount} ${incomeCount === 1 ? 'entrada' : 'entradas'} · ver detalhes`
          : 'nenhuma entrada no mês';
      }
      const saiuSub = document.getElementById('kpiSaiuSub');
      if (saiuSub) {
        saiuSub.textContent = expenseCount > 0
          ? `${expenseCount} ${expenseCount === 1 ? 'lançamento' : 'lançamentos'} · ver detalhes`
          : 'nenhuma saída no mês';
      }
      const guardSub = document.getElementById('kpiGuardadoSub');
      if (guardSub) {
        const cnt = summary.investedDetails ? summary.investedDetails.items.length : 0;
        guardSub.textContent = cnt > 0
          ? `${cnt} ${cnt === 1 ? 'aporte' : 'aportes'} no mês · ver detalhes`
          : 'Renda+, CDBs, metas · ver como lançar';
      }
      const aPagarSub = document.getElementById('kpiAPagarSub');
      if (aPagarSub) {
        const pCnt = summary.pendingBillsCount || 0;
        aPagarSub.textContent = pCnt > 0
          ? `${pCnt} ${pCnt === 1 ? 'conta fixa pendente' : 'contas fixas pendentes'} · ver lista`
          : 'nenhuma conta fixa pendente';
      }

      renderHomeTopHighlights();
      renderConsolidado();
      renderDonut(C.calcCategoryBreakdown(summary.list, state));
      document.getElementById('recentTxList').innerHTML = renderTxRows(summary.list.slice(0, 5), true);
      renderUpcomingBillsHome();
      renderScarletFisioCard();
      renderHomeSetupCard();
      renderBillAlerts();
    } else if (activeTab === 'extrato') {
      const list = C.filterTransactions(state.transactions, ui.year, ui.month, ui.ownerFilter);
      document.getElementById('extratoPeriodLabel').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;
      document.getElementById('extratoOwnerNotice').textContent = ui.ownerFilter === 'todos' ? '' : `Mostrando apenas: ${who}`;
      const filteredExtrato = list.filter((tx) => ui.typeFilter === 'all' || tx.type === ui.typeFilter);
      document.getElementById('extratoList').innerHTML = renderTxRows(filteredExtrato, true);
      document.querySelectorAll('[data-type-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.typeFilter === ui.typeFilter);
      });
    } else if (activeTab === 'orcamento') {
      renderBudgets();
    } else if (activeTab === 'metas') {
      renderGoalsView();
    } else if (activeTab === 'contas') {
      renderBillsAndCalendar();
      renderBillAlerts();
    } else if (activeTab === 'beneficios') {
      renderBenefitsAndPurchases();
    } else if (activeTab === 'faturas') {
      renderFaturasView();
    } else if (activeTab === 'relatorios') {
      renderRelatoriosView();
    } else if (activeTab === 'backup') {
      renderSettingsUI();
      renderBillAlerts();
    }

    document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.tab);
    });
    document.querySelectorAll('.tab-view').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${ui.tab}`);
    });
    document.body.dataset.tab = ui.tab;
    const fab = document.getElementById('btnOpenNewTx');
    if (fab) {
      const fabLabels = {
        metas: 'Novo investimento',
        contas: 'Nova conta',
        beneficios: 'Adicionar nota ou ler QR Code',
        faturas: 'Nova compra no cartão'
      };
      const label = fabLabels[ui.tab] || 'Novo lançamento';
      fab.setAttribute('aria-label', label);
      fab.setAttribute('title', label);
      fab.classList.toggle('hidden', ui.tab === 'metas' && ui.goalsSubTab !== 'investimentos');
    }
    updatePrivacyButtons();
    syncAllChipSelects();
    refreshCloudUi();
  }

  function renderHomeTopHighlights() {
    const selMk = C.getMonthKey(ui.year, ui.month);
    const todayNow = new Date();
    const todayMk = C.getMonthKey(todayNow.getFullYear(), todayNow.getMonth());

    // 1) VA & VR disponíveis no ciclo do período
    if (B) {
      const cycleKey = selMk === todayMk ? B.getCurrentBenefitCycleKey(state) : selMk;
      const ben = B.getMonthlyBenefitDetails(state, cycleKey);
      const vaEl = document.getElementById('kpiHomeVA');
      const vaSub = document.getElementById('kpiHomeVASub');
      const vrEl = document.getElementById('kpiHomeVR');
      const vrSub = document.getElementById('kpiHomeVRSub');
      if (vaEl) vaEl.textContent = B.formatCurrencyBRL(ben.vaBalance);
      if (vaSub) vaSub.textContent = ben.cycleLabel || selMk;
      if (vrEl) vrEl.textContent = B.formatCurrencyBRL(ben.vrBalance);
      if (vrSub) vrSub.textContent = `${ben.vrDays} dias úteis`;
    }

    // 2) Fatura atual (competência do mês selecionado: gastos de M -> fatura que vence em M+1)
    if (F) {
      const f = F.ensureFaturasState(state);
      const invMIdx = F.spendMonthKeyToInvoiceMIdx(selMk);
      const items = F.getMonthItems(f, invMIdx);
      const realTotal = items.filter((x) => x && !x.isSimul).reduce((s, x) => s + (Number(x.val) || 0), 0);
      const simCount = items.filter((x) => x && x.isSimul).length;
      const fatEl = document.getElementById('kpiHomeFatura');
      const fatSub = document.getElementById('kpiHomeFaturaSub');
      if (fatEl) fatEl.textContent = formatBRLNumber(realTotal);
      if (fatSub) {
        fatSub.textContent = `Fatura ${F.getMonthName(invMIdx)}${simCount ? ` · +${simCount} simul.` : ''}`;
      }
    }

    // 3) Ganhos da Scarlet (competência M-1 -> M)
    const scarCard = document.getElementById('kpiHomeScarletCard');
    if (scarCard && S) {
      const hideScarlet = ui.ownerFilter === 'matheus';
      scarCard.classList.toggle('hidden', hideScarlet);
      if (!hideScarlet) {
        const res = S.resolveFisioCaixaMes(state.scarletFisio, ui.year, ui.month);
        const launchedCents = getLaunchedScarletIncomeCents(ui.year, ui.month);
        const valEl = document.getElementById('kpiHomeScarlet');
        const subEl = document.getElementById('kpiHomeScarletSub');
        if (valEl) {
          valEl.textContent = state.scarletFisio
            ? formatBRLNumber(res.valor)
            : C.formatBRL(launchedCents);
        }
        if (subEl) {
          if (!state.scarletFisio) {
            subEl.textContent = launchedCents > 0 ? 'Real lançado' : 'Conectar em Configurações';
          } else if (launchedCents > 0) {
            subEl.textContent = `${res.prevLabel} · real ${C.formatBRL(launchedCents)}`;
          } else {
            subEl.textContent = `Previsto · ${res.prevLabel || 'mês ant.'}`;
          }
        }
      }
    }
  }

  function openKpiDetailModal(kind) {
    const summary = C.calcMonthSummary(state, ui.year, ui.month, ui.ownerFilter);
    const monthTitle = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    const titleEl = document.getElementById('kpiDetailTitle');
    const descEl = document.getElementById('kpiDetailDesc');
    const bodyEl = document.getElementById('kpiDetailBody');
    const actionsEl = document.getElementById('kpiDetailActions');

    if (kind === 'income' || kind === 'expense') {
      const isIncome = kind === 'income';
      const items = (summary.list || []).filter((tx) => tx && tx.type === kind);
      const totalCents = isIncome ? summary.entrouCents : summary.saiuCents;
      titleEl.textContent = `${isIncome ? 'Entrou' : 'Saiu'} · ${monthTitle}`;
      descEl.textContent = isIncome
        ? 'Todas as entradas (receitas) lançadas no Extrato neste mês.'
        : 'Todas as saídas (despesas) lançadas no Extrato neste mês.';
      if (!items.length) {
        bodyEl.innerHTML = `<div class="empty-txt">Nenhuma ${isIncome ? 'entrada' : 'saída'} lançada em ${C.escapeHtml(monthTitle)}.</div>`;
      } else {
        bodyEl.innerHTML = '<div class="tx-list">' + items.map((tx) => {
          const cat = C.getCategoryInfo(tx.type, tx.category, state);
          const ownerLabel = (C.OWNERS.find((o) => o.id === (tx.owner || 'casal')) || C.OWNERS[0]).label;
          const pmInfo = tx.paymentMethod ? C.PAYMENT_METHODS_TX.find((p) => p.id === tx.paymentMethod) : null;
          return `
            <div class="tx-row">
              <div class="tx-main">
                <div class="tx-desc">${C.escapeHtml(tx.description || cat.label)}</div>
                <div class="tx-meta">
                  <span class="cat-tag"><span class="dot" style="background:${cat.color}"></span>${C.escapeHtml(cat.label)}</span>
                  <span class="owner-tag">${C.escapeHtml(ownerLabel)}</span>
                  <span>${C.escapeHtml(C.formatDateBR(tx.date))}${pmInfo ? ` · ${C.escapeHtml(pmInfo.label)}` : ''}</span>
                </div>
              </div>
              <div class="tx-right">
                <div class="tx-amt ${isIncome ? 'income' : 'expense'}">${isIncome ? '+' : '−'} ${C.escapeHtml(C.formatBRL(tx.amountCents))}</div>
                <div class="tx-actions">
                  <button type="button" class="btn-sm" data-kpi-edit-tx="${C.escapeHtml(tx.id)}">Editar</button>
                </div>
              </div>
            </div>
          `;
        }).join('') + `</div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;margin-top:10px;border-top:1px solid var(--line);font-weight:700;">
            <span>Total (${items.length} ${items.length === 1 ? 'lançamento' : 'lançamentos'})</span>
            <span class="serif" style="font-size:17px;">${C.escapeHtml(C.formatBRL(totalCents))}</span>
          </div>`;
      }
      actionsEl.innerHTML = `
        <button type="button" class="btn-ghost" data-kpi-new-tx="${kind}" style="flex:1;">+ ${isIncome ? 'Nova entrada' : 'Nova saída'}</button>
        <button type="button" class="btn" data-kpi-go-extrato="${kind}" style="flex:1;">Abrir no Extrato</button>
      `;
    } else if (kind === 'bills') {
      const pending = summary.pendingBills || [];
      titleEl.textContent = `A pagar · ${monthTitle}`;
      descEl.textContent = 'Soma das contas fixas de despesa ainda não marcadas como pagas neste mês (cadastradas na aba Contas).';
      if (!pending.length) {
        bodyEl.innerHTML = '<div class="empty-txt">Nenhuma conta fixa pendente neste mês.</div>';
      } else {
        bodyEl.innerHTML = '<div class="tx-list">' + pending.map((b) => {
          const ownerLabel = (C.OWNERS.find((o) => o.id === (b.owner || 'casal')) || C.OWNERS[0]).label;
          return `
            <div class="tx-row">
              <div class="tx-main">
                <div class="tx-desc">${C.escapeHtml(b.name)}</div>
                <div class="tx-meta">
                  <span class="owner-tag">${C.escapeHtml(ownerLabel)}</span>
                  <span>${C.escapeHtml(formatBillScheduleMeta(b))}</span>
                </div>
              </div>
              <div class="tx-right">
                <div class="tx-amt">${C.escapeHtml(C.formatBRL(b.effectiveAmountCents))}</div>
                <div class="tx-actions">
                  <button type="button" class="btn-sm" data-kpi-pay-bill="${C.escapeHtml(b.id)}">Pagar</button>
                  <button type="button" class="btn-sm" data-kpi-edit-bill="${C.escapeHtml(b.id)}">Editar</button>
                </div>
              </div>
            </div>
          `;
        }).join('') + `</div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;margin-top:10px;border-top:1px solid var(--line);font-weight:700;">
            <span>Total a pagar (${pending.length} ${pending.length === 1 ? 'conta' : 'contas'})</span>
            <span class="serif" style="font-size:17px;">${C.escapeHtml(C.formatBRL(summary.aPagarCents))}</span>
          </div>`;
      }
      actionsEl.innerHTML = '<button type="button" class="btn" id="btnKpiGoContas" style="flex:1;">Abrir aba Contas</button>';
    } else {
      const det = summary.investedDetails || { items: [], totalInvestedCents: 0 };
      titleEl.textContent = `Investido · ${monthTitle}`;
      descEl.textContent = 'Soma dos aportes feitos em Investimentos (Tesouro Renda+, CDBs, Santander, Inter, XP), lançamentos na categoria Investimentos no Extrato e aportes em Metas neste mês.';
      if (!det.items.length) {
        bodyEl.innerHTML = `
          <div class="empty-txt" style="text-align:left;line-height:1.5;">
            Nenhum aporte registrado em ${C.escapeHtml(monthTitle)} ainda.<br><br>
            <strong>Como lançar:</strong><br>
            1) Em <strong>Metas → Investimentos</strong>, toque em <strong>+ Aportar</strong> no seu ativo (Renda+, Santander, CDB…), ou<br>
            2) No botão <strong>+</strong>, faça um lançamento escolhendo a categoria <strong>Investimentos</strong>.
          </div>
        `;
      } else {
        bodyEl.innerHTML = '<div class="tx-list">' + det.items.map((it) => {
          const ownerLabel = (C.OWNERS.find((o) => o.id === (it.owner || 'casal')) || C.OWNERS[0]).label;
          return `
            <div class="tx-row">
              <div class="tx-main">
                <div class="tx-desc">${C.escapeHtml(it.label)}</div>
                <div class="tx-meta">
                  <span class="owner-tag">${C.escapeHtml(ownerLabel)}</span>
                  <span>${C.escapeHtml(it.sub)} · ${C.escapeHtml(C.formatDateBR(it.date))}</span>
                </div>
              </div>
              <div class="tx-right">
                <div class="tx-amt">${C.escapeHtml(formatSignedBRL(it.amountCents))}</div>
              </div>
            </div>
          `;
        }).join('') + `</div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;margin-top:10px;border-top:1px solid var(--line);font-weight:700;">
            <span>Total investido no mês</span>
            <span class="serif" style="font-size:17px;">${C.escapeHtml(C.formatBRL(det.totalInvestedCents))}</span>
          </div>`;
      }
      actionsEl.innerHTML = `
        <button type="button" class="btn-ghost" id="btnKpiLaunchInvestTx" style="flex:1;">+ Lançar no Extrato</button>
        <button type="button" class="btn" id="btnKpiGoInvestments" style="flex:1;">Aportar em Investimentos</button>
      `;
    }

    document.getElementById('kpiDetailModal').classList.remove('hidden');
  }

  function openInvestmentMoveModal(invId, moveType) {
    const inv = (state.investments || []).find((x) => x.id === invId);
    if (!inv) return;
    ui.invMoveType = moveType === 'withdraw' ? 'withdraw' : 'deposit';
    document.getElementById('invMoveError').classList.add('hidden');
    document.getElementById('invMoveId').value = inv.id;
    document.getElementById('invMoveTitle').textContent = `${ui.invMoveType === 'withdraw' ? 'Resgatar de' : 'Aportar em'} · ${inv.name}`;
    document.getElementById('invMoveAmount').value = '';
    document.getElementById('invMoveDate').value = defaultDateForPeriod();
    document.getElementById('invMoveNote').value = '';
    document.querySelectorAll('[data-inv-move-type]').forEach((b) => {
      b.classList.toggle('active', b.dataset.invMoveType === ui.invMoveType);
    });
    document.getElementById('investmentMoveModal').classList.remove('hidden');
    document.getElementById('invMoveAmount').focus();
  }

  function deleteInvestmentContribution(invId, contribId) {
    const inv = (state.investments || []).find((x) => x.id === invId);
    if (!inv || !Array.isArray(inv.contributions)) return;
    const idx = inv.contributions.findIndex((c) => c.id === contribId);
    if (idx === -1) return;
    const [removed] = inv.contributions.splice(idx, 1);
    if (removed) {
      if (removed.type === 'withdraw') {
        inv.amountCents = Math.max(1, (inv.amountCents || 0) + removed.amountCents);
      } else {
        inv.investedCents = Math.max(1, (inv.investedCents || 0) - removed.amountCents);
        inv.amountCents = Math.max(1, (inv.amountCents || 0) - removed.amountCents);
      }
      const todayISO = C.localDateISO(new Date());
      inv.history = Array.isArray(inv.history) ? inv.history.slice() : [];
      const hi = inv.history.findIndex((p) => p && p.date === todayISO);
      const pt = { date: todayISO, investedCents: inv.investedCents, amountCents: inv.amountCents };
      if (hi !== -1) inv.history[hi] = pt;
      else inv.history.push(pt);
    }
    saveState();
    render();
    showUndoToast('Movimentação removida.', () => {
      if (!removed) return;
      inv.contributions.splice(idx, 0, removed);
      if (removed.type === 'withdraw') {
        inv.amountCents = Math.max(1, (inv.amountCents || 0) - removed.amountCents);
      } else {
        inv.investedCents = (inv.investedCents || 0) + removed.amountCents;
        inv.amountCents = (inv.amountCents || 0) + removed.amountCents;
      }
    });
  }

  function renderHomeSetupCard() {
    const card = document.getElementById('homeSetupCard');
    const isNew = !(state.transactions || []).length && !(state.bills || []).length && !(state.goals || []).length;
    card.classList.toggle('hidden', !isNew);
    if (!isNew) return;
    card.innerHTML = `
      <div class="card-head"><h2 class="card-title serif">Comece por aqui</h2></div>
      <div class="setup-step"><span>1. Lance o primeiro gasto ou entrada</span><button type="button" class="btn-sm" data-setup="tx">Lançar</button></div>
      <div class="setup-step"><span>2. Cadastre as contas fixas do mês</span><button type="button" class="btn-sm" data-setup="bills">Contas</button></div>
      <div class="setup-step"><span>3. Conecte o App Fisio da Scarlet para ver a previsão</span><button type="button" class="btn-sm" data-setup="fisio">Conectar</button></div>`;
  }

  function formatBillAlertHeadline(alerts) {
    const parts = [];
    if (alerts.tomorrow.length) {
      parts.push(`${alerts.tomorrow.length} ${alerts.tomorrow.length === 1 ? 'conta vence amanhã' : 'contas vencem amanhã'}`);
    }
    if (alerts.today.length) {
      parts.push(`${alerts.today.length} ${alerts.today.length === 1 ? 'vence hoje' : 'vencem hoje'}`);
    }
    if (alerts.overdue.length) {
      parts.push(`${alerts.overdue.length} ${alerts.overdue.length === 1 ? 'em atraso' : 'em atraso'}`);
    }
    return parts.join(' · ');
  }

  function buildBillNotificationBody(alerts) {
    const rows = [];
    alerts.tomorrow.forEach((b) => rows.push(`Amanhã: ${b.name} (${C.formatBRL(b.effectiveAmountCents)})`));
    alerts.today.forEach((b) => rows.push(`Hoje: ${b.name} (${C.formatBRL(b.effectiveAmountCents)})`));
    if (!rows.length) {
      alerts.overdue.slice(0, 3).forEach((b) => rows.push(`Atrasada: ${b.name} (${C.formatBRL(b.effectiveAmountCents)})`));
    }
    const extra = alerts.all.length - rows.length;
    const text = rows.slice(0, 3).join(' • ');
    return extra > 0 ? `${text} (+${extra})` : text;
  }

  async function showDeviceBillNotification(title, body, tag) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    const opts = {
      body,
      tag: tag || 'financas-bills-alert',
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      renotify: false
    };
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, opts);
          return true;
        }
      }
      new Notification(title, opts);
      return true;
    } catch {
      return false;
    }
  }

  function maybeTriggerMobileBillNotifications(alerts) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    if (!alerts || !alerts.all.length) return;
    const sig = `${alerts.todayISO}|${alerts.all.map((b) => `${b.id}:${b.daysUntil}`).join(',')}`;
    try {
      if (localStorage.getItem(BILL_NOTIF_KEY) === sig) return;
      localStorage.setItem(BILL_NOTIF_KEY, sig);
    } catch (_) {}
    const title = alerts.tomorrow.length
      ? 'Conta próxima do vencimento (amanhã)'
      : 'Lembrete de contas a pagar';
    showDeviceBillNotification(title, buildBillNotificationBody(alerts), `financas-bills-${alerts.todayISO}`);
  }

  function renderBillAlerts() {
    if (typeof C.getUpcomingBillAlerts !== 'function') return;
    const cfg = C.sanitizeBillAlerts ? C.sanitizeBillAlerts(state.billAlerts) : (state.billAlerts || {});
    const alerts = C.getUpcomingBillAlerts(state, ui.ownerFilter);
    const sig = `${alerts.todayISO}|${alerts.all.map((b) => `${b.id}:${b.dueDateISO}:${b.status}`).join(',')}`;

    const banner = document.getElementById('billAlertBanner');
    if (banner) {
      const showBanner = cfg.inAppEnabled !== false && alerts.all.length > 0 && ui.billAlertDismissedSig !== sig;
      if (showBanner) {
        const canAskPush = typeof Notification !== 'undefined' && Notification.permission === 'default';
        const preview = alerts.all.slice(0, 4).map((b) => {
          const when = b.daysUntil === 1
            ? 'Vence amanhã'
            : (b.daysUntil === 0 ? 'Vence hoje' : `Atrasada (${C.formatDateBR(b.dueDateISO)})`);
          return `
            <button type="button" class="budget-uncat-item" data-go-bills-alert="1">
              <span><strong>${C.escapeHtml(b.name)}</strong> · <span style="color:var(--muted);">${C.escapeHtml(when)}</span></span>
              <span><strong>${C.escapeHtml(C.formatBRL(b.effectiveAmountCents))}</strong></span>
            </button>
          `;
        }).join('');
        banner.innerHTML = `
          <div class="budget-uncat-head">
            <span>🔔 ${C.escapeHtml(formatBillAlertHeadline(alerts))}</span>
            <span style="display:flex;gap:6px;flex-wrap:wrap;">
              ${canAskPush ? '<button type="button" class="btn-sm" data-enable-bill-push="1">Ativar no celular</button>' : ''}
              <button type="button" class="btn-sm" data-go-bills-alert="1">Ver em Contas</button>
              <button type="button" class="btn-sm" data-dismiss-bill-alert="${C.escapeHtml(sig)}">Dispensar</button>
            </span>
          </div>
          <div class="budget-uncat-list">${preview}</div>
        `;
        banner.classList.remove('hidden');
      } else {
        banner.innerHTML = '';
        banner.classList.add('hidden');
      }
    }

    // Atualiza card de preferências na aba Configurações + resumo na aba Contas
    const inAppChk = document.getElementById('chkBillInAppAlert');
    if (inAppChk) inAppChk.checked = cfg.inAppEnabled !== false;
    const emailChk = document.getElementById('chkBillEmailAlert');
    if (emailChk) emailChk.checked = Boolean(cfg.emailEnabled);
    const matheusChk = document.getElementById('chkBillEmailMatheus');
    if (matheusChk) matheusChk.checked = cfg.matheusEnabled !== false;
    const matheusInp = document.getElementById('billAlertEmailMatheus');
    if (matheusInp && document.activeElement !== matheusInp) {
      matheusInp.value = cfg.matheusEmail || '';
    }
    const scarletChk = document.getElementById('chkBillEmailScarlet');
    if (scarletChk) scarletChk.checked = cfg.scarletEnabled !== false;
    const scarletInp = document.getElementById('billAlertEmailScarlet');
    if (scarletInp && document.activeElement !== scarletInp) {
      scarletInp.value = cfg.scarletEmail || '';
    }
    const scarletScopeSel = document.getElementById('billAlertScarletScope');
    if (scarletScopeSel) {
      scarletScopeSel.value = cfg.scarletScope === 'own_and_casal' ? 'own_and_casal' : 'all';
      syncChipSelect(scarletScopeSel);
    }
    const emailInp = document.getElementById('billAlertEmailInput');
    if (emailInp && document.activeElement !== emailInp) {
      emailInp.value = Array.isArray(cfg.emails) ? cfg.emails.join(', ') : '';
    }

    const recipientsDesc = [];
    if (cfg.matheusEnabled !== false) {
      recipientsDesc.push(`Matheus (${cfg.matheusEmail || 'conta dona da planilha'})`);
    }
    if (cfg.scarletEnabled !== false) {
      if (cfg.scarletEmail) {
        const scopeTxt = cfg.scarletScope === 'own_and_casal' ? 'Casal e Scarlet' : 'todas as contas';
        recipientsDesc.push(`Scarlet (${cfg.scarletEmail} · ${scopeTxt})`);
      } else {
        recipientsDesc.push('Scarlet (informe o e-mail acima)');
      }
    }
    if (Array.isArray(cfg.emails) && cfg.emails.length) {
      recipientsDesc.push(`Extras (${cfg.emails.join(', ')})`);
    }
    const summaryEl = document.getElementById('billEmailRecipientsSummary');
    if (summaryEl) {
      summaryEl.textContent = cfg.emailEnabled
        ? (recipientsDesc.length ? `Destinatários diários: ${recipientsDesc.join(' · ')}.` : 'Marque pelo menos um destinatário acima.')
        : 'Envio diário por e-mail desativado. Marque a caixa acima para ativar.';
    }

    const shortcutBadge = document.getElementById('billsAlertSummaryBadge');
    const shortcutSummary = document.getElementById('billsAlertShortcutSummary');
    if (shortcutBadge) {
      const hasAny = cfg.inAppEnabled !== false || cfg.emailEnabled;
      shortcutBadge.textContent = cfg.emailEnabled ? 'App + E-mail' : (cfg.inAppEnabled !== false ? 'Só no app' : 'Desativado');
      shortcutBadge.className = hasAny ? 'status-badge ok' : 'status-badge warn';
    }
    if (shortcutSummary) {
      const parts = [];
      parts.push(cfg.inAppEnabled !== false ? 'Aviso no app ativo' : 'Aviso no app desativado');
      if (cfg.emailEnabled) {
        const who = [];
        if (cfg.matheusEnabled !== false) who.push('Matheus');
        if (cfg.scarletEnabled !== false && cfg.scarletEmail) who.push('Scarlet');
        if (Array.isArray(cfg.emails) && cfg.emails.length) who.push(`+${cfg.emails.length}`);
        parts.push(who.length ? `E-mail diário para ${who.join(' e ')}` : 'E-mail diário sem destinatário');
      } else {
        parts.push('E-mail diário desativado');
      }
      shortcutSummary.textContent = `${parts.join(' · ')}.`;
    }
    const badge = document.getElementById('billPushStatusBadge');
    const enableBtn = document.getElementById('btnEnableBillPush');
    if (badge) {
      if (typeof Notification === 'undefined') {
        badge.textContent = 'Indisponível neste navegador';
        badge.className = 'status-badge';
        if (enableBtn) enableBtn.disabled = true;
      } else if (Notification.permission === 'granted') {
        badge.textContent = 'Celular ativo ✓';
        badge.className = 'status-badge ok';
        if (enableBtn) enableBtn.textContent = 'Notificação ativa ✓';
      } else if (Notification.permission === 'denied') {
        badge.textContent = 'Bloqueado no navegador';
        badge.className = 'status-badge over';
        if (enableBtn) enableBtn.textContent = 'Liberar nas configs do navegador';
      } else {
        badge.textContent = 'Não ativado';
        badge.className = 'status-badge warn';
        if (enableBtn) enableBtn.textContent = 'Ativar notificação no celular';
      }
    }

    maybeTriggerMobileBillNotifications(alerts);
  }

  function showUndoToast(label, undoFn) {
    ui.lastUndo = undoFn || null;
    document.getElementById('undoText').textContent = label;
    const undoBtn = document.getElementById('btnUndoDelete');
    if (undoBtn) undoBtn.classList.toggle('hidden', !undoFn);
    const toast = document.getElementById('undoToast');
    toast.classList.remove('hidden');
    clearTimeout(ui.undoTimer);
    ui.undoTimer = setTimeout(() => {
      toast.classList.add('hidden');
      ui.lastUndo = null;
    }, 6000);
  }

  function populateModalCategories(selectedId) {
    const list = C.getCategories(state, ui.modalType);
    const sel = document.getElementById('txCategory');
    sel.innerHTML = list
      .map((c) => `<option value="${c.id}">${C.escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedId && list.some((c) => c.id === selectedId)) sel.value = selectedId;
    rebuildChipSelect(sel);
  }

  function populateBillCategories(selectedId, typeOverride) {
    const billType = typeOverride || ui.billType || 'expense';
    const list = C.getCategories(state, billType);
    const sel = document.getElementById('billCategory');
    const lbl = document.getElementById('billCategoryLabel');
    if (lbl) lbl.textContent = billType === 'income' ? 'Categoria da receita' : 'Categoria do gasto';
    sel.innerHTML = list
      .map((c) => `<option value="${c.id}">${C.escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedId && list.some((c) => c.id === selectedId)) sel.value = selectedId;
    else if (list.length) sel.value = list[0].id;
    rebuildChipSelect(sel);
  }

  function populatePurchaseCategories(selectedId) {
    const sel = document.getElementById('purchaseCategory');
    if (!sel) return;
    const list = C.getCategories(state, 'expense');
    sel.innerHTML = list
      .map((c) => `<option value="${c.id}">${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedId && list.some((c) => c.id === selectedId)) sel.value = selectedId;
    else if (list.some((c) => c.id === 'alimentacao')) sel.value = 'alimentacao';
    rebuildChipSelect(sel);
  }

  function findCategoryById(type, id) {
    return C.getCategories(state, type).find((c) => c.id === id) || null;
  }

  function openCategoryModal(type, target, editId) {
    const safeType = type === 'income' ? 'income' : 'expense';
    ui.categoryModalContext = { type: safeType, target: target || '', editId: editId || '' };
    const editing = editId ? findCategoryById(safeType, editId) : null;
    const titleEl = document.getElementById('categoryModalTitle');
    const nameEl = document.getElementById('categoryModalName');
    const emojiEl = document.getElementById('categoryModalEmoji');
    const colorEl = document.getElementById('categoryModalColor');
    const resetBtn = document.getElementById('btnResetCategory');
    const deleteBtn = document.getElementById('btnDeleteCustomCategory');
    document.getElementById('categoryModalEditId').value = editing ? editing.id : '';
    if (editing) {
      titleEl.textContent = 'Editar categoria';
      nameEl.value = editing.label;
      if (emojiEl) emojiEl.value = editing.emoji || '🏷️';
      colorEl.value = editing.color || (safeType === 'income' ? '#2E6F40' : '#B5542E');
      const isCustom = Boolean(editing.custom);
      const hasOverride = Boolean(state.categoryEdits && state.categoryEdits[editing.id]);
      resetBtn.classList.toggle('hidden', isCustom || !hasOverride);
      if (deleteBtn) deleteBtn.classList.toggle('hidden', !isCustom);
    } else {
      titleEl.textContent = safeType === 'income' ? 'Nova categoria de receita' : 'Nova categoria de gasto';
      nameEl.value = '';
      if (emojiEl) emojiEl.value = '🏷️';
      colorEl.value = safeType === 'income' ? '#2E6F40' : '#B5542E';
      resetBtn.classList.add('hidden');
      if (deleteBtn) deleteBtn.classList.add('hidden');
    }
    document.getElementById('categoryModalError').classList.add('hidden');
    document.getElementById('categoryModal').classList.remove('hidden');
    nameEl.focus();
  }

  function addCustomCategory(rawName, type, color, emoji) {
    const label = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!label) return null;
    state.customCategories = Array.isArray(state.customCategories) ? state.customCategories : [];
    const existing = C.getCategories(state, type).find((c) => c.label.toLowerCase() === label.toLowerCase());
    if (existing) return existing;
    const cat = {
      id: 'uc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      label,
      type,
      color: /^#[0-9a-fA-F]{3,8}$/.test(String(color || '')) ? color : (type === 'income' ? '#2E6F40' : '#B5542E'),
      emoji: String(emoji || '').trim().slice(0, 8) || '🏷️'
    };
    state.customCategories.push(cat);
    return cat;
  }

  function updateCategory(type, id, rawName, color, emoji) {
    const label = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!label) return null;
    const cat = findCategoryById(type, id);
    if (!cat) return null;
    const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(color || '')) ? color : (cat.color || '#B5542E');
    const safeEmoji = String(emoji || '').trim().slice(0, 8) || cat.emoji || '🏷️';
    if (cat.custom) {
      const target = (state.customCategories || []).find((c) => c.id === id);
      if (!target) return null;
      target.label = label;
      target.color = safeColor;
      target.emoji = safeEmoji;
      if (state.faturas && Array.isArray(state.faturas.userCategories)) {
        const legacy = state.faturas.userCategories.find((u) => u && u.id === id);
        if (legacy) {
          legacy.label = label;
          legacy.name = label;
          legacy.color = safeColor;
          legacy.emoji = safeEmoji;
        }
      }
    } else {
      state.categoryEdits = state.categoryEdits && typeof state.categoryEdits === 'object' ? state.categoryEdits : {};
      state.categoryEdits[id] = { label, color: safeColor, emoji: safeEmoji };
    }
    return { ...cat, label, color: safeColor, emoji: safeEmoji };
  }

  function deleteCustomCategory(type, id) {
    const cat = findCategoryById(type, id);
    if (!cat || !cat.custom) return false;
    state.customCategories = (state.customCategories || []).filter((c) => c.id !== id);
    if (state.faturas && Array.isArray(state.faturas.userCategories)) {
      state.faturas.userCategories = state.faturas.userCategories.filter((c) => c.id !== id);
    }
    const fallbackId = type === 'income' ? 'outras_rendas' : 'casa';
    (state.transactions || []).forEach((tx) => {
      if (tx.category === id) tx.category = fallbackId;
      if (tx.spendCat === id) delete tx.spendCat;
    });
    if (type === 'expense') {
      (state.bills || []).forEach((b) => { if (b.category === id) b.category = fallbackId; });
      (state.purchases || []).forEach((p) => { if (p.category === id) p.category = 'alimentacao'; });
      if (state.budgets && state.budgets[id]) delete state.budgets[id];
      if (state.faturas) {
        Object.keys(state.faturas.itemCatMap || {}).forEach((k) => {
          if (state.faturas.itemCatMap[k] === id) delete state.faturas.itemCatMap[k];
        });
        state.faturas.userCatRules = (state.faturas.userCatRules || []).filter((r) => r.cat !== id);
      }
    }
    return true;
  }

  function renderCategoryManager() {
    const type = ui.categoryManagerType === 'income' ? 'income' : 'expense';
    document.querySelectorAll('[data-category-manager-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.categoryManagerType === type);
    });
    const list = C.getCategories(state, type);
    const box = document.getElementById('categoryManagerList');
    if (!list.length) {
      box.innerHTML = '<div class="empty-txt">Nenhuma categoria cadastrada.</div>';
      return;
    }
    box.innerHTML = list.map((cat) => {
      const edited = !cat.custom && state.categoryEdits && state.categoryEdits[cat.id];
      return `<div class="category-manage-row">
        <span class="cat-tag" style="min-width:0;"><span class="dot" style="background:${C.escapeHtml(cat.color)}"></span>${C.escapeHtml(cat.emoji ? cat.emoji + ' ' : '')}${C.escapeHtml(cat.label)}</span>
        <div class="tx-actions">
          ${cat.custom ? '<span class="status-badge warn">Personalizada</span>' : (edited ? '<span class="status-badge ok">Editada</span>' : '')}
          <button type="button" class="btn-sm" data-edit-category="${C.escapeHtml(cat.id)}" data-category-type="${type}">Editar</button>
          ${edited ? `<button type="button" class="btn-sm" data-restore-category="${C.escapeHtml(cat.id)}" data-category-type="${type}">Restaurar</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  function openCategoryManager(type) {
    ui.categoryManagerType = type === 'income' ? 'income' : 'expense';
    renderCategoryManager();
    document.getElementById('categoryManagerModal').classList.remove('hidden');
  }

  function refreshOpenCategorySelects() {
    const txModal = document.getElementById('txModal');
    if (txModal && !txModal.classList.contains('hidden')) {
      populateModalCategories(document.getElementById('txCategory').value);
    }
    const billModal = document.getElementById('billModal');
    if (billModal && !billModal.classList.contains('hidden')) {
      populateBillCategories(document.getElementById('billCategory').value);
    }
    const purModal = document.getElementById('purchaseModal');
    if (purModal && !purModal.classList.contains('hidden')) {
      const pSel = document.getElementById('purchaseCategory');
      populatePurchaseCategories(pSel ? pSel.value : 'alimentacao');
    }
  }

  function populatePaymentMethods(type, selected) {
    const isIncome = type === 'income';
    const ids = isIncome
      ? ['pix', 'transferencia', 'dinheiro', 'outro']
      : ['debito', 'pix', 'credito', 'dinheiro', 'boleto', 'transferencia', 'outro'];
    const sel = document.getElementById('txPaymentMethod');
    sel.innerHTML = ids.map((id) => {
      const m = C.PAYMENT_METHODS_TX.find((x) => x.id === id);
      return `<option value="${id}">${C.escapeHtml(m ? m.label : id)}</option>`;
    }).join('');
    sel.value = ids.includes(selected) ? selected : ids[0];
    rebuildChipSelect(sel);
    document.getElementById('txPaymentMethodLabel').textContent = isIncome ? 'Forma de recebimento' : 'Forma de pagamento';
  }

  function defaultDateForPeriod() {
    const today = new Date();
    if (today.getFullYear() === ui.year && today.getMonth() === ui.month) {
      return C.localDateISO(today);
    }
    const active = getActivePeriod(today);
    if (ui.year === active.year && ui.month === active.month
      && ymIndex(today.getFullYear(), today.getMonth()) > ymIndex(ui.year, ui.month)) {
      const lastDay = new Date(ui.year, ui.month + 1, 0).getDate();
      return `${ui.year}-${String(ui.month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    }
    return `${ui.year}-${String(ui.month + 1).padStart(2, '0')}-01`;
  }

  function updateTxCategoryAutoHint() {
    const hint = document.getElementById('txCatAutoHint');
    if (!F || ui.modalType !== 'expense') {
      if (hint) hint.classList.add('hidden');
      return;
    }
    const desc = document.getElementById('txDescription').value.trim();
    if (desc.length < 2) {
      hint.classList.add('hidden');
      return;
    }
    const f = F.ensureFaturasState(state);
    const stdCat = resolveStandardExpenseCat(f, desc, 'preview_' + desc, 'casa', null);
    if (!ui.txCategoryManual && stdCat && stdCat.id) {
      document.getElementById('txCategory').value = stdCat.id;
      syncChipSelect(document.getElementById('txCategory'));
    }
    hint.textContent = `Categoria inteligente: ${stdCat.emoji || '🏷️'} ${stdCat.label}`;
    hint.classList.remove('hidden');
  }

  function descriptionHistoryList(type) {
    if (!state.descriptionHistory || typeof state.descriptionHistory !== 'object') {
      state.descriptionHistory = { expense: [], income: [], fatura: [] };
    }
    if (!Array.isArray(state.descriptionHistory[type])) state.descriptionHistory[type] = [];
    return state.descriptionHistory[type];
  }

  function rememberDescription(type, text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!clean) return;
    const list = descriptionHistoryList(type);
    const lower = clean.toLowerCase();
    for (let i = list.length - 1; i >= 0; i--) {
      if (String(list[i]).toLowerCase() === lower) list.splice(i, 1);
    }
    list.unshift(clean);
    if (list.length > 80) list.length = 80;
  }

  function renderDescriptionSuggestions(inputId, datalistId, wrapId, chipsId, type) {
    const input = document.getElementById(inputId);
    const datalist = document.getElementById(datalistId);
    const wrap = document.getElementById(wrapId);
    const chips = document.getElementById(chipsId);
    if (!input || !datalist || !wrap || !chips) return;
    const list = descriptionHistoryList(type || 'expense').slice();
    datalist.innerHTML = list.map((text) => `<option value="${C.escapeHtml(text)}"></option>`).join('');
    const recent = list.slice(0, 8);
    chips.innerHTML = recent.map((text) => `<button type="button" class="desc-chip" data-desc-value="${C.escapeHtml(text)}">${C.escapeHtml(text)}</button>`).join('');
    wrap.classList.toggle('hidden', !recent.length);
  }

  function refreshTxDescriptionSuggestions() {
    renderDescriptionSuggestions('txDescription', 'txDescriptionList', 'txDescriptionSuggestionWrap', 'txDescriptionSuggestions', ui.modalType === 'income' ? 'income' : 'expense');
  }

  function refreshFaturaDescriptionSuggestions() {
    renderDescriptionSuggestions('faturaItemDesc', 'faturaItemDescList', 'faturaItemDescSuggestionWrap', 'faturaItemDescSuggestions', 'fatura');
  }

  function updateTxDescriptionLabel(type) {
    const isIncome = type === 'income';
    const label = document.getElementById('txDescriptionLabel');
    const input = document.getElementById('txDescription');
    if (label) label.textContent = isIncome ? 'Nome da receita' : 'Nome da despesa';
    if (input) input.placeholder = isIncome ? 'Ex.: Salário, Freela, Atendimento' : 'Ex.: Mercado, Aluguel, Academia';
  }

  function isBillGeneratedTransaction(tx) {
    return Boolean(tx && (tx.billAuto === true || /^tx_bill_/.test(String(tx.id || ''))));
  }

  function monthLabelFromKey(key) {
    if (!/^\d{4}-\d{2}$/.test(String(key || ''))) return '';
    const year = key.slice(0, 4);
    const month = Number(key.slice(5, 7)) - 1;
    return C.MONTHS[month] && C.MONTHS[month].name ? `${C.MONTHS[month].name} de ${year}` : '';
  }

  function getTxBillMonthForForm(originalTx, dateStr) {
    if (originalTx && originalTx.billId && originalTx.billMonth && /^\d{4}-\d{2}$/.test(originalTx.billMonth)) {
      return originalTx.billMonth;
    }
    return String(dateStr || '').slice(0, 7);
  }

  function getTxBeingEdited() {
    const id = document.getElementById('txEditId').value;
    return id ? (state.transactions || []).find((t) => t.id === id) || null : null;
  }

  function updateTxBillField() {
    const section = document.getElementById('txBillSection');
    const toggle = document.getElementById('txBillToggle');
    const toggleLbl = document.getElementById('txBillToggleLabel');
    const linkWrap = document.getElementById('txBillLinkWrap');
    const hint = document.getElementById('txBillHint');
    const select = document.getElementById('txBillSelect');
    if (!section || !toggle || !linkWrap || !hint || !select) return;
    const isIncome = ui.modalType === 'income';
    section.classList.remove('hidden');
    if (toggleLbl) toggleLbl.textContent = isIncome ? 'É receita fixa (ex.: Salário)' : 'É conta fixa';
    linkWrap.classList.toggle('hidden', !toggle.checked);
    hint.classList.remove('bill-hint-warn');
    if (!toggle.checked) {
      hint.textContent = '';
      return;
    }
    const originalTx = getTxBeingEdited();
    const date = document.getElementById('txDate').value;
    const billMonth = getTxBillMonthForForm(originalTx, date);
    const monthLabel = monthLabelFromKey(billMonth);
    const billId = select.value;
    if (!billId || billId === '__new__') {
      const ruleTxt = ui.txDateMode === 'business_day'
        ? `no ${Math.max(1, Math.min(23, Number(document.getElementById('txBusinessDay')?.value) || 1))}º dia útil de cada mês`
        : 'com a data escolhida (antecipando fim de semana para sexta)';
      hint.textContent = monthLabel
        ? `Será criada uma ${isIncome ? 'receita fixa' : 'conta fixa'} ${ruleTxt} e marcada em ${monthLabel}.`
        : `Será criada uma ${isIncome ? 'receita fixa' : 'conta fixa'} ${ruleTxt}.`;
      return;
    }
    const bill = (state.bills || []).find((b) => b.id === billId);
    if (!bill) {
      hint.textContent = 'Selecione a conta fixa que será vinculada.';
      return;
    }
    const editId = document.getElementById('txEditId').value;
    const existing = state.billPayments && state.billPayments[billMonth] && state.billPayments[billMonth][billId];
    if (existing && existing.txId && existing.txId !== editId) {
      hint.textContent = monthLabel
        ? `Esta conta fixa já está marcada em ${monthLabel} por outro lançamento.`
        : 'Esta conta fixa já está marcada por outro lançamento.';
      hint.classList.add('bill-hint-warn');
      return;
    }
    hint.textContent = monthLabel
      ? `O lançamento será marcado como ${isIncome ? 'recebido' : 'pago'} em "${bill.name}" no mês de ${monthLabel}.`
      : `O lançamento será vinculado a "${bill.name}".`;
  }

  function populateTxBillSelect(selectedId, fallbackName) {
    const select = document.getElementById('txBillSelect');
    if (!select) return;
    const wantType = ui.modalType === 'income' ? 'income' : 'expense';
    const bills = (state.bills || [])
      .filter((b) => b && (b.active !== false || b.id === selectedId) && (b.type || 'expense') === wantType)
      .slice()
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
    select.innerHTML = `<option value="__new__">${wantType === 'income' ? 'Nova receita fixa' : 'Nova conta fixa'}</option>` +
      bills.map((b) => `<option value="${C.escapeHtml(b.id)}">${C.escapeHtml(b.name || 'Conta fixa')}</option>`).join('');
    let value = '__new__';
    if (selectedId && bills.some((b) => b.id === selectedId)) {
      value = selectedId;
    } else {
      const wanted = String(fallbackName || '').trim().toLowerCase();
      if (wanted) {
        const match = bills.find((b) => String(b.name || '').trim().toLowerCase() === wanted);
        if (match) value = match.id;
      }
    }
    select.value = value;
    rebuildChipSelect(select);
    syncChipSelect(select);
    updateTxBillField();
  }

  function maybeAutoSelectTxBill() {
    const select = document.getElementById('txBillSelect');
    if (!select || select.value !== '__new__') return;
    const name = document.getElementById('txDescription').value.trim().toLowerCase();
    if (!name) return;
    const match = (state.bills || []).find((b) =>
      b && b.active !== false && String(b.name || '').trim().toLowerCase() === name);
    if (match) {
      select.value = match.id;
      syncChipSelect(select);
    }
  }

  function syncTxDateModeUi() {
    const mode = ui.txDateMode === 'business_day' ? 'business_day' : 'fixed';
    document.querySelectorAll('[data-tx-date-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.txDateMode === mode);
    });
    const fixedWrap = document.getElementById('txFixedDateWrap');
    const bizWrap = document.getElementById('txBizDateWrap');
    if (fixedWrap) fixedWrap.classList.toggle('hidden', mode !== 'fixed');
    if (bizWrap) bizWrap.classList.toggle('hidden', mode !== 'business_day');

    if (mode === 'business_day') {
      const mEl = document.getElementById('txBusinessMonth');
      const dEl = document.getElementById('txBusinessDay');
      const prevEl = document.getElementById('txBizDatePreview');
      const mk = mEl && /^\d{4}-\d{2}$/.test(mEl.value) ? mEl.value : C.getMonthKey(ui.year, ui.month);
      if (mEl && mEl.value !== mk) mEl.value = mk;
      const n = Math.max(1, Math.min(23, Math.trunc(Number(dEl && dEl.value) || 4)));
      const [y, m] = mk.split('-').map(Number);
      const res = C.getNthBusinessDayOfMonth(y, m - 1, n);
      document.getElementById('txDate').value = res.dateISO;
      if (prevEl) {
        const mShort = C.MONTHS[m - 1] ? C.MONTHS[m - 1].short : String(m).padStart(2, '0');
        prevEl.textContent = `${res.businessDayNumber}º dia útil de ${mShort}/${y}: ${formatWeekdayShort(res.dateISO)} ${C.formatDateBR(res.dateISO)}`;
      }
    } else {
      const wkHint = document.getElementById('txWeekendHint');
      const iso = document.getElementById('txDate').value;
      if (wkHint) {
        if (C.isValidDateISO(iso)) {
          const [y, m, d] = iso.split('-').map(Number);
          const resolved = C.resolveFixedDateAnticipateWeekend(y, m - 1, d);
          if (resolved.anticipatedFromWeekend) {
            const origW = resolved.originalWeekday === 0 ? 'domingo' : 'sábado';
            wkHint.innerHTML = `${C.escapeHtml(C.formatDateBR(iso))} cai em ${origW}. <button type="button" class="btn-sm" data-tx-anticipate-friday="${C.escapeHtml(resolved.dateISO)}" style="margin-left:6px;">Antecipar para sex. ${C.escapeHtml(C.formatDateBR(resolved.dateISO))}</button>`;
            wkHint.classList.remove('hidden');
          } else {
            wkHint.innerHTML = '';
            wkHint.classList.add('hidden');
          }
        } else {
          wkHint.innerHTML = '';
          wkHint.classList.add('hidden');
        }
      }
    }
    updateTxBillField();
  }

  function openTxModal(tx) {
    document.getElementById('txFormError').classList.add('hidden');
    ui.txCategoryManual = Boolean(tx);
    ui.txDateMode = 'fixed';
    if (tx) {
      document.getElementById('txModalTitle').textContent = 'Editar lançamento';
      document.getElementById('txEditId').value = tx.id;
      ui.modalType = tx.type;
      ui.modalOwner = tx.owner || 'casal';
      document.getElementById('txAmount').value = (tx.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('txDescription').value = tx.description || '';
      document.getElementById('txDate').value = tx.date;
      const bmEl = document.getElementById('txBusinessMonth');
      if (bmEl) bmEl.value = String(tx.date || '').slice(0, 7) || C.getMonthKey(ui.year, ui.month);
      populatePaymentMethods(tx.type, tx.paymentMethod);
      populateModalCategories(tx.category);
    } else {
      document.getElementById('txModalTitle').textContent = 'Novo lançamento';
      document.getElementById('txEditId').value = '';
      ui.modalType = 'expense';
      ui.modalOwner = ui.ownerFilter === 'todos' ? 'casal' : ui.ownerFilter;
      document.getElementById('txAmount').value = '';
      document.getElementById('txDescription').value = '';
      const defDate = defaultDateForPeriod();
      document.getElementById('txDate').value = defDate;
      const bmEl = document.getElementById('txBusinessMonth');
      if (bmEl) bmEl.value = defDate.slice(0, 7);
      const bdEl = document.getElementById('txBusinessDay');
      if (bdEl) bdEl.value = '4';
      populatePaymentMethods('expense', 'debito');
      populateModalCategories();
    }

    document.getElementById('txBillToggle').checked = Boolean(tx && tx.billId);
    populateTxBillSelect(tx && tx.billId ? tx.billId : '', tx ? (tx.description || '') : '');
    updateTxDescriptionLabel(ui.modalType);
    refreshTxDescriptionSuggestions();
    updateTxCategoryAutoHint();
    syncTxDateModeUi();
    document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b.dataset.txType === ui.modalType));
    document.querySelectorAll('[data-tx-owner]').forEach((b) => b.classList.toggle('active', b.dataset.txOwner === ui.modalOwner));
    document.getElementById('txModal').classList.remove('hidden');
    if (tx) document.getElementById('txDescription').focus();
    else document.getElementById('txAmount').focus();
  }

  function openBudgetModal(catId) {
    const cat = C.getCategoryInfo('expense', catId, state);
    const current = C.getEffectiveBudgetCents(state.budgets, catId, ui.year, ui.month);
    document.getElementById('budgetCatId').value = catId;
    document.getElementById('budgetModalTitle').textContent = `Limite · ${cat.label}`;
    document.getElementById('budgetModalDesc').textContent = `Vale a partir de ${C.MONTHS[ui.month].name}/${ui.year} e para os meses seguintes.`;
    document.getElementById('budgetLimitInput').value = current > 0
      ? (current / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : '';
    document.getElementById('budgetFormError').classList.add('hidden');
    document.getElementById('budgetModal').classList.remove('hidden');
    document.getElementById('budgetLimitInput').focus();
  }

  function openGoalModal(goal) {
    document.getElementById('goalFormError').classList.add('hidden');
    if (goal) {
      document.getElementById('goalModalTitle').textContent = 'Editar meta';
      document.getElementById('goalEditId').value = goal.id;
      document.getElementById('goalName').value = goal.name;
      document.getElementById('goalTarget').value = (goal.targetCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('goalInitial').value = goal.initialCents > 0
        ? (goal.initialCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
      document.getElementById('goalDate').value = goal.targetDate;
      ui.goalOwner = goal.owner || 'casal';
    } else {
      document.getElementById('goalModalTitle').textContent = 'Nova meta';
      document.getElementById('goalEditId').value = '';
      document.getElementById('goalName').value = '';
      document.getElementById('goalTarget').value = '';
      document.getElementById('goalInitial').value = '';
      document.getElementById('goalDate').value = `${now.getFullYear() + 1}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      ui.goalOwner = ui.ownerFilter === 'todos' ? 'casal' : ui.ownerFilter;
    }
    document.querySelectorAll('[data-goal-owner]').forEach((b) => b.classList.toggle('active', b.dataset.goalOwner === ui.goalOwner));
    document.getElementById('goalModal').classList.remove('hidden');
    document.getElementById('goalName').focus();
  }

  function populateInvestmentTypes(selected) {
    const sel = document.getElementById('investmentType');
    if (!sel) return;
    const current = C.getInvestmentType(selected || 'cdb').id;
    sel.innerHTML = C.INVESTMENT_TYPES.map((t) =>
      `<option value="${C.escapeHtml(t.id)}">${C.escapeHtml(t.emoji)} ${C.escapeHtml(t.label)}</option>`).join('');
    sel.value = current;
    rebuildChipSelect(sel);
    syncChipSelect(sel);
  }

  function syncInvestmentVarFields() {
    const box = document.getElementById('investmentVarFields');
    if (!box) return;
    const typeVal = document.getElementById('investmentType')?.value || '';
    const tickerVal = document.getElementById('investmentTicker')?.value?.trim() || '';
    const qtyVal = document.getElementById('investmentQuantity')?.value?.trim() || '';
    const show = C.isVariableIncomeType(typeVal) || Boolean(tickerVal) || Boolean(qtyVal);
    box.classList.toggle('hidden', !show);
  }

  function openInvestmentModal(investment) {
    const errEl = document.getElementById('investmentFormError');
    errEl.classList.add('hidden');
    populateInvestmentTypes(investment ? investment.type : 'cdb');
    if (investment) {
      document.getElementById('investmentModalTitle').textContent = 'Editar investimento';
      document.getElementById('investmentEditId').value = investment.id;
      document.getElementById('investmentName').value = investment.name || '';
      document.getElementById('investmentInstitution').value = investment.institution || '';
      document.getElementById('investmentTicker').value = investment.ticker || C.inferTickerFromInvestment(investment) || '';
      document.getElementById('investmentQuantity').value = Number(investment.quantity) > 0 ? formatQtyBR(investment.quantity) : '';
      document.getElementById('investmentInvested').value = ((investment.investedCents || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('investmentCurrent').value = ((investment.amountCents || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('investmentTarget').value = investment.targetCents > 0
        ? (investment.targetCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
      ui.investmentOwner = investment.owner || 'casal';
    } else {
      document.getElementById('investmentModalTitle').textContent = 'Novo investimento';
      document.getElementById('investmentEditId').value = '';
      document.getElementById('investmentName').value = '';
      document.getElementById('investmentInstitution').value = '';
      document.getElementById('investmentTicker').value = '';
      document.getElementById('investmentQuantity').value = '';
      document.getElementById('investmentInvested').value = '';
      document.getElementById('investmentCurrent').value = '';
      document.getElementById('investmentTarget').value = '';
      ui.investmentOwner = ui.ownerFilter === 'todos' ? 'casal' : ui.ownerFilter;
    }
    syncInvestmentVarFields();
    document.querySelectorAll('[data-investment-owner]').forEach((b) => b.classList.toggle('active', b.dataset.investmentOwner === ui.investmentOwner));
    document.getElementById('investmentModal').classList.remove('hidden');
    document.getElementById('investmentName').focus();
  }

  function openGoalMoveModal(goalId, type, entry) {
    const goal = (state.goals || []).find((g) => g.id === goalId);
    if (!goal) return;
    document.getElementById('goalMoveError').classList.add('hidden');
    document.getElementById('goalMoveGoalId').value = goalId;
    document.getElementById('goalMoveEntryId').value = entry ? entry.id : '';
    ui.moveType = entry ? entry.type : type;
    document.getElementById('goalMoveTitle').textContent = entry ? `Corrigir histórico · ${goal.name}` : goal.name;
    document.getElementById('goalMoveAmount').value = entry
      ? (entry.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : '';
    document.getElementById('goalMoveDate').value = entry ? entry.date : C.localDateISO(new Date());
    document.querySelectorAll('[data-move-type]').forEach((b) => b.classList.toggle('active', b.dataset.moveType === ui.moveType));
    document.getElementById('goalMoveModal').classList.remove('hidden');
    document.getElementById('goalMoveAmount').focus();
  }

  function syncBillRecurrenceUi(editingBill) {
    document.querySelectorAll('[data-bill-recurring]').forEach((b) => {
      b.classList.toggle('active', (b.dataset.billRecurring === 'true') === ui.billRecurring);
    });
    const endWrap = document.getElementById('billEndMonthWrap');
    if (endWrap) endWrap.classList.toggle('hidden', !ui.billRecurring);
    const startLbl = document.getElementById('billStartMonthLabel');
    if (startLbl) startLbl.textContent = ui.billRecurring ? 'Mês inicial' : 'Mês da conta';
    const scopeWrap = document.getElementById('billEditScopeWrap');
    if (scopeWrap) {
      const hasEditId = editingBill !== undefined
        ? Boolean(editingBill)
        : Boolean(document.getElementById('billEditId').value);
      scopeWrap.classList.toggle('hidden', !(hasEditId && ui.billRecurring));
    }
  }

  function updateBillDuePreview() {
    const prevEl = document.getElementById('billDuePreview');
    if (!prevEl) return;
    const rule = ui.billDueRule === 'business_day' ? 'business_day' : 'fixed';
    const maxDay = rule === 'business_day' ? 23 : 31;
    const rawVal = Math.trunc(Number(document.getElementById('billDueDay').value) || 1);
    const dayNum = Math.max(1, Math.min(maxDay, rawVal));
    const startVal = document.getElementById('billStartMonth')?.value || '';
    let baseY = ui.year;
    let baseM = ui.month;
    if (/^\d{4}-\d{2}$/.test(startVal)) {
      const [sy, sm] = startVal.split('-').map(Number);
      if (sy && sm) { baseY = sy; baseM = sm - 1; }
    }
    const samples = [];
    const count = ui.billRecurring ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const idx = ymIndex(baseY, baseM) + i;
      const y = Math.floor(idx / 12);
      const m = ((idx % 12) + 12) % 12;
      const res = C.resolveBillDueDate({ dueRule: rule, dueDay: dayNum }, y, m);
      const mShort = C.MONTHS[m] ? C.MONTHS[m].short : String(m + 1).padStart(2, '0');
      const note = res.anticipatedFromWeekend
        ? ` (antecipado de ${res.originalWeekday === 0 ? 'dom.' : 'sáb.'} ${String(res.originalDay).padStart(2, '0')})`
        : '';
      samples.push(`${mShort}/${y}: ${formatWeekdayShort(res.dueDateISO)} ${C.formatDateBR(res.dueDateISO)}${note}`);
    }
    prevEl.textContent = samples.join(' · ');
  }

  function syncBillDueRuleUi() {
    const rule = ui.billDueRule === 'business_day' ? 'business_day' : 'fixed';
    document.querySelectorAll('[data-bill-due-rule]').forEach((b) => {
      b.classList.toggle('active', b.dataset.billDueRule === rule);
    });
    const inp = document.getElementById('billDueDay');
    const lbl = document.getElementById('billDueDayLabel');
    const hint = document.getElementById('billDueRuleHint');
    const shortcuts = document.getElementById('billBizDayShortcuts');
    if (rule === 'business_day') {
      if (lbl) lbl.textContent = 'Qual dia útil do mês (1 a 23)';
      if (inp) {
        inp.max = '23';
        if (Number(inp.value) > 23 || Number(inp.value) < 1) inp.value = '4';
      }
      if (shortcuts) shortcuts.classList.remove('hidden');
      if (hint) hint.textContent = 'Considera segunda a sexta-feira úteis (pulando feriados nacionais bancários).';
    } else {
      if (lbl) lbl.textContent = ui.billType === 'income' ? 'Dia do recebimento (1 a 31)' : 'Dia do vencimento (1 a 31)';
      if (inp) {
        inp.max = '31';
        if (Number(inp.value) < 1 || Number(inp.value) > 31) inp.value = '10';
      }
      if (shortcuts) shortcuts.classList.add('hidden');
      if (hint) hint.textContent = 'Se cair no sábado ou domingo, antecipa automaticamente para a sexta-feira anterior.';
    }
    updateBillDuePreview();
  }

  function syncBillTypeUi(selectedCatId) {
    const type = ui.billType === 'income' ? 'income' : 'expense';
    document.querySelectorAll('[data-bill-type]').forEach((b) => {
      b.classList.toggle('active', b.dataset.billType === type);
    });
    populateBillCategories(selectedCatId, type);
    syncBillDueRuleUi();
  }

  function openBillModal(bill) {
    document.getElementById('billFormError').classList.add('hidden');
    const curKey = C.getMonthKey(ui.year, ui.month);
    const viewBill = bill ? C.resolveBillForMonth(bill, curKey) : null;
    const catSel = document.getElementById('billCategory');

    document.getElementById('billPresetGrid').innerHTML = C.BILL_PRESETS.map((p) =>
      `<button type="button" class="preset-btn" data-bill-preset="${C.escapeHtml(p.id)}">${C.escapeHtml(p.name)}</button>`
    ).join('') + '<button type="button" class="preset-btn" data-bill-preset="outra">Outra</button>';

    const scopeSel = document.getElementById('billEditScope');
    const startEl = document.getElementById('billStartMonth');
    const endEl = document.getElementById('billEndMonth');

    if (bill && viewBill) {
      document.getElementById('billModalTitle').textContent = 'Editar conta fixa';
      document.getElementById('billEditId').value = bill.id;
      document.getElementById('billName').value = viewBill.name;
      document.getElementById('billAmount').value = (viewBill.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      ui.billType = viewBill.type === 'income' ? 'income' : 'expense';
      ui.billDueRule = viewBill.dueRule === 'business_day' ? 'business_day' : 'fixed';
      document.getElementById('billDueDay').value = viewBill.dueDay;
      document.getElementById('billVariable').checked = Boolean(viewBill.variableAmount);
      ui.billOwner = viewBill.owner || 'casal';
      ui.billRecurring = bill.recurring !== false;
      if (startEl) startEl.value = bill.startMonth || curKey;
      if (endEl) endEl.value = bill.endMonth || '';
      if (scopeSel) {
        const nextIdx = ymIndex(ui.year, ui.month) + 1;
        const nextY = Math.floor(nextIdx / 12);
        const nextM = ((nextIdx % 12) + 12) % 12;
        const curLabel = `${C.MONTHS[ui.month].short}/${ui.year}`;
        const nextLabel = `${C.MONTHS[nextM].short}/${nextY}`;
        const isPaidCur = Boolean(state.billPayments && state.billPayments[curKey] && state.billPayments[curKey][bill.id]);
        scopeSel.innerHTML = `
          <option value="from_current">Este mês (${C.escapeHtml(curLabel)}) e seguintes</option>
          <option value="from_next">Próximos meses (a partir de ${C.escapeHtml(nextLabel)})</option>
          <option value="all">Todos os meses (desde o início)</option>
        `;
        scopeSel.value = isPaidCur ? 'from_next' : 'from_current';
        rebuildChipSelect(scopeSel);
      }
      syncBillTypeUi(viewBill.category || (ui.billType === 'income' ? 'salario' : 'casa'));
    } else {
      document.getElementById('billModalTitle').textContent = 'Nova conta';
      document.getElementById('billEditId').value = '';
      document.getElementById('billName').value = '';
      document.getElementById('billAmount').value = '';
      ui.billType = 'expense';
      ui.billDueRule = 'fixed';
      document.getElementById('billDueDay').value = '10';
      document.getElementById('billVariable').checked = false;
      ui.billOwner = ui.ownerFilter === 'todos' ? 'casal' : ui.ownerFilter;
      ui.billRecurring = true;
      if (startEl) startEl.value = curKey;
      if (endEl) endEl.value = '';
      syncBillTypeUi('casa');
    }
    document.querySelectorAll('[data-bill-owner]').forEach((b) => b.classList.toggle('active', b.dataset.billOwner === ui.billOwner));
    syncBillRecurrenceUi(Boolean(bill));
    syncChipSelect(catSel);
    updateBillDuePreview();
    document.getElementById('billModal').classList.remove('hidden');
    document.getElementById('billName').focus();
  }

  function markBillPaid(bill, amountCents, payDateISO) {
    const monthKey = C.getMonthKey(ui.year, ui.month);
    const txId = 'tx_bill_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const txType = bill.type === 'income' ? 'income' : 'expense';
    const fallbackCat = txType === 'income' ? 'salario' : 'casa';

    state.transactions.push({
      id: txId,
      type: txType,
      amountCents,
      category: bill.category || fallbackCat,
      owner: bill.owner || 'casal',
      description: bill.name,
      date: payDateISO,
      billId: bill.id,
      billMonth: monthKey,
      createdAt: Date.now()
    });
    state.billPayments = state.billPayments || {};
    state.billPayments[monthKey] = state.billPayments[monthKey] || {};
    state.billPayments[monthKey][bill.id] = { txId, amountCents, date: payDateISO };
    rememberDescription(txType, bill.name);
    saveState();
    render();
  }

  function unmarkBillPaid(billId) {
    const monthKey = C.getMonthKey(ui.year, ui.month);
    const paidMap = state.billPayments && state.billPayments[monthKey];
    const payment = paidMap && paidMap[billId];
    if (!payment) return;
    delete paidMap[billId];
    if (!Object.keys(paidMap).length) delete state.billPayments[monthKey];
    if (payment.txId) {
      const txIdx = (state.transactions || []).findIndex((t) => t.id === payment.txId);
      if (txIdx !== -1) {
        const linkedTx = state.transactions[txIdx];
        if (isBillGeneratedTransaction(linkedTx)) {
          state.transactions.splice(txIdx, 1);
        } else {
          delete linkedTx.billId;
          delete linkedTx.billMonth;
        }
      }
    }
    saveState();
    render();
  }

  function removeBillAndLinks(billId) {
    state.bills = (state.bills || []).filter((b) => b.id !== billId);
    state.billPayments = state.billPayments || {};
    Object.keys(state.billPayments).forEach((monthKey) => {
      const monthMap = state.billPayments[monthKey];
      if (!monthMap || !monthMap[billId]) return;
      delete monthMap[billId];
      if (!Object.keys(monthMap).length) delete state.billPayments[monthKey];
    });
    (state.transactions || []).forEach((t) => {
      if (t.billId !== billId) return;
      delete t.billId;
      delete t.billMonth;
    });
  }

  function handleToggleBill(billId) {
    const bills = C.getMonthBillsStatus(state, ui.year, ui.month, 'todos');
    const bill = bills.find((b) => b.id === billId);
    if (!bill) return;

    if (bill.payment) {
      unmarkBillPaid(bill.id);
      return;
    }

    const today = new Date();
    const defaultPayDate = (bill.dueRule === 'business_day' || bill.anticipatedFromWeekend)
      ? bill.dueDateISO
      : ((today.getFullYear() === ui.year && today.getMonth() === ui.month) ? C.localDateISO(today) : bill.dueDateISO);

    if (bill.variableAmount) {
      document.getElementById('billPayError').classList.add('hidden');
      document.getElementById('billPayId').value = bill.id;
      const payTitle = document.getElementById('billPayTitle');
      if (payTitle) payTitle.textContent = bill.type === 'income' ? 'Receber lançamento' : 'Pagar conta';
      document.getElementById('billPayTitle').textContent = `Pagar · ${bill.name}`;
      document.getElementById('billPayDesc').textContent = `${C.MONTHS[ui.month].name}/${ui.year} · valor estimado ${C.formatBRL(bill.amountCents)}`;
      document.getElementById('billPayAmount').value = (bill.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('billPayDate').value = defaultPayDate;
      document.getElementById('billPayModal').classList.remove('hidden');
      document.getElementById('billPayAmount').focus();
      return;
    }

    markBillPaid(bill, bill.amountCents, defaultPayDate);
  }

  function deleteTransaction(id) {
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const [removed] = state.transactions.splice(idx, 1);
    let removedPayment = null;
    if (removed.billId && removed.billMonth && state.billPayments && state.billPayments[removed.billMonth]) {
      removedPayment = state.billPayments[removed.billMonth][removed.billId] || null;
      delete state.billPayments[removed.billMonth][removed.billId];
    }
    saveState();
    render();
    showUndoToast('Lançamento excluído.', () => {
      state.transactions.splice(Math.min(idx, state.transactions.length), 0, removed);
      if (removedPayment && removed.billId && removed.billMonth) {
        state.billPayments = state.billPayments || {};
        state.billPayments[removed.billMonth] = state.billPayments[removed.billMonth] || {};
        state.billPayments[removed.billMonth][removed.billId] = removedPayment;
      }
    });
  }

  function deleteGoalHistoryEntry(goalId, entryId) {
    const goal = (state.goals || []).find((g) => g.id === goalId);
    if (!goal) return;
    const idx = (goal.history || []).findIndex((h) => h.id === entryId);
    if (idx === -1) return;
    const [removed] = goal.history.splice(idx, 1);
    saveState();
    render();
    showUndoToast('Registro do histórico excluído.', () => {
      goal.history.splice(Math.min(idx, goal.history.length), 0, removed);
    });
  }

  function showCloudStatus(msg, isError) {
    const el = document.getElementById('cloudStatus');
    if (!el) return;
    el.textContent = msg;
    el.className = `status-msg ${isError ? 'err' : 'ok'}`;
  }

  function setCloudStatus(msg, isError) {
    showCloudStatus(msg, isError);
  }

  function validateCloudInputs() {
    const rawUrl = document.getElementById('cloudUrlInput').value.trim();
    const token = document.getElementById('cloudTokenInput').value.trim();
    const urlCheck = C.normalizeAppsScriptUrl(rawUrl);
    if (!urlCheck.ok) {
      showCloudStatus(urlCheck.error || 'Informe uma URL válida do Google Apps Script (.../exec).', true);
      return null;
    }
    const url = urlCheck.url;
    if (document.getElementById('cloudUrlInput').value.trim() !== url) {
      document.getElementById('cloudUrlInput').value = url;
    }
    if (token.length < 16) {
      showCloudStatus('Informe um token válido de pelo menos 16 caracteres.', true);
      return null;
    }
    const prev = loadCloudConfig();
    if (prev.url !== url || prev.token !== token) {
      saveCloudPatch({
        url,
        token,
        lastLocalHash: '',
        lastRemoteHash: '',
        lastSyncAt: 0,
        lastRemoteUpdatedAt: '',
        cloudHasManifest: false
      });
    } else {
      saveCloudConfig(url, token);
    }
    return { url, token };
  }

  function updateSplitPreview() {
    const enabled = document.getElementById('purchaseSplitToggle').checked;
    document.getElementById('purchaseSplitBox').classList.toggle('hidden', !enabled);
    if (!enabled) return;
    const totalCents = C.parseBRL(document.getElementById('purchaseTotal').value) || 0;
    const amt1Cents = C.parseBRL(document.getElementById('purchaseSplitAmt1').value) || 0;
    const restCents = Math.max(0, totalCents - amt1Cents);
    const m2 = document.getElementById('purchaseSplitMethod2').value.toUpperCase();
    document.getElementById('purchaseSplitPreview').textContent = `Restante na 2ª forma ${m2}: ${C.formatBRL(restCents)}`;
  }

  function updatePurchaseSefazBox() {
    const box = document.getElementById('purchaseNfeBox');
    const link = document.getElementById('purchaseSefazLink');
    const copyBtn = document.getElementById('btnCopySefazLink');
    const url = document.getElementById('purchaseNfeUrl').value.trim();
    const key = document.getElementById('purchaseNfeKey').value.trim();
    if (!box) return;
    const hasValue = Boolean(url || key);
    box.classList.toggle('hidden', !hasValue);
    if (!hasValue) return;
    if (url) {
      link.href = url;
      link.classList.remove('hidden');
    } else {
      link.classList.add('hidden');
      link.removeAttribute('href');
    }
    copyBtn.textContent = url ? 'Copiar link da SEFAZ' : 'Copiar chave da nota';
  }

  function renderPurchaseItemsPreview() {
    const itemsBox = document.getElementById('purchaseItemsPreview');
    if (!itemsBox) return;
    const items = Array.isArray(ui.pendingPurchaseItems) ? ui.pendingPurchaseItems : [];
    if (!items.length) {
      itemsBox.innerHTML = '';
      itemsBox.classList.add('hidden');
      return;
    }
    itemsBox.classList.add('purchase-items-scroll');
    itemsBox.innerHTML = `<div class="page-sub" style="margin:0 0 4px;">Itens da nota · ${items.length}</div>` + items.map((it) => {
      const qty = Number(it.quantity) > 0 ? Number(it.quantity) : 1;
      const unit = String(it.unit || 'UN');
      const total = Number(it.totalPrice) || 0;
      const unitPrice = Number(it.unitPrice) || (qty > 0 ? total / qty : total);
      const qtyLabel = qty.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
      return `<div class="purchase-item-row"><div class="purchase-item-main"><strong>${C.escapeHtml(cleanUiText(it.name || it.description || 'Produto'))}</strong><div class="page-sub">${qtyLabel} ${C.escapeHtml(unit)} × ${C.escapeHtml(B.formatCurrencyBRL(unitPrice))}</div></div><strong>${C.escapeHtml(B.formatCurrencyBRL(total))}</strong></div>`;
    }).join('');
    itemsBox.classList.remove('hidden');
  }

  function openPurchaseModal(p) {
    document.getElementById('purchaseFormError').classList.add('hidden');
    ui.pendingPurchaseItems = p && Array.isArray(p.items) ? p.items.slice() : [];
    if (p) {
      document.getElementById('purchaseModalTitle').textContent = p.id ? 'Editar nota / compra' : 'Confirmar nota lida';
      document.getElementById('purchaseEditId').value = p.id || '';
      document.getElementById('purchaseNfeKey').value = p.nfeKey || '';
      document.getElementById('purchaseNfeUrl').value = p.nfeUrl || p.rawUrl || '';
      document.getElementById('purchaseMarket').value = p.marketName || '';
      document.getElementById('purchaseTotal').value = p.total
        ? Number(p.total).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
      document.getElementById('purchaseDate').value = p.date || C.localDateISO(new Date());
      document.getElementById('purchaseMethod').value = p.paymentMethod || 'va';
      document.getElementById('purchaseNotes').value = p.notes || '';
      const sp = p.splitPayment;
      document.getElementById('purchaseSplitToggle').checked = Boolean(sp && sp.enabled);
      document.getElementById('purchaseSplitAmt1').value = sp && sp.enabled
        ? Number(sp.amount1).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
      if (sp && sp.method2) document.getElementById('purchaseSplitMethod2').value = sp.method2;
      const fState = F ? F.ensureFaturasState(state) : null;
      const pDesc = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
      const detCat = resolveStandardExpenseCat(fState, pDesc, p.id ? 'nfe_' + p.id : null, 'alimentacao', p.category);
      populatePurchaseCategories(detCat ? detCat.id : 'alimentacao');
    } else {
      document.getElementById('purchaseModalTitle').textContent = 'Lançar compra / nota';
      document.getElementById('purchaseEditId').value = '';
      document.getElementById('purchaseNfeKey').value = '';
      document.getElementById('purchaseNfeUrl').value = '';
      document.getElementById('purchaseMarket').value = '';
      document.getElementById('purchaseTotal').value = '';
      document.getElementById('purchaseDate').value = C.localDateISO(new Date());
      document.getElementById('purchaseMethod').value = 'va';
      document.getElementById('purchaseNotes').value = '';
      document.getElementById('purchaseSplitToggle').checked = false;
      document.getElementById('purchaseSplitAmt1').value = '';
      populatePurchaseCategories('alimentacao');
    }
    updatePurchaseSefazBox();
    renderPurchaseItemsPreview();
    updateSplitPreview();
    syncAllChipSelects();
    document.getElementById('purchaseModal').classList.remove('hidden');
  }

  function deletePurchase(id) {
    const idx = (state.purchases || []).findIndex((p) => p.id === id);
    if (idx === -1) return;
    const [removed] = state.purchases.splice(idx, 1);
    state.deletedPurchaseIds = state.deletedPurchaseIds || {};
    state.deletedPurchaseIds[id] = Date.now();
    saveState();
    render();
    showUndoToast('Nota excluída.', () => {
      state.purchases.splice(Math.min(idx, state.purchases.length), 0, removed);
      delete state.deletedPurchaseIds[id];
    });
  }

  function stopQrCamera() {
    clearInterval(ui.qrInterval);
    ui.qrInterval = null;
    ui.qrScanBusy = false;
    if (ui.qrStream) {
      ui.qrStream.getTracks().forEach((t) => t.stop());
      ui.qrStream = null;
    }
    const video = document.getElementById('qrVideo');
    if (video) video.srcObject = null;
  }

  function openQrScannerModal(options) {
    const opts = options || {};
    const statusEl = document.getElementById('qrStatusMsg');
    ui.lastQrInfo = null;
    ui.lastQrUrl = '';
    document.getElementById('qrManualInput').value = '';
    document.getElementById('btnQrContinueWithoutItems').classList.add('hidden');
    statusEl.textContent = 'Aponte a câmera para o QR Code da nota, envie uma foto ou cole o link. Se os itens não vierem, abra a nota na SEFAZ, copie os dados e toque em Colar da SEFAZ.';
    document.getElementById('qrModal').classList.remove('hidden');
    if (opts.startCamera === false) {
      stopQrCamera();
      statusEl.textContent = 'Toque em Colar da SEFAZ para ler os dados copiados.';
    } else {
      startQrCamera();
    }
  }

  function openQrPasteFlow() {
    openQrScannerModal({ startCamera: false });
    document.getElementById('qrStatusMsg').textContent = 'Lendo os dados copiados da SEFAZ…';
    pasteSefazFromClipboard();
  }

  function looksLikeNfceCode(text) {
    if (!text || typeof text !== 'string') return false;
    const t = text.trim();
    if (/[?&](?:p|chaveConsulta|chNFe)=\d{44}/i.test(t)) return true;
    if (/\d{44}/.test(t.replace(/[\s.\-]/g, ''))) return true;
    if (t.includes('<tr') || t.includes('txtTit') || t.includes('txtTopo') || /<table|<html/i.test(t)) return true;
    if (t.includes('CNPJ:') || /CNPJ\s*:/i.test(t)) {
      if (/(?:NFC-?e|Cupom|Nota\s+Fiscal|Chave\s+de\s+acesso|Valor\s+a\s+pagar|Forma\s+de\s+pagamento|Qtde)/i.test(t)) return true;
    }
    if (/(?:Qtde|Qtd|Quant)\.?\s*:/i.test(t) && /(?:Vl\.?\s*Unit|Vl\.?\s*Total|Valor\s+a\s+pagar|Valor\s+Total)/i.test(t)) return true;
    if (/(?:NFC-?e|Cupom\s+Fiscal|Nota\s+Fiscal)/i.test(t) && /(?:R\$|Valor|TOTAL)/i.test(t)) return true;
    if (/^https?:\/\//i.test(t) && /(nfce|fazenda|sefaz|consulta|qrcode)/i.test(t)) return true;
    return false;
  }

  function mergeNfceFallback(base, parsed) {
    const b = base && typeof base === 'object' ? base : {};
    const p = parsed && typeof parsed === 'object' ? parsed : {};
    const out = { ...b, ...p };
    if (!out.rawUrl) out.rawUrl = b.rawUrl || '';
    if (!out.nfeKey) out.nfeKey = b.nfeKey || '';
    if (!out.cnpj) out.cnpj = b.cnpj || '';
    if (!out.marketName || /^Supermercado(?:\s|\(|$)/i.test(out.marketName)) out.marketName = b.marketName || out.marketName || 'Supermercado';
    if (!Number(out.total) && Number(b.total)) out.total = Number(b.total);
    if (!Array.isArray(out.items) || !out.items.length) out.items = Array.isArray(b.items) ? b.items : [];
    if (!out.date) out.date = b.date || '';
    if (!out.paymentMethod) out.paymentMethod = b.paymentMethod || 'va';
    return out;
  }

  async function processScannedText(rawText) {
    if (!B) return;
    const statusEl = document.getElementById('qrStatusMsg');
    try {
      if (!looksLikeNfceCode(rawText)) {
        statusEl.textContent = 'Esse QR Code não parece ser de uma NFC-e ou SAT. Aponte para o QR do cupom fiscal.';
        return;
      }
      document.getElementById('btnQrContinueWithoutItems').classList.add('hidden');
      let parsed = B.parseNfceQrCodeText(rawText);
      if (parsed.rawUrl) {
        ui.lastQrInfo = parsed;
      } else {
        parsed = mergeNfceFallback(ui.lastQrInfo, parsed);
      }
      if (parsed.rawUrl) {
        ui.lastQrUrl = parsed.rawUrl;
        const manualEl = document.getElementById('qrManualInput');
        if (manualEl && !manualEl.value.trim()) manualEl.value = parsed.rawUrl;
      } else if (/^https?:\/\//i.test(String(rawText || '').trim())) {
        ui.lastQrUrl = String(rawText).trim();
      } else if (parsed.portalUrl) {
        ui.lastQrUrl = parsed.portalUrl;
      }

      // SAT CF-e (São Paulo, modelo 59) não possui URL pública com itens — já traz mercado, data e valor total no próprio QR
      if (parsed.isSatCfe && !parsed.rawUrl && Number(parsed.total) > 0 && !parsed.items.length) {
        stopQrCamera();
        document.getElementById('qrModal').classList.add('hidden');
        openPurchaseModal(parsed);
        return;
      }

      let onlineResult = null;
      if (parsed.rawUrl && !parsed.items.length) {
        ui.lastQrInfo = parsed;
        stopQrCamera();
        statusEl.textContent = 'QR lido! Consultando itens da nota na SEFAZ…';
        const cfg = loadCloudConfig();
        onlineResult = await B.fetchNfceDetailsOnline(parsed.rawUrl, { sheetsUrl: cfg.url, sheetsToken: cfg.token });
        if (onlineResult && ((onlineResult.items && onlineResult.items.length) || Number(onlineResult.total) > 0)) {
          parsed = mergeNfceFallback(parsed, onlineResult);
        }
      }

      if (Array.isArray(parsed.items) && parsed.items.length) {
        stopQrCamera();
        document.getElementById('qrModal').classList.add('hidden');
        openPurchaseModal(parsed);
        return;
      }

      stopQrCamera();
      ui.lastQrInfo = parsed;
      document.getElementById('btnQrContinueWithoutItems').classList.remove('hidden');

      const errCode = onlineResult && onlineResult.errorCode ? String(onlineResult.errorCode) : '';
      const isCaptcha = Boolean(onlineResult && (onlineResult.captchaRequired || errCode === 'SEFAZ_CAPTCHA'));
      const cfg = loadCloudConfig();
      if (isCaptcha) {
        statusEl.textContent = 'QR lido! A SEFAZ pediu verificação humana (CAPTCHA). Toque em "Abrir na SEFAZ", resolva na página, copie os dados e toque em "Colar da SEFAZ" (ou use "Continuar sem itens").';
      } else if (errCode === 'SEFAZ_AUTH_REQUIRED') {
        statusEl.textContent = 'QR lido, mas o Apps Script ainda precisa de permissão externa: execute "autorizarNfce" uma vez no Apps Script e reimplante. Por enquanto, toque em "Abrir na SEFAZ", copie a nota e use "Colar da SEFAZ".';
      } else if (errCode === 'BRIDGE_OUTDATED') {
        statusEl.textContent = 'QR lido, mas o Apps Script da planilha está em uma versão antiga. Reimplante o apps_script.gs atualizado — ou toque em "Abrir na SEFAZ", copie a nota e use "Colar da SEFAZ".';
      } else if (parsed.rawUrl && !cloudConfigValid(cfg)) {
        statusEl.textContent = 'QR lido! Para busca automática na SEFAZ, conecte a planilha em Configurações. Você pode tocar em "Abrir na SEFAZ", copiar a nota e usar "Colar da SEFAZ" (ou "Continuar sem itens").';
      } else if (parsed.rawUrl) {
        const firstReason = onlineResult && Array.isArray(onlineResult.fetchErrors) && onlineResult.fetchErrors.length
          ? ` (${onlineResult.fetchErrors[0]})`
          : '';
        statusEl.textContent = `QR lido, mas a SEFAZ não entregou os itens automaticamente${firstReason}. Toque em "Abrir na SEFAZ", copie os dados da página e toque em "Colar da SEFAZ" — ou use "Continuar sem itens".`;
      } else {
        statusEl.textContent = 'Não encontrei os itens da nota. Toque em "Abrir na SEFAZ", copie os dados da página e toque em "Colar da SEFAZ" — ou use "Continuar sem itens".';
      }
    } catch (err) {
      statusEl.textContent = err && err.message ? err.message : 'Não foi possível ler os dados da nota.';
    }
  }

  let jsQrLoadPromise = null;
  function ensureJsQrLoaded() {
    if (typeof window.jsQR === 'function') return Promise.resolve(true);
    if (jsQrLoadPromise) return jsQrLoadPromise;
    jsQrLoadPromise = new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = './vendor/jsqr.min.js';
      sc.async = true;
      sc.onload = () => resolve(typeof window.jsQR === 'function');
      sc.onerror = () => { jsQrLoadPromise = null; resolve(false); };
      document.head.appendChild(sc);
    });
    return jsQrLoadPromise;
  }

  async function startQrCamera() {
    const statusEl = document.getElementById('qrStatusMsg');
    const video = document.getElementById('qrVideo');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent = 'Câmera indisponível neste navegador. Use Foto do cupom ou cole o link.';
      return;
    }
    stopQrCamera();
    if (!window.BarcodeDetector) ensureJsQrLoaded();
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      ui.qrStream = stream;
      video.srcObject = ui.qrStream;
      await video.play();
      statusEl.textContent = 'Aponte para o QR Code da nota…';

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const detector = window.BarcodeDetector ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
      let ignoredCodeAt = 0;

      ui.qrInterval = setInterval(async () => {
        if (!ui.qrStream || video.readyState < 2 || !ctx || ui.qrScanBusy) return;
        const vw = video.videoWidth || 0;
        const vh = video.videoHeight || 0;
        if (!vw || !vh) return;
        ui.qrScanBusy = true;
        try {
          // Escaneia o quadro completo em resolução proporcional para não cortar QR Codes deslocados
          const scale = Math.min(1, 900 / Math.max(vw, vh));
          const cw = Math.max(120, Math.round(vw * scale));
          const ch = Math.max(120, Math.round(vh * scale));
          canvas.width = cw;
          canvas.height = ch;
          ctx.drawImage(video, 0, 0, vw, vh, 0, 0, cw, ch);
          let foundValue = '';
          if (detector) {
            try {
              const found = await detector.detect(canvas);
              if (found && found[0] && found[0].rawValue) foundValue = found[0].rawValue;
            } catch (_) {}
          }
          if (!foundValue && typeof window.jsQR === 'function') {
            const img = ctx.getImageData(0, 0, cw, ch);
            const qr = window.jsQR(img.data, cw, ch, { inversionAttempts: 'attemptBoth' });
            if (qr && qr.data) foundValue = qr.data;
          }
          if (foundValue) {
            if (looksLikeNfceCode(foundValue)) {
              stopQrCamera();
              processScannedText(foundValue);
            } else if (Date.now() - ignoredCodeAt > 4000) {
              ignoredCodeAt = Date.now();
              statusEl.textContent = 'QR Code lido, mas não é de NFC-e. Aponte para o QR do cupom fiscal.';
            }
          }
        } finally {
          ui.qrScanBusy = false;
        }
      }, 220);
    } catch {
      statusEl.textContent = 'Permissão de câmera negada. Use Foto do cupom ou cole a URL.';
    }
  }

  function decodeQrFromPhotoFile(file) {
    if (!file) return;
    const statusEl = document.getElementById('qrStatusMsg');
    statusEl.textContent = 'Lendo QR Code da foto...';
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        if (window.BarcodeDetector) {
          try {
            const det = new window.BarcodeDetector({ formats: ['qr_code'] });
            const res = await det.detect(img);
            if (res && res[0] && res[0].rawValue) {
              processScannedText(res[0].rawValue);
              return;
            }
          } catch (_) {}
        }
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (typeof window.jsQR !== 'function') await ensureJsQrLoaded();
        if (!ctx || typeof window.jsQR !== 'function') {
          statusEl.textContent = 'Leitor de foto indisponível; cole o link da SEFAZ abaixo.';
          return;
        }
        const regions = [
          { sx: 0, sy: 0, sw: img.width, sh: img.height, max: 1200 },
          { sx: 0, sy: Math.round(img.height * 0.45), sw: img.width, sh: Math.round(img.height * 0.55), max: 1000 },
          { sx: Math.round(img.width * 0.15), sy: Math.round(img.height * 0.2), sw: Math.round(img.width * 0.7), sh: Math.round(img.height * 0.6), max: 950 },
          { sx: 0, sy: 0, sw: img.width, sh: Math.round(img.height * 0.55), max: 1000 }
        ];
        for (const r of regions) {
          const scale = Math.min(1, r.max / Math.max(r.sw, r.sh));
          const tw = Math.max(80, Math.round(r.sw * scale));
          const th = Math.max(80, Math.round(r.sh * scale));
          canvas.width = tw;
          canvas.height = th;
          ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, tw, th);
          const d = ctx.getImageData(0, 0, tw, th);
          const qr = window.jsQR(d.data, tw, th, { inversionAttempts: 'attemptBoth' });
          if (qr && qr.data) {
            processScannedText(qr.data);
            return;
          }
        }
        statusEl.textContent = 'QR Code não encontrado na foto. Tente foto mais próxima ou cole a URL.';
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  async function readClipboardNfceContent() {
    if (navigator.clipboard && navigator.clipboard.read) {
      try {
        const clipItems = await navigator.clipboard.read();
        let plain = '';
        for (const item of clipItems) {
          if (item.types.includes('text/html')) {
            try {
              const blob = await item.getType('text/html');
              const html = await blob.text();
              if (looksLikeNfceCode(html) && /<table|txtTit|Item\s*\+|<tr/i.test(html)) {
                let valid = false;
                try {
                  const parsedHtml = B && B.parseNfceQrCodeText ? B.parseNfceQrCodeText(html) : null;
                  valid = Boolean(parsedHtml && ((parsedHtml.items && parsedHtml.items.length) || Number(parsedHtml.total) > 0));
                } catch (_) {}
                if (valid) return { text: html, isHtml: true };
              }
            } catch (_) {}
          }
          if (item.types.includes('text/plain')) {
            try {
              const blob = await item.getType('text/plain');
              plain = await blob.text();
            } catch (_) {}
          }
        }
        if (plain) return { text: plain, isHtml: false };
      } catch (_) {}
    }
    if (navigator.clipboard && navigator.clipboard.readText) {
      const text = await navigator.clipboard.readText();
      return text ? { text, isHtml: false } : null;
    }
    return null;
  }

  async function pasteSefazFromClipboard() {
    const statusEl = document.getElementById('qrStatusMsg');
    if (!navigator.clipboard) {
      statusEl.textContent = 'Seu navegador não permite colar automaticamente. Cole o link, o texto ou o HTML no campo abaixo.';
      return;
    }
    try {
      const content = await readClipboardNfceContent();
      if (!content || !content.text || !content.text.trim()) {
        statusEl.textContent = 'A área de transferência está vazia. Copie os dados da nota na SEFAZ e tente novamente.';
        return;
      }
      const text = content.text.trim();
      if (!content.isHtml) document.getElementById('qrManualInput').value = text;
      if (looksLikeNfceCode(text)) {
        statusEl.textContent = content.isHtml ? 'Dados da SEFAZ encontrados no HTML! Lendo a nota…' : 'Conteúdo da SEFAZ encontrado! Lendo a nota…';
        processScannedText(text);
      } else {
        statusEl.textContent = 'O texto colado não parece ser uma nota da SEFAZ. Confira o link, o texto ou o HTML.';
      }
    } catch {
      statusEl.textContent = 'Não foi possível ler a área de transferência. Cole o link, o texto ou o HTML no campo abaixo.';
    }
  }

  function openSefazFromQrModal() {
    const statusEl = document.getElementById('qrStatusMsg');
    const typed = document.getElementById('qrManualInput').value.trim();
    const fallbackPortal = ui.lastQrInfo && ui.lastQrInfo.portalUrl ? ui.lastQrInfo.portalUrl : '';
    const url = /^https?:\/\//i.test(typed)
      ? typed
      : (/^https?:\/\//i.test(ui.lastQrUrl || '') ? ui.lastQrUrl : fallbackPortal);
    if (!url) {
      statusEl.textContent = 'Nenhum link da SEFAZ disponível. Leia o QR Code ou cole o link no campo abaixo.';
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function openBenefitsAdjustModal() {
    if (!B) return;
    const cycleKey = ui.benefitsCycle || B.getCurrentBenefitCycleKey(state);
    const d = B.getMonthlyBenefitDetails(state, cycleKey);
    document.getElementById('benCycleInput').value = cycleKey;
    document.getElementById('benVaFixed').value = Number(d.vaDeposit).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const vaMonthOnlyEl = document.getElementById('benVaMonthOnly');
    if (vaMonthOnlyEl) vaMonthOnlyEl.checked = Boolean(d.hasCustomMonthVa || cycleKey === '2026-12');
    document.getElementById('benVrDaily').value = Number(d.vrDaily).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById('benVrDays').value = d.vrDays;
    document.getElementById('benCreditDate').value = d.creditDateFormatted.split('/').reverse().join('-');
    const autoRollEl = document.getElementById('benAutoRollover');
    if (autoRollEl) autoRollEl.checked = !d.hasManualRollover;
    document.getElementById('benVaRoll').value = Number(d.vaRollover).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById('benVrRoll').value = Number(d.vrRollover).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const rollFields = document.getElementById('benRolloverFields');
    if (rollFields && autoRollEl) rollFields.classList.toggle('hidden', autoRollEl.checked);
    document.getElementById('benefitsAdjustModal').classList.remove('hidden');
  }

  function openBenefitsHistoryModal() {
    if (!B) return;
    document.getElementById('benefitsExtraTitle').textContent = 'Histórico VA & VR';
    const hist = B.getBenefitsHistory(state);
    document.getElementById('benefitsExtraBody').innerHTML = hist.map((c) => `
      <div class="hist-row" style="flex-direction:column;align-items:stretch;gap:4px;">
        <div style="display:flex;justify-content:space-between;">
          <strong>${C.escapeHtml(c.cycleLabel)}</strong>
          <span>Crédito: ${C.escapeHtml(c.creditDateFormatted)}</span>
        </div>
        <div class="page-sub" style="margin:0;">
          VA: ${C.escapeHtml(B.formatCurrencyBRL(c.vaBalance))} livre de ${C.escapeHtml(B.formatCurrencyBRL(c.vaTotal))} ·
          VR: ${C.escapeHtml(B.formatCurrencyBRL(c.vrBalance))} livre de ${C.escapeHtml(B.formatCurrencyBRL(c.vrTotal))}
        </div>
      </div>
    `).join('');
    document.getElementById('benefitsExtraModal').classList.remove('hidden');
  }

  function openCloseCycleModal() {
    if (!B) return;
    const cycleKey = ui.benefitsCycle || B.getCurrentBenefitCycleKey(state);
    const d = B.getMonthlyBenefitDetails(state, cycleKey);
    document.getElementById('benefitsExtraTitle').textContent = `Encerrar ${d.cycleLabel}`;
    document.getElementById('benefitsExtraBody').innerHTML = `
      <p class="page-sub" style="margin-top:0;">Transfere o saldo livre atual, VA ${C.escapeHtml(B.formatCurrencyBRL(d.vaBalance))} e VR ${C.escapeHtml(B.formatCurrencyBRL(d.vrBalance))}, como sobra para o próximo ciclo.</p>
      <div class="field">
        <label for="closeCycleDateInput">Data em que o novo crédito caiu</label>
        <input id="closeCycleDateInput" class="input" type="date" value="${C.localDateISO(new Date())}">
      </div>
      <button type="button" class="btn" id="btnConfirmCloseCycle" style="width:100%;">Confirmar encerramento</button>
    `;
    document.getElementById('benefitsExtraModal').classList.remove('hidden');
  }

  function shiftPeriod(months) {
    const idx = Math.max(PERIOD_FLOOR, ymIndex(ui.year, ui.month) + Number(months || 0));
    ui.year = Math.floor(idx / 12);
    ui.month = ((idx % 12) + 12) % 12;
    ui.userPickedPeriod = true;
    render();
  }

  function goToToday() {
    const active = getActivePeriod(new Date());
    ui.year = active.year;
    ui.month = active.month;
    ui.userPickedPeriod = false;
    render();
  }

  function handleFabClick() {
    if (ui.tab === 'metas') {
      if (ui.goalsSubTab === 'investimentos') openInvestmentModal(null);
      return;
    }
    if (ui.tab === 'contas') {
      openBillModal(null);
      return;
    }
    if (ui.tab === 'beneficios') {
      document.getElementById('benefitsQuickAddModal').classList.remove('hidden');
      return;
    }
    if (ui.tab === 'faturas') {
      ui.faturaSubTab = 'faturas';
      renderFaturasView();
      openFaturaEditModal({ mode: 'new' });
      return;
    }
    openTxModal(null);
  }

  function scrollActiveNavIntoView(instant) {
    if (window.innerWidth >= 768) return;
    const activeBtn = document.querySelector('.side-nav .nav-btn.active');
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  function switchTab(nextTab) {
    if (!ui.tabOrder.includes(nextTab) || nextTab === ui.tab) {
      ui.tab = nextTab;
      render();
      scrollActiveNavIntoView();
      return;
    }
    const prevIdx = ui.tabOrder.indexOf(ui.tab);
    const nextIdx = ui.tabOrder.indexOf(nextTab);
    const cls = nextIdx > prevIdx ? 'slide-from-right' : 'slide-from-left';
    ui.tab = nextTab;
    render();
    scrollActiveNavIntoView();
    const el = document.getElementById(`view-${nextTab}`);
    if (el) {
      el.classList.remove('slide-from-right', 'slide-from-left');
      void el.offsetWidth;
      el.classList.add(cls);
    }
  }

  // Mantém o botão Voltar do celular fechando o modal em vez de sair do app.
  let modalHistoryActive = false;
  let modalHistoryTimer = null;
  let ignoreNextPop = false;
  let modalOpenStack = [];

  function visibleModals() {
    return Array.from(document.querySelectorAll('.modal-bg')).filter((m) => !m.classList.contains('hidden'));
  }

  function syncModalHistory() {
    const visible = visibleModals();
    modalOpenStack = modalOpenStack.filter((m) => document.body.contains(m) && !m.classList.contains('hidden'));
    visible.forEach((m) => {
      if (!modalOpenStack.includes(m)) modalOpenStack.push(m);
    });
    const hasVisible = visible.length > 0;
    document.body.classList.toggle('modal-open', hasVisible);
    if (hasVisible && !modalHistoryActive) {
      modalHistoryActive = true;
      try { history.pushState({ ...(history.state || {}), financasModal: true }, ''); } catch (_) {}
    } else if (!hasVisible && modalHistoryActive) {
      modalHistoryActive = false;
      ignoreNextPop = true;
      try { history.back(); } catch (_) {}
    }
  }

  function scheduleModalHistorySync() {
    clearTimeout(modalHistoryTimer);
    modalHistoryTimer = setTimeout(syncModalHistory, 0);
  }

  function closeTopModal() {
    let top = modalOpenStack[modalOpenStack.length - 1];
    if (top && top.classList.contains('hidden')) top = null;
    if (!top) {
      const modals = visibleModals();
      top = modals[modals.length - 1] || null;
    }
    if (!top) return false;
    modalOpenStack = modalOpenStack.filter((m) => m !== top);
    top.classList.add('hidden');
    if (top.id === 'qrModal') stopQrCamera();
    return true;
  }

  function initModalBackGuard() {
    const observer = new MutationObserver(scheduleModalHistorySync);
    document.querySelectorAll('.modal-bg').forEach((m) => {
      observer.observe(m, { attributes: true, attributeFilter: ['class'] });
    });
    window.addEventListener('popstate', () => {
      if (ignoreNextPop) {
        ignoreNextPop = false;
        return;
      }
      if (modalHistoryActive || visibleModals().length) {
        modalHistoryActive = false;
        closeTopModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && visibleModals().length) closeTopModal();
    });
  }

  function navigateFromReport(el) {
    const scrollTop = () => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    const openGastosFiltered = (origin, cat, month, search) => {
      if (!F) return;
      ui.gastosOrigin = origin || 'all';
      ui.gastosCat = cat || 'all';
      ui.gastosMonth = month || 'all';
      ui.gastosSearch = search || '';
      ui.gastosOnlyUncat = false;
      const originSel = document.getElementById('gastosOriginSelect');
      if (originSel) {
        originSel.value = ui.gastosOrigin;
        syncChipSelect(originSel);
      }
      const searchEl = document.getElementById('gastosSearchInput');
      if (searchEl) searchEl.value = ui.gastosSearch;
      renderGastosCategorization(F.ensureFaturasState(state));
      requestAnimationFrame(() => {
        const listEl = document.getElementById('gastosItemsList');
        const target = (listEl && listEl.closest('.card')) || listEl;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };

    const expenseSource = el.dataset.reportExpense;
    if (expenseSource) {
      const mk = el.dataset.expenseMonth || '';
      const mIdx = Number(el.dataset.expenseMidx || 0);
      if (expenseSource === 'faturas') {
        ui.faturaSubTab = 'faturas';
        ui.faturaFilter = 'all';
        if (mIdx >= 1) ui.expandedFaturaMonths = new Set([mIdx]);
        switchTab('faturas');
        requestAnimationFrame(() => {
          const monthBtn = mIdx >= 1 ? document.querySelector(`[data-fatura-toggle-month="${mIdx}"]`) : null;
          if (monthBtn) monthBtn.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      } else if (expenseSource === 'extrato') {
        if (/^\d{4}-\d{2}$/.test(mk)) {
          ui.year = Number(mk.slice(0, 4));
          ui.month = Number(mk.slice(5, 7)) - 1;
        }
        ui.typeFilter = 'expense';
        switchTab('extrato');
        requestAnimationFrame(() => {
          const list = document.getElementById('extratoList');
          if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      } else if (expenseSource === 'beneficios') {
        if (/^\d{4}-\d{2}$/.test(mk)) ui.benefitsCycle = mk;
        switchTab('beneficios');
        requestAnimationFrame(() => {
          const box = document.getElementById('purchasesListBox');
          if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
      return;
    }

    const nav = el.dataset.reportNav;
    if (!nav) return;
    if (nav === 'extrato-income') {
      ui.typeFilter = 'income';
      switchTab('extrato');
      scrollTop();
    } else if (nav === 'extrato-expense') {
      ui.typeFilter = 'expense';
      switchTab('extrato');
      scrollTop();
    } else if (nav === 'extrato-all') {
      ui.typeFilter = 'all';
      switchTab('extrato');
      scrollTop();
    } else if (nav === 'faturas') {
      ui.faturaSubTab = 'faturas';
      switchTab('faturas');
      scrollTop();
    } else if (nav === 'beneficios') {
      switchTab('beneficios');
      scrollTop();
    } else if (nav === 'contas') {
      switchTab('contas');
      scrollTop();
    } else if (nav === 'metas') {
      ui.goalsSubTab = 'simulador';
      saveUiPrefs();
      switchTab('metas');
      scrollTop();
    } else if (nav === 'investimentos') {
      ui.goalsSubTab = 'investimentos';
      saveUiPrefs();
      switchTab('metas');
      scrollTop();
    } else if (nav === 'gastos-all') {
      openGastosFiltered('all', 'all', 'all', '');
    } else if (nav === 'gastos-cat') {
      openGastosFiltered('all', el.dataset.reportCat || 'all', 'all', '');
    } else if (nav === 'gastos-method') {
      openGastosFiltered('extrato', 'all', 'all', el.dataset.reportMethod || '');
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tab === 'metas') {
          ui.goalsSubTab = 'simulador';
          saveUiPrefs();
        }
        switchTab(btn.dataset.tab);
      });
    });

    // Gesto de carrossel (swipe horizontal no celular) para trocar de aba
    let touchStartX = 0;
    let touchStartY = 0;
    let touchIgnore = false;
    const mainArea = document.querySelector('.main-area');
    if (mainArea) {
      mainArea.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) { touchIgnore = true; return; }
        const hasOpenModal = Array.from(document.querySelectorAll('.modal-bg')).some((m) => !m.classList.contains('hidden'));
        if (hasOpenModal || e.target.closest('input, textarea, select, .svg-bars-wrap, .cal-grid')) {
          touchIgnore = true;
          return;
        }
        touchIgnore = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      mainArea.addEventListener('touchend', (e) => {
        if (touchIgnore || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 58 || Math.abs(dy) > 70 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        const curIdx = ui.tabOrder.indexOf(ui.tab);
        if (curIdx === -1) return;
        const nextIdx = dx < 0 ? curIdx + 1 : curIdx - 1;
        if (nextIdx >= 0 && nextIdx < ui.tabOrder.length) {
          switchTab(ui.tabOrder[nextIdx]);
        }
      }, { passive: true });
    }

    document.getElementById('btnGoExtrato').addEventListener('click', () => {
      ui.tab = 'extrato';
      render();
    });
    document.getElementById('btnGoContas').addEventListener('click', () => {
      ui.tab = 'contas';
      render();
    });
    const btnGoBen = document.getElementById('btnGoBeneficios');
    if (btnGoBen) {
      btnGoBen.addEventListener('click', () => {
        ui.tab = 'beneficios';
        render();
      });
    }
    document.getElementById('btnSyncFisioHome').addEventListener('click', () => {
      const cfg = loadCloudConfig();
      if (!cfg.fisioUrl || !cfg.fisioToken) {
        ui.tab = 'backup';
        render();
        document.getElementById('fisioUrlInput').focus();
      } else {
        syncScarletFisio(false);
      }
    });
    document.getElementById('btnLaunchFisioReal').addEventListener('click', () => {
      if (!S) return;
      const res = S.resolveFisioCaixaMes(state.scarletFisio, ui.year, ui.month);
      openTxModal(null);
      ui.modalType = 'income';
      ui.modalOwner = 'scarlet';
      ui.txCategoryManual = true;
      updateTxDescriptionLabel('income');
      document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b.dataset.txType === 'income'));
      document.querySelectorAll('[data-tx-owner]').forEach((b) => b.classList.toggle('active', b.dataset.txOwner === 'scarlet'));
      populatePaymentMethods('income', 'pix');
      populateModalCategories('fisio_scarlet');
      document.getElementById('txDescription').value = `Atendimentos Fisio · comp. ${res.prevLabel || ''}`.trim();
      refreshTxDescriptionSuggestions();
      updateTxBillField();
      const hint = document.getElementById('txCatAutoHint');
      if (hint && res.valor > 0) {
        hint.textContent = `Previsão vinda do Fisio · ${res.prevLabel}: ${formatBRLNumber(res.valor)} — digite o valor real recebido`;
        hint.classList.remove('hidden');
      }
      document.getElementById('txAmount').focus();
    });

    document.querySelectorAll('[data-owner-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prevActive = getActivePeriod();
        const wasOnActive = !ui.userPickedPeriod || (ui.year === prevActive.year && ui.month === prevActive.month);
        ui.ownerFilter = btn.dataset.ownerFilter;
        if (wasOnActive) {
          const nextActive = getActivePeriod();
          ui.year = nextActive.year;
          ui.month = nextActive.month;
          ui.userPickedPeriod = false;
        }
        render();
      });
    });

    document.querySelectorAll('[data-type-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.typeFilter = btn.dataset.typeFilter;
        render();
      });
    });

    document.getElementById('periodContainer').addEventListener('click', (e) => {
      const yearBtn = e.target.closest('[data-year]');
      if (yearBtn) {
        ui.year = Number(yearBtn.dataset.year);
        ui.userPickedPeriod = true;
        render();
        return;
      }
      const btn = e.target.closest('[data-month]');
      if (btn) {
        ui.month = Number(btn.dataset.month);
        ui.userPickedPeriod = true;
        render();
      }
    });

    const simChkEl = document.getElementById('chkReportIncludeSim');
    if (simChkEl) {
      simChkEl.addEventListener('change', () => {
        ui.reportIncludeSim = simChkEl.checked;
        renderRelatoriosView();
      });
    }

    document.body.addEventListener('click', (e) => {
      const privacyBtn = e.target.closest('[data-toggle-values]');
      if (privacyBtn) {
        togglePrivacyValues();
        return;
      }
      const openBillLink = e.target.closest('[data-open-bills-month]');
      if (openBillLink) {
        const monthKey = openBillLink.dataset.openBillsMonth;
        if (/^\d{4}-\d{2}$/.test(monthKey)) {
          const billOwner = openBillLink.dataset.openBillsOwner || '';
          ui.year = Number(monthKey.slice(0, 4));
          ui.month = Number(monthKey.slice(5, 7)) - 1;
          ui.tab = 'contas';
          if (ui.ownerFilter !== 'todos' && billOwner && ui.ownerFilter !== billOwner) ui.ownerFilter = 'todos';
          ui.confirmDeleteBillId = null;
          render();
        }
        return;
      }
      if (e.target.closest('[data-go-bills-alert]')) {
        const today = new Date();
        ui.year = today.getFullYear();
        ui.month = today.getMonth();
        switchTab('contas');
        return;
      }
      const dismissAlert = e.target.closest('[data-dismiss-bill-alert]');
      if (dismissAlert) {
        ui.billAlertDismissedSig = dismissAlert.dataset.dismissBillAlert || '';
        renderBillAlerts();
        return;
      }
      if (e.target.closest('[data-enable-bill-push]') || e.target.id === 'btnEnableBillPush') {
        if (typeof Notification === 'undefined') {
          showUndoToast('Este navegador não suporta notificações.');
          return;
        }
        if (Notification.permission === 'denied') {
          showUndoToast('Notificações bloqueadas nas configurações do site no celular.');
          return;
        }
        Notification.requestPermission().then((perm) => {
          renderBillAlerts();
          if (perm === 'granted') {
            showDeviceBillNotification('Alertas ativados!', 'Você será avisado aqui com 1 dia de antecedência das contas a vencer.');
          }
        }).catch(() => {});
        return;
      }
      if (e.target.id === 'btnTestBillPush') {
        if (typeof Notification === 'undefined') {
          showUndoToast('Este navegador não suporta notificações.');
          return;
        }
        const sendTest = () => {
          const alerts = C.getUpcomingBillAlerts(state, ui.ownerFilter);
          const body = alerts.all.length
            ? buildBillNotificationBody(alerts)
            : 'Notificação funcionando! Avisaremos 1 dia antes das contas vencerem.';
          showDeviceBillNotification('Teste · Finanças (Scarlet e Matheus)', body, 'financas-bills-test');
          renderBillAlerts();
        };
        if (Notification.permission === 'granted') sendTest();
        else if (Notification.permission === 'default') {
          Notification.requestPermission().then((p) => { if (p === 'granted') sendTest(); else renderBillAlerts(); });
        } else {
          showUndoToast('Permita notificações nas configurações do navegador.');
        }
        return;
      }
      const periodStep = e.target.closest('[data-period-step]');
      if (periodStep) {
        shiftPeriod(Number(periodStep.dataset.periodStep));
        return;
      }
      if (e.target.closest('[data-period-today]')) {
        goToToday();
        return;
      }
      const reportMonthsBtn = e.target.closest('[data-report-months]');
      if (reportMonthsBtn) {
        const rawVal = reportMonthsBtn.dataset.reportMonths;
        const parsed = rawVal === 'ytd' ? 'ytd' : Number(rawVal);
        if (parsed === 'ytd' || [1, 3, 6, 12].includes(parsed)) {
          ui.reportMonths = parsed;
          saveUiPrefs();
          renderRelatoriosView();
        }
        return;
      }
      if (e.target.closest('#btnToggleReportFilters')) {
        ui.reportGlobalFiltersOpen = !ui.reportGlobalFiltersOpen;
        renderRelatoriosView();
        return;
      }
      const reportScopeBtn = e.target.closest('[data-report-scope]');
      if (reportScopeBtn) {
        const nextScope = reportScopeBtn.dataset.reportScope;
        if (REPORT_SCOPE_LABELS[nextScope]) {
          ui.reportScope = nextScope;
          renderRelatoriosView();
        }
        return;
      }
      const reportNavBtn = e.target.closest('[data-report-nav], [data-report-expense]');
      if (reportNavBtn) {
        navigateFromReport(reportNavBtn);
        return;
      }
      const jumpUncatBtn = e.target.closest('[data-jump-gastos-uncat]');
      if (jumpUncatBtn && F) {
        if (ui.reportScope === 'faturas' || ui.reportScope === 'beneficios' || ui.reportScope === 'va' || ui.reportScope === 'vr') {
          ui.gastosOrigin = ui.reportScope === 'faturas' ? 'faturas' : 'beneficios';
        } else {
          ui.gastosOrigin = 'all';
        }
        const originSel = document.getElementById('gastosOriginSelect');
        if (originSel) { originSel.value = ui.gastosOrigin; syncChipSelect(originSel); }
        ui.gastosMonth = Number(ui.reportMonths) === 1 ? C.getMonthKey(ui.year, ui.month) : 'all';
        ui.gastosCat = 'all';
        ui.gastosOnlyUncat = true;
        renderGastosCategorization(F.ensureFaturasState(state));
        requestAnimationFrame(() => {
          const elTarget = document.getElementById('gastosUncatBanner') || document.getElementById('gastosItemsList');
          if (elTarget) elTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const toggleGastosUncat = e.target.closest('[data-toggle-gastos-uncat]');
      if (toggleGastosUncat && F) {
        if (toggleGastosUncat.dataset.toggleGastosUncat === 'all') {
          ui.gastosOrigin = 'all';
          ui.gastosMonth = 'all';
          ui.gastosCat = 'all';
          ui.gastosSearch = '';
          ui.gastosOnlyUncat = true;
          const searchEl = document.getElementById('gastosSearchInput');
          if (searchEl) searchEl.value = '';
          const originSel = document.getElementById('gastosOriginSelect');
          if (originSel) { originSel.value = 'all'; syncChipSelect(originSel); }
        } else {
          ui.gastosOnlyUncat = !ui.gastosOnlyUncat;
        }
        renderGastosCategorization(F.ensureFaturasState(state));
        return;
      }
      if (e.target.closest('#btnGastosFiltersToggle')) {
        ui.gastosFiltersCollapsed = !ui.gastosFiltersCollapsed;
        saveUiPrefs();
        applyGastosFiltersVisibility();
        return;
      }
      const chartCat = e.target.closest('[data-gastos-cat-filter]');
      if (chartCat && F) {
        const id = chartCat.dataset.gastosCatFilter;
        ui.gastosCat = ui.gastosCat === id ? 'all' : id;
        renderGastosCategorization(F.ensureFaturasState(state));
        return;
      }
      const chartMonth = e.target.closest('[data-gastos-month-filter]');
      if (chartMonth && F) {
        const mk = chartMonth.dataset.gastosMonthFilter;
        ui.gastosMonth = ui.gastosMonth === mk ? 'all' : mk;
        renderGastosCategorization(F.ensureFaturasState(state));
        return;
      }
      const editTx = e.target.closest('[data-edit-tx]');
      if (editTx) {
        const tx = state.transactions.find((t) => t.id === editTx.dataset.editTx);
        if (tx) openTxModal(tx);
        return;
      }
      const delTx = e.target.closest('[data-del-tx]');
      if (delTx) {
        deleteTransaction(delTx.dataset.delTx);
        return;
      }
      const toggleBudgetCat = e.target.closest('[data-toggle-budget-cat]');
      if (toggleBudgetCat) {
        const catId = toggleBudgetCat.dataset.toggleBudgetCat;
        if (ui.expandedBudgetCats.has(catId)) ui.expandedBudgetCats.delete(catId);
        else ui.expandedBudgetCats.add(catId);
        renderBudgets();
        return;
      }
      const editBudget = e.target.closest('[data-edit-budget]');
      if (editBudget) {
        openBudgetModal(editBudget.dataset.editBudget);
        return;
      }
      const goalMove = e.target.closest('[data-goal-move]');
      if (goalMove) {
        const [goalId, type] = goalMove.dataset.goalMove.split(':');
        openGoalMoveModal(goalId, type, null);
        return;
      }
      const editGoal = e.target.closest('[data-edit-goal]');
      if (editGoal) {
        const g = (state.goals || []).find((x) => x.id === editGoal.dataset.editGoal);
        if (g) openGoalModal(g);
        return;
      }
      const askDelGoal = e.target.closest('[data-ask-del-goal]');
      if (askDelGoal) {
        ui.confirmDeleteGoalId = askDelGoal.dataset.askDelGoal;
        render();
        return;
      }
      const cancelDelGoal = e.target.closest('[data-cancel-del-goal]');
      if (cancelDelGoal) {
        ui.confirmDeleteGoalId = null;
        render();
        return;
      }
      const confirmDelGoal = e.target.closest('[data-confirm-del-goal]');
      if (confirmDelGoal) {
        state.goals = (state.goals || []).filter((g) => g.id !== confirmDelGoal.dataset.confirmDelGoal);
        ui.confirmDeleteGoalId = null;
        saveState();
        render();
        return;
      }
      const editHist = e.target.closest('[data-edit-hist]');
      if (editHist) {
        const [goalId, entryId] = editHist.dataset.editHist.split(':');
        const g = (state.goals || []).find((x) => x.id === goalId);
        const h = g && (g.history || []).find((x) => x.id === entryId);
        if (h) openGoalMoveModal(goalId, h.type, h);
        return;
      }
      const delHist = e.target.closest('[data-del-hist]');
      if (delHist) {
        const [goalId, entryId] = delHist.dataset.delHist.split(':');
        deleteGoalHistoryEntry(goalId, entryId);
        return;
      }
      const homeKpiDetail = e.target.closest('[data-home-kpi-detail]');
      if (homeKpiDetail) {
        openKpiDetailModal(homeKpiDetail.dataset.homeKpiDetail);
        return;
      }
      const kpiEditTx = e.target.closest('[data-kpi-edit-tx]');
      if (kpiEditTx) {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        const tx = (state.transactions || []).find((x) => x.id === kpiEditTx.dataset.kpiEditTx);
        if (tx) openTxModal(tx);
        return;
      }
      const kpiNewTx = e.target.closest('[data-kpi-new-tx]');
      if (kpiNewTx) {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        const nextType = kpiNewTx.dataset.kpiNewTx === 'income' ? 'income' : 'expense';
        openTxModal(null);
        ui.modalType = nextType;
        document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b.dataset.txType === nextType));
        updateTxDescriptionLabel(nextType);
        refreshTxDescriptionSuggestions();
        populatePaymentMethods(nextType);
        populateModalCategories();
        populateTxBillSelect('', '');
        updateTxCategoryAutoHint();
        updateTxBillField();
        return;
      }
      const kpiGoExtrato = e.target.closest('[data-kpi-go-extrato]');
      if (kpiGoExtrato) {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        ui.typeFilter = kpiGoExtrato.dataset.kpiGoExtrato === 'income' ? 'income' : 'expense';
        ui.tab = 'extrato';
        render();
        scrollActiveNavIntoView();
        return;
      }
      const kpiPayBill = e.target.closest('[data-kpi-pay-bill]');
      if (kpiPayBill) {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        handleToggleBill(kpiPayBill.dataset.kpiPayBill);
        return;
      }
      const kpiEditBill = e.target.closest('[data-kpi-edit-bill]');
      if (kpiEditBill) {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        const b = (state.bills || []).find((x) => x.id === kpiEditBill.dataset.kpiEditBill);
        if (b) openBillModal(b);
        return;
      }
      if (e.target.id === 'btnKpiGoContas') {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        ui.tab = 'contas';
        render();
        scrollActiveNavIntoView();
        return;
      }
      if (e.target.id === 'btnKpiGoInvestments') {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        ui.tab = 'metas';
        ui.goalsSubTab = 'investimentos';
        saveUiPrefs();
        render();
        scrollActiveNavIntoView();
        return;
      }
      if (e.target.id === 'btnKpiLaunchInvestTx') {
        document.getElementById('kpiDetailModal').classList.add('hidden');
        openTxModal(null);
        document.getElementById('txCategory').value = 'investimentos';
        ui.txCategoryManual = true;
        syncChipSelect(document.getElementById('txCategory'));
        document.getElementById('txDescription').focus();
        return;
      }
      const invMoveBtn = e.target.closest('[data-inv-move]');
      if (invMoveBtn) {
        const [invId, mType] = invMoveBtn.dataset.invMove.split(':');
        openInvestmentMoveModal(invId, mType);
        return;
      }
      const delInvContrib = e.target.closest('[data-del-inv-contrib]');
      if (delInvContrib) {
        const [invId, contribId] = delInvContrib.dataset.delInvContrib.split(':');
        deleteInvestmentContribution(invId, contribId);
        return;
      }
      const homeGoTab = e.target.closest('[data-home-go-tab]');
      if (homeGoTab) {
        const targetTab = homeGoTab.dataset.homeGoTab;
        if (targetTab === 'beneficios' && B) {
          const selMk = C.getMonthKey(ui.year, ui.month);
          const todayNow = new Date();
          const todayMk = C.getMonthKey(todayNow.getFullYear(), todayNow.getMonth());
          ui.benefitsCycle = selMk === todayMk ? B.getCurrentBenefitCycleKey(state) : selMk;
        }
        if (targetTab === 'faturas' && F) {
          const invMIdx = F.spendMonthKeyToInvoiceMIdx(C.getMonthKey(ui.year, ui.month));
          if (!ui.expandedFaturaMonths) ui.expandedFaturaMonths = new Set();
          ui.expandedFaturaMonths.add(invMIdx);
        }
        ui.tab = targetTab;
        render();
        scrollActiveNavIntoView();
        return;
      }
      if (e.target.closest('[data-home-go-scarlet]')) {
        const card = document.getElementById('scarletFisioCard');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const goalsSubBtn = e.target.closest('[data-goals-subtab]');
      if (goalsSubBtn) {
        const nextSub = goalsSubBtn.dataset.goalsSubtab;
        if (nextSub === 'simulador' || nextSub === 'investimentos') {
          ui.goalsSubTab = nextSub;
          saveUiPrefs();
          render();
        }
        return;
      }
      const simOpenSaved = e.target.closest('[data-sim-open]');
      if (simOpenSaved) {
        openSimSaved(simOpenSaved.dataset.simOpen);
        return;
      }
      const simDeleteSaved = e.target.closest('[data-sim-delete]');
      if (simDeleteSaved) {
        deleteSimSaved(simDeleteSaved.dataset.simDelete);
        return;
      }
      const simPick = e.target.closest('[data-sim-pick]');
      if (simPick) {
        const picked = IS ? IS.getProduct(simPick.dataset.simPick) : null;
        if (picked) {
          const select = document.getElementById('simProduct');
          if (select) {
            select.value = picked.id;
            syncChipSelect(select);
          }
          applySimProductDefaults(picked.id);
        }
        return;
      }
      if (e.target.id === 'btnToggleGoalsFilters') {
        ui.goalsFiltersOpen = !ui.goalsFiltersOpen;
        renderGoals();
        return;
      }
      if (e.target.id === 'btnToggleInvFilters') {
        ui.invFiltersOpen = !ui.invFiltersOpen;
        renderInvestments();
        return;
      }
      const invChartModeBtn = e.target.closest('[data-inv-chart-mode]');
      if (invChartModeBtn) {
        ui.invChartMode = invChartModeBtn.dataset.invChartMode || 'institution';
        renderInvestments();
        return;
      }
      const patScopeBtn = e.target.closest('[data-patrimony-scope]');
      if (patScopeBtn) {
        ui.patrimonyChartScope = patScopeBtn.dataset.patrimonyScope || 'all';
        renderGoalsView();
        return;
      }
      const goalOwnerChip = e.target.closest('[data-goal-filter-owner]');
      if (goalOwnerChip) {
        const nextVal = goalOwnerChip.dataset.goalFilterOwner || 'todos';
        const isChartClick = Boolean(goalOwnerChip.closest('.mi-charts-grid'));
        ui.goalsOwnerFilter = (isChartClick && ui.goalsOwnerFilter === nextVal) ? 'todos' : nextVal;
        renderGoals();
        return;
      }
      const goalStatusChip = e.target.closest('[data-goal-filter-status]');
      if (goalStatusChip) {
        ui.goalsStatusFilter = goalStatusChip.dataset.goalFilterStatus || 'all';
        renderGoals();
        return;
      }
      if (e.target.closest('[data-clear-goals-filters]') || e.target.id === 'btnClearGoalsFilters') {
        ui.goalsOwnerFilter = 'todos';
        ui.goalsStatusFilter = 'all';
        ui.goalsSearch = '';
        renderGoals();
        return;
      }
      const invOwnerChip = e.target.closest('[data-inv-filter-owner]');
      if (invOwnerChip) {
        const nextVal = invOwnerChip.dataset.invFilterOwner || 'todos';
        const isChartClick = Boolean(invOwnerChip.closest('.mi-charts-grid'));
        ui.invOwnerFilter = (isChartClick && ui.invOwnerFilter === nextVal) ? 'todos' : nextVal;
        renderInvestments();
        return;
      }
      const invInstChip = e.target.closest('[data-inv-filter-inst]');
      if (invInstChip) {
        const nextVal = invInstChip.dataset.invFilterInst || 'all';
        const isChartClick = Boolean(invInstChip.closest('.mi-charts-grid'));
        ui.invInstitutionFilter = (isChartClick && ui.invInstitutionFilter === nextVal) ? 'all' : nextVal;
        renderInvestments();
        return;
      }
      const invTypeChip = e.target.closest('[data-inv-filter-type]');
      if (invTypeChip) {
        const nextVal = invTypeChip.dataset.invFilterType || 'all';
        const isChartClick = Boolean(invTypeChip.closest('.mi-charts-grid'));
        ui.invTypeFilter = (isChartClick && ui.invTypeFilter === nextVal) ? 'all' : nextVal;
        renderInvestments();
        return;
      }
      const invMetaChip = e.target.closest('[data-inv-filter-meta]');
      if (invMetaChip) {
        ui.invMetaFilter = invMetaChip.dataset.invFilterMeta || 'all';
        renderInvestments();
        return;
      }
      if (e.target.closest('[data-clear-inv-filters]') || e.target.id === 'btnClearInvestmentsFilters') {
        ui.invOwnerFilter = 'todos';
        ui.invInstitutionFilter = 'all';
        ui.invTypeFilter = 'all';
        ui.invMetaFilter = 'all';
        ui.invSearch = '';
        renderInvestments();
        return;
      }
      const refreshInvQuote = e.target.closest('[data-refresh-inv-quote]');
      if (refreshInvQuote) {
        refreshInvestmentQuotes(refreshInvQuote.dataset.refreshInvQuote);
        return;
      }
      const editInvestment = e.target.closest('[data-edit-investment]');
      if (editInvestment) {
        const inv = (state.investments || []).find((x) => x.id === editInvestment.dataset.editInvestment);
        if (inv) openInvestmentModal(inv);
        return;
      }
      const askDelInvestment = e.target.closest('[data-ask-del-investment]');
      if (askDelInvestment) {
        ui.confirmDeleteInvestmentId = askDelInvestment.dataset.askDelInvestment;
        render();
        return;
      }
      const cancelDelInvestment = e.target.closest('[data-cancel-del-investment]');
      if (cancelDelInvestment) {
        ui.confirmDeleteInvestmentId = null;
        render();
        return;
      }
      const confirmDelInvestment = e.target.closest('[data-confirm-del-investment]');
      if (confirmDelInvestment) {
        state.investments = (state.investments || []).filter((x) => x.id !== confirmDelInvestment.dataset.confirmDelInvestment);
        ui.confirmDeleteInvestmentId = null;
        saveState();
        render();
        return;
      }
      const toggleBill = e.target.closest('[data-toggle-bill]');
      if (toggleBill) {
        handleToggleBill(toggleBill.dataset.toggleBill);
        return;
      }
      const editBill = e.target.closest('[data-edit-bill]');
      if (editBill) {
        const b = (state.bills || []).find((x) => x.id === editBill.dataset.editBill);
        if (b) openBillModal(b);
        return;
      }
      const askDelBill = e.target.closest('[data-ask-del-bill]');
      if (askDelBill) {
        ui.confirmDeleteBillId = askDelBill.dataset.askDelBill;
        render();
        return;
      }
      const cancelDelBill = e.target.closest('[data-cancel-del-bill]');
      if (cancelDelBill) {
        ui.confirmDeleteBillId = null;
        render();
        return;
      }
      const confirmDelBill = e.target.closest('[data-confirm-del-bill]');
      if (confirmDelBill) {
        removeBillAndLinks(confirmDelBill.dataset.confirmDelBill);
        ui.confirmDeleteBillId = null;
        saveState();
        render();
        return;
      }
      const presetBtn = e.target.closest('[data-bill-preset]');
      if (presetBtn) {
        document.querySelectorAll('[data-bill-preset]').forEach((b) => b.classList.toggle('active', b === presetBtn));
        const pid = presetBtn.dataset.billPreset;
        if (pid === 'outra') {
          document.getElementById('billName').value = '';
          document.getElementById('billName').focus();
        } else {
          const p = C.BILL_PRESETS.find((x) => x.id === pid);
          if (p) {
            document.getElementById('billName').value = p.name;
            ui.billType = p.type === 'income' ? 'income' : 'expense';
            ui.billDueRule = p.dueRule === 'business_day' ? 'business_day' : 'fixed';
            if (p.dueDay) document.getElementById('billDueDay').value = String(p.dueDay);
            document.getElementById('billVariable').checked = Boolean(p.variableAmount);
            syncBillTypeUi(p.category);
          }
        }
        return;
      }
      const billBizQuick = e.target.closest('[data-bill-biz-quick]');
      if (billBizQuick) {
        document.getElementById('billDueDay').value = billBizQuick.dataset.billBizQuick;
        updateBillDuePreview();
        return;
      }
      const txBizQuick = e.target.closest('[data-tx-biz-quick]');
      if (txBizQuick) {
        document.getElementById('txBusinessDay').value = txBizQuick.dataset.txBizQuick;
        syncTxDateModeUi();
        return;
      }
      const txAntFri = e.target.closest('[data-tx-anticipate-friday]');
      if (txAntFri) {
        document.getElementById('txDate').value = txAntFri.dataset.txAnticipateFriday;
        syncTxDateModeUi();
        return;
      }
      const benCycle = e.target.closest('[data-ben-cycle]');
      if (benCycle) {
        ui.benefitsCycle = benCycle.dataset.benCycle;
        render();
        return;
      }
      const benMethodBtn = e.target.closest('[data-ben-method-filter]');
      if (benMethodBtn) {
        const method = benMethodBtn.dataset.benMethodFilter;
        ui.benefitsMethodFilter = method === 'all'
          ? 'all'
          : (ui.benefitsMethodFilter === method ? 'all' : method);
        renderBenefitsAndPurchases();
        if (ui.benefitsMethodFilter !== 'all') {
          requestAnimationFrame(() => {
            const box = document.getElementById('purchasesListBox');
            if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        }
        return;
      }
      const toggleItems = e.target.closest('[data-toggle-items]');
      if (toggleItems) {
        const pid = toggleItems.dataset.toggleItems;
        if (ui.expandedPurchaseIds.has(pid)) ui.expandedPurchaseIds.delete(pid);
        else ui.expandedPurchaseIds.add(pid);
        renderBenefitsAndPurchases();
        return;
      }
      const editPur = e.target.closest('[data-edit-purchase]');
      if (editPur) {
        const p = (state.purchases || []).find((x) => x.id === editPur.dataset.editPurchase);
        if (p) openPurchaseModal(p);
        return;
      }
      const setupBtn = e.target.closest('[data-setup]');
      if (setupBtn) {
        const what = setupBtn.dataset.setup;
        if (what === 'tx') openTxModal(null);
        else {
          ui.tab = what === 'bills' ? 'contas' : 'backup';
          render();
        }
        return;
      }
      const goFisioCfg = e.target.closest('[data-go-fisio-cfg]');
      if (goFisioCfg) {
        ui.tab = 'backup';
        render();
        document.getElementById('fisioUrlInput').focus();
        return;
      }
      const delPur = e.target.closest('[data-del-purchase]');
      if (delPur) {
        deletePurchase(delPur.dataset.delPurchase);
        return;
      }
      if (!F) return;
      const f = F.ensureFaturasState(state);

      const subBtn = e.target.closest('[data-fatura-subtab]');
      if (subBtn) {
        const nextSub = subBtn.dataset.faturaSubtab;
        if (nextSub === 'faturas' || nextSub === 'calc') {
          ui.faturaSubTab = nextSub;
          saveUiPrefs();
          renderFaturasView();
        }
        return;
      }
      const fFilter = e.target.closest('[data-fatura-filter]');
      if (fFilter) {
        ui.faturaFilter = fFilter.dataset.faturaFilter;
        renderFaturasMonths(f);
        return;
      }
      const togM = e.target.closest('[data-fatura-toggle-month]');
      if (togM) {
        const m = Number(togM.dataset.faturaToggleMonth);
        if (!ui.expandedFaturaMonths) ui.expandedFaturaMonths = new Set();
        if (ui.expandedFaturaMonths.has(m)) ui.expandedFaturaMonths.delete(m);
        else ui.expandedFaturaMonths.add(m);
        renderFaturasMonths(f);
        return;
      }
      const togSt = e.target.closest('[data-fatura-toggle-status]');
      if (togSt) {
        const m = Number(togSt.dataset.faturaToggleStatus);
        f.monthStatus[m] = f.monthStatus[m] === 'paga' ? 'aberta' : 'paga';
        saveState();
        renderFaturasMonths(f);
        return;
      }
      const addM = e.target.closest('[data-fatura-add-m]');
      if (addM) {
        openFaturaEditModal({ mode: 'new', mIdx: Number(addM.dataset.faturaAddM) });
        return;
      }
      const editF = e.target.closest('[data-fatura-edit]');
      if (editF) {
        const mIdx = Number(editF.dataset.faturaEdit);
        const key = editF.dataset.editBase;
        const extraIdx = editF.dataset.editExtra;
        const items = F.getMonthItems(f, mIdx);
        const found = items.find((x) => (key ? x.key === key : String(x.extraIdx) === extraIdx));
        if (found) openFaturaEditModal({ mode: 'edit', mIdx, item: found });
        return;
      }
      const confOneSim = e.target.closest('[data-fatura-confirm-sim]');
      if (confOneSim) {
        const mIdx = Number(confOneSim.dataset.faturaConfirmSim);
        const desc = confOneSim.dataset.confirmDesc || '';
        const grp = confOneSim.dataset.confirmGroup || desc;
        if (F.confirmSimItems(f, mIdx, desc, grp) > 0) {
          saveState();
          render();
        }
        return;
      }
      const confAllSim = e.target.closest('[data-fatura-confirm-all-sim]');
      if (confAllSim) {
        const mIdx = Number(confAllSim.dataset.faturaConfirmAllSim);
        if (F.confirmSimItems(f, mIdx) > 0) {
          saveState();
          render();
        }
        return;
      }
      const delF = e.target.closest('[data-fatura-del]');
      if (delF) {
        const mIdx = Number(delF.dataset.faturaDel);
        const key = delF.dataset.delBase;
        const extraIdx = delF.dataset.delExtra;
        const simGroup = delF.dataset.delSim;
        const delDesc = delF.dataset.delDesc || '';
        const delVal = delF.dataset.delVal;
        if (simGroup) {
          const { removed, addedKeys } = F.deleteSimItems(f, simGroup, delDesc, delVal);
          saveState();
          renderFaturasMonths(f);
          showUndoToast('Simulação removida da fatura.', () => {
            if (f.deletedSimKeys) addedKeys.forEach((k) => { delete f.deletedSimKeys[k]; });
            f.simItems.push(...removed);
          });
        } else if (key) {
          const hadPrev = Object.prototype.hasOwnProperty.call(f.overrides, key);
          const prevVal = f.overrides[key];
          f.overrides[key] = -1;
          saveState();
          renderFaturasMonths(f);
          showUndoToast('Item ocultado nesta fatura.', () => {
            if (hadPrev) f.overrides[key] = prevVal;
            else delete f.overrides[key];
          });
        } else if (extraIdx !== '') {
          const idx = Number(extraIdx);
          const [removed] = f.extraItems.splice(idx, 1);
          const exKey = removed ? F.extraItemKey(removed) : '';
          if (exKey) {
            if (!f.deletedExtraKeys || typeof f.deletedExtraKeys !== 'object') f.deletedExtraKeys = {};
            f.deletedExtraKeys[exKey] = Date.now();
          }
          saveState();
          renderFaturasMonths(f);
          if (removed) {
            showUndoToast('Item excluído da fatura.', () => {
              if (exKey && f.deletedExtraKeys) delete f.deletedExtraKeys[exKey];
              f.extraItems.splice(idx, 0, removed);
            });
          }
        }
        return;
      }
      const noteBtn = e.target.closest('[data-fatura-note]');
      if (noteBtn) {
        const desc = noteBtn.dataset.faturaNote;
        const mIdx = Number(noteBtn.dataset.noteM);
        const val = Number(noteBtn.dataset.noteV);
        document.getElementById('faturaNoteDesc').value = desc;
        document.getElementById('faturaNoteMIdx').value = String(mIdx);
        document.getElementById('faturaNoteVal').value = String(val);
        document.getElementById('faturaNoteText').value = F.getItemNote(f, desc, mIdx, val);
        document.getElementById('faturaNoteModal').classList.remove('hidden');
        document.getElementById('faturaNoteText').focus();
        return;
      }
      const catChip = e.target.closest('[data-open-gasto-cat]');
      if (catChip) {
        document.getElementById('faturaCatSourceType').value = catChip.dataset.openGastoCat;
        document.getElementById('faturaCatSourceId').value = catChip.dataset.catId || '';
        document.getElementById('faturaCatDesc').value = catChip.dataset.catDesc || '';
        document.getElementById('faturaCatScope').value = catChip.dataset.catScope || '';
        document.getElementById('faturaCatItemLabel').textContent = cleanUiText(catChip.dataset.catDesc || '');
        document.getElementById('faturaCatChoices').innerHTML = C.getCategories(state, 'expense').map((c) =>
          `<button type="button" class="preset-btn" data-pick-gasto-cat="${C.escapeHtml(c.id)}">${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label)}</button>`
        ).join('');
        document.getElementById('faturaCatModal').classList.remove('hidden');
        return;
      }
      const pickCat = e.target.closest('[data-pick-gasto-cat]');
      if (pickCat) {
        const newCatId = pickCat.dataset.pickGastoCat;
        const sType = document.getElementById('faturaCatSourceType').value;
        const sId = document.getElementById('faturaCatSourceId').value;
        const desc = document.getElementById('faturaCatDesc').value;
        const scope = document.getElementById('faturaCatScope').value;
        const applyAll = document.getElementById('faturaCatApplyAll').checked;

        if (sType === 'extrato') {
          const normTarget = F.normalizeDesc(desc);
          (state.transactions || []).forEach((tx) => {
            if (tx.type !== 'expense') return;
            const d = tx.description || C.getCategoryInfo('expense', tx.category, state).label;
            if (tx.id === sId || (applyAll && F.normalizeDesc(d) === normTarget)) {
              tx.spendCat = newCatId;
              tx.category = newCatId;
            }
          });
        } else if (sType === 'beneficios') {
          const normTarget = F.normalizeDesc(desc);
          (state.purchases || []).forEach((p) => {
            const d = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
            if (p.id === sId || (applyAll && F.normalizeDesc(d) === normTarget)) {
              p.category = newCatId;
            }
          });
        }
        F.reclassifyItem(f, desc, scope, newCatId, applyAll);
        saveState();
        document.getElementById('faturaCatModal').classList.add('hidden');
        render();
        return;
      }
      if (e.target.id === 'btnSaveCalcToHist' || e.target.id === 'btnApplyBestToFatura') {
        const params = readCalcParams(f);
        if (params.cashRaw <= 0 || params.instRaw <= 0) return;
        const res = F.calculateComparison(f, params);
        const winN = !res.vistaWins && res.best ? res.best.n : 0;
        const entry = {
          name: params.name,
          date: C.localDateISO(new Date()),
          cashPrice: res.cashPrice,
          instTotal: res.instTotal,
          maxN: params.maxN,
          payType: params.payType,
          mOff: params.mOff,
          winN,
          savings: res.savings,
          archived: false
        };
        if (e.target.id === 'btnSaveCalcToHist') {
          f.purchHist.unshift(entry);
          saveState();
          renderFaturaHistory(f);
          showUndoToast('Simulação salva no histórico.', () => { f.purchHist.shift(); });
        } else {
          const nParc = winN > 0 ? winN : 1;
          const pmt = winN > 0 ? (res.instTotal / nParc) : res.cashPrice;
          const de = params.mOff;
          f.extraItems.push({
            desc: `${params.name}${nParc > 1 ? ` · ${nParc}x` : ''}`,
            val: Math.round(pmt * 100) / 100,
            de,
            ate: de + nParc - 1,
            tag: 'extra',
            isExtra: true
          });
          saveState();
          ui.faturaSubTab = 'faturas';
          renderFaturasView();
        }
        return;
      }
      const histApply = e.target.closest('[data-hist-apply]');
      if (histApply) {
        const h = f.purchHist[Number(histApply.dataset.histApply)];
        if (h) {
          const winN = h.winN != null ? h.winN : (h.bestN || 0);
          const tot = h.instTotal || h.instTot || h.cashPrice;
          const nParc = winN > 0 ? winN : 1;
          const pmt = winN > 0 ? (tot / nParc) : h.cashPrice;
          const de = h.mOff || h.startIdx || F.getDefaultInvoiceMonth(f);
          f.extraItems.push({ desc: h.name, val: Math.round(pmt * 100) / 100, de, ate: de + nParc - 1, tag: 'extra', isExtra: true });
          saveState();
          ui.faturaSubTab = 'faturas';
          renderFaturasView();
        }
        return;
      }
      const histArch = e.target.closest('[data-hist-archive]');
      if (histArch) {
        const idx = Number(histArch.dataset.histArchive);
        if (f.purchHist[idx]) {
          f.purchHist[idx].archived = true;
          ui.selectedComboIndices.delete(idx);
          saveState();
          renderFaturaHistory(f);
        }
        return;
      }
      const histUnarch = e.target.closest('[data-hist-unarchive]');
      if (histUnarch) {
        const idx = Number(histUnarch.dataset.histUnarchive);
        if (f.purchHist[idx]) {
          f.purchHist[idx].archived = false;
          saveState();
          renderFaturaHistory(f);
        }
        return;
      }
      const histDel = e.target.closest('[data-hist-del]');
      if (histDel) {
        const idx = Number(histDel.dataset.histDel);
        const [removed] = f.purchHist.splice(idx, 1);
        ui.selectedComboIndices.clear();
        saveState();
        renderFaturaHistory(f);
        if (removed) showUndoToast('Simulação removida.', () => { f.purchHist.splice(idx, 0, removed); });
      }
    });

    // Modal Lançamento
    document.getElementById('btnOpenNewTx').addEventListener('click', handleFabClick);
    document.getElementById('btnCloseTxModal').addEventListener('click', () => document.getElementById('txModal').classList.add('hidden'));
    document.getElementById('btnCancelTxModal').addEventListener('click', () => document.getElementById('txModal').classList.add('hidden'));
    document.getElementById('txModal').addEventListener('click', (e) => {
      if (e.target.id === 'txModal') document.getElementById('txModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-tx-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.modalType = btn.dataset.txType;
        document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b === btn));
        updateTxDescriptionLabel(ui.modalType);
        refreshTxDescriptionSuggestions();
        populatePaymentMethods(ui.modalType);
        populateModalCategories();
        populateTxBillSelect('', document.getElementById('txDescription').value);
        updateTxCategoryAutoHint();
        updateTxBillField();
      });
    });
    document.querySelectorAll('[data-tx-date-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.txDateMode = btn.dataset.txDateMode === 'business_day' ? 'business_day' : 'fixed';
        syncTxDateModeUi();
      });
    });
    document.getElementById('txBusinessMonth').addEventListener('change', syncTxDateModeUi);
    document.getElementById('txBusinessDay').addEventListener('input', syncTxDateModeUi);
    document.getElementById('txBillToggle').addEventListener('change', () => {
      if (document.getElementById('txBillToggle').checked) maybeAutoSelectTxBill();
      updateTxBillField();
    });
    document.getElementById('txBillSelect').addEventListener('change', updateTxBillField);
    document.getElementById('txDate').addEventListener('change', syncTxDateModeUi);
    document.getElementById('txDescription').addEventListener('input', () => {
      updateTxCategoryAutoHint();
      if (document.getElementById('txBillToggle').checked) {
        maybeAutoSelectTxBill();
        updateTxBillField();
      }
    });
    document.getElementById('txDescriptionSuggestions').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-desc-value]');
      if (!chip) return;
      const input = document.getElementById('txDescription');
      input.value = chip.dataset.descValue;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      document.getElementById('txAmount').focus();
    });
    document.getElementById('faturaItemDescSuggestions').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-desc-value]');
      if (!chip) return;
      document.getElementById('faturaItemDesc').value = chip.dataset.descValue;
      document.getElementById('faturaItemVal').focus();
    });
    document.getElementById('txCategory').addEventListener('change', () => { ui.txCategoryManual = true; });
    document.querySelectorAll('[data-tx-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.modalOwner = btn.dataset.txOwner;
        document.querySelectorAll('[data-tx-owner]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('txForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('txFormError');
      const amountCents = C.parseBRL(document.getElementById('txAmount').value);
      const date = document.getElementById('txDate').value;
      const category = document.getElementById('txCategory').value;
      const description = document.getElementById('txDescription').value.trim().slice(0, 120);
      const paymentMethod = document.getElementById('txPaymentMethod').value;

      if (!amountCents) {
        errEl.textContent = 'Informe um valor válido maior que zero, como 1.234,56.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(date)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }

      const editId = document.getElementById('txEditId').value;
      const originalTx = editId ? state.transactions.find((t) => t.id === editId) : null;
      if (editId && !originalTx) {
        errEl.textContent = 'Lançamento não encontrado.';
        errEl.classList.remove('hidden');
        return;
      }
      const txId = editId || ('tx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
      const wantsBill = document.getElementById('txBillToggle').checked;
      const billChoice = document.getElementById('txBillSelect').value || '__new__';
      const billMonth = getTxBillMonthForForm(originalTx, date);
      let targetBillId = '';
      let createNewBill = false;

      if (wantsBill) {
        if (!/^\d{4}-\d{2}$/.test(billMonth)) {
          errEl.textContent = 'Informe uma data válida para vincular a conta fixa.';
          errEl.classList.remove('hidden');
          return;
        }
        if (billChoice === '__new__') {
          if (!description) {
            errEl.textContent = ui.modalType === 'income' ? 'Informe o nome da receita para criar a receita fixa.' : 'Informe o nome da despesa para criar a conta fixa.';
            errEl.classList.remove('hidden');
            return;
          }
          createNewBill = true;
          targetBillId = 'bill_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        } else {
          const bill = (state.bills || []).find((b) => b.id === billChoice);
          if (!bill) {
            errEl.textContent = 'Conta fixa não encontrada.';
            errEl.classList.remove('hidden');
            return;
          }
          const existingPayment = state.billPayments && state.billPayments[billMonth] && state.billPayments[billMonth][bill.id];
          if (existingPayment && existingPayment.txId && existingPayment.txId !== txId) {
            errEl.textContent = 'Esta conta fixa já está marcada neste mês por outro lançamento.';
            errEl.classList.remove('hidden');
            return;
          }
          targetBillId = bill.id;
        }
      }

      if (wantsBill && createNewBill) {
        state.bills = state.bills || [];
        const isBiz = ui.txDateMode === 'business_day';
        const dueDay = isBiz
          ? Math.min(23, Math.max(1, Math.trunc(Number(document.getElementById('txBusinessDay')?.value) || 1)))
          : Math.min(31, Math.max(1, Number(date.slice(8, 10)) || 1));
        state.bills.push({
          id: targetBillId,
          type: ui.modalType === 'income' ? 'income' : 'expense',
          name: description.slice(0, 80),
          amountCents,
          dueRule: isBiz ? 'business_day' : 'fixed',
          dueDay,
          category,
          owner: ui.modalOwner,
          variableAmount: false,
          startMonth: billMonth,
          recurring: true,
          active: true,
          createdAt: Date.now()
        });
      }

      if (originalTx && originalTx.billId) {
        const oldBillId = originalTx.billId;
        const oldBillMonth = originalTx.billMonth || String(originalTx.date || '').slice(0, 7);
        const sameLink = wantsBill && targetBillId === oldBillId && oldBillMonth === billMonth;
        if (!sameLink) {
          const oldMap = state.billPayments && state.billPayments[oldBillMonth];
          if (oldMap && oldMap[oldBillId] && (!oldMap[oldBillId].txId || oldMap[oldBillId].txId === txId)) {
            delete oldMap[oldBillId];
            if (!Object.keys(oldMap).length) delete state.billPayments[oldBillMonth];
          }
        }
      }

      if (wantsBill && targetBillId) {
        state.billPayments = state.billPayments || {};
        state.billPayments[billMonth] = state.billPayments[billMonth] || {};
        state.billPayments[billMonth][targetBillId] = { txId, amountCents, date };
      }

      if (editId) {
        const idx = state.transactions.findIndex((t) => t.id === editId);
        if (idx !== -1) {
          const prev = state.transactions[idx];
          const next = { ...prev, type: ui.modalType, amountCents, category, owner: ui.modalOwner, description, date, ...(paymentMethod ? { paymentMethod } : {}) };
          if (!paymentMethod) delete next.paymentMethod;
          if (wantsBill && targetBillId) {
            next.billId = targetBillId;
            next.billMonth = billMonth;
          } else {
            delete next.billId;
            delete next.billMonth;
          }
          state.transactions[idx] = next;
        }
      } else {
        const next = {
          id: txId,
          type: ui.modalType,
          amountCents,
          category,
          owner: ui.modalOwner,
          description,
          date,
          ...(paymentMethod ? { paymentMethod } : {}),
          createdAt: Date.now()
        };
        if (wantsBill && targetBillId) {
          next.billId = targetBillId;
          next.billMonth = billMonth;
        }
        state.transactions.push(next);
      }

      const [y, m] = date.split('-').map(Number);
      ui.year = y;
      ui.month = m - 1;
      rememberDescription(ui.modalType, description);
      saveState();
      document.getElementById('txModal').classList.add('hidden');
      render();
    });

    // Categorias personalizadas
    document.getElementById('btnTxNewCategory').addEventListener('click', () => openCategoryModal(ui.modalType, 'tx'));
    document.getElementById('btnBillNewCategory').addEventListener('click', () => openCategoryModal('expense', 'bill'));
    document.getElementById('btnTxManageCategories').addEventListener('click', () => openCategoryManager(ui.modalType));
    document.getElementById('btnBillManageCategories').addEventListener('click', () => openCategoryManager('expense'));
    document.getElementById('btnNewCategoryContas').addEventListener('click', () => openCategoryManager('expense'));
    const orcManageBtn = document.getElementById('btnOrcamentoManageCategories');
    if (orcManageBtn) orcManageBtn.addEventListener('click', () => openCategoryManager('expense'));
    const purManageBtn = document.getElementById('btnPurchaseManageCategories');
    if (purManageBtn) purManageBtn.addEventListener('click', () => openCategoryManager('expense'));
    const purNewBtn = document.getElementById('btnPurchaseNewCategory');
    if (purNewBtn) purNewBtn.addEventListener('click', () => openCategoryModal('expense', 'purchase'));
    const fatCatManageBtn = document.getElementById('btnFaturaCatManage');
    if (fatCatManageBtn) fatCatManageBtn.addEventListener('click', () => openCategoryManager('expense'));
    document.getElementById('btnCloseCategoryModal').addEventListener('click', () => document.getElementById('categoryModal').classList.add('hidden'));
    document.getElementById('btnCloseCategoryManager').addEventListener('click', () => document.getElementById('categoryManagerModal').classList.add('hidden'));
    document.getElementById('categoryManagerModal').addEventListener('click', (e) => {
      if (e.target.id === 'categoryManagerModal') e.currentTarget.classList.add('hidden');
    });
    document.getElementById('categoryManagerModal').addEventListener('click', (e) => {
      const typeBtn = e.target.closest('[data-category-manager-type]');
      if (typeBtn) {
        ui.categoryManagerType = typeBtn.dataset.categoryManagerType === 'income' ? 'income' : 'expense';
        renderCategoryManager();
        return;
      }
      const editBtn = e.target.closest('[data-edit-category]');
      if (editBtn) {
        openCategoryModal(editBtn.dataset.categoryType, 'manager', editBtn.dataset.editCategory);
        return;
      }
      const restoreBtn = e.target.closest('[data-restore-category]');
      if (restoreBtn) {
        const id = restoreBtn.dataset.restoreCategory;
        if (state.categoryEdits && state.categoryEdits[id]) delete state.categoryEdits[id];
        saveState();
        render();
        refreshOpenCategorySelects();
        renderCategoryManager();
      }
    });
    document.getElementById('btnManagerNewCategory').addEventListener('click', () => {
      openCategoryModal(ui.categoryManagerType, 'manager');
    });
    document.getElementById('categoryModal').addEventListener('click', (e) => {
      if (e.target.id === 'categoryModal') e.currentTarget.classList.add('hidden');
    });
    document.getElementById('categoryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('categoryModalError');
      const name = document.getElementById('categoryModalName').value.trim();
      const emojiEl = document.getElementById('categoryModalEmoji');
      const emoji = emojiEl ? (emojiEl.value.trim() || '🏷️') : '🏷️';
      const color = document.getElementById('categoryModalColor').value;
      const ctx = ui.categoryModalContext || { type: 'expense', target: 'contas' };
      const editId = document.getElementById('categoryModalEditId').value;
      if (!name) {
        errEl.textContent = 'Informe o nome da categoria.';
        errEl.classList.remove('hidden');
        return;
      }
      const cat = editId ? updateCategory(ctx.type, editId, name, color, emoji) : addCustomCategory(name, ctx.type, color, emoji);
      if (!cat) {
        errEl.textContent = editId ? 'Não foi possível editar a categoria.' : 'Não foi possível criar a categoria.';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      document.getElementById('categoryModal').classList.add('hidden');
      saveState();
      if (ctx.target === 'tx') {
        populateModalCategories(cat.id);
        ui.txCategoryManual = true;
      } else if (ctx.target === 'bill') {
        populateBillCategories(cat.id);
      } else if (ctx.target === 'purchase') {
        populatePurchaseCategories(cat.id);
      }
      const fatCatModal = document.getElementById('faturaCatModal');
      if (fatCatModal && !fatCatModal.classList.contains('hidden')) {
        document.getElementById('faturaCatChoices').innerHTML = C.getCategories(state, 'expense').map((c) =>
          `<button type="button" class="preset-btn" data-pick-gasto-cat="${C.escapeHtml(c.id)}">${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label)}</button>`
        ).join('');
      }
      render();
      refreshOpenCategorySelects();
      if (!document.getElementById('categoryManagerModal').classList.contains('hidden')) {
        renderCategoryManager();
      }
    });

    document.getElementById('btnResetCategory').addEventListener('click', () => {
      const id = document.getElementById('categoryModalEditId').value;
      const ctx = ui.categoryModalContext || {};
      if (!id || !ctx.type) return;
      if (state.categoryEdits && state.categoryEdits[id]) {
        delete state.categoryEdits[id];
      }
      saveState();
      document.getElementById('categoryModal').classList.add('hidden');
      render();
      refreshOpenCategorySelects();
      if (!document.getElementById('categoryManagerModal').classList.contains('hidden')) {
        renderCategoryManager();
      }
    });
    const delCustomCatBtn = document.getElementById('btnDeleteCustomCategory');
    if (delCustomCatBtn) {
      delCustomCatBtn.addEventListener('click', () => {
        const id = document.getElementById('categoryModalEditId').value;
        const ctx = ui.categoryModalContext || {};
        if (!id || !ctx.type) return;
        if (deleteCustomCategory(ctx.type, id)) {
          saveState();
          document.getElementById('categoryModal').classList.add('hidden');
          render();
          refreshOpenCategorySelects();
          if (!document.getElementById('categoryManagerModal').classList.contains('hidden')) {
            renderCategoryManager();
          }
        }
      });
    }

    // Modal Orçamento
    document.getElementById('btnCloseBudgetModal').addEventListener('click', () => document.getElementById('budgetModal').classList.add('hidden'));
    document.getElementById('budgetModal').addEventListener('click', (e) => {
      if (e.target.id === 'budgetModal') document.getElementById('budgetModal').classList.add('hidden');
    });
    document.getElementById('budgetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const catId = document.getElementById('budgetCatId').value;
      const limitCents = C.parseBRL(document.getElementById('budgetLimitInput').value);
      const errEl = document.getElementById('budgetFormError');
      if (!limitCents) {
        errEl.textContent = 'Informe um limite válido maior que zero, como 2.500,00.';
        errEl.classList.remove('hidden');
        return;
      }
      state.budgets = C.setCategoryBudgetCents(state.budgets, catId, ui.year, ui.month, limitCents);
      saveState();
      document.getElementById('budgetModal').classList.add('hidden');
      render();
    });
    document.getElementById('btnClearBudgetLimit').addEventListener('click', () => {
      const catId = document.getElementById('budgetCatId').value;
      state.budgets = C.setCategoryBudgetCents(state.budgets, catId, ui.year, ui.month, 0);
      saveState();
      document.getElementById('budgetModal').classList.add('hidden');
      render();
    });

    const goalsSearchEl = document.getElementById('goalsSearchInput');
    if (goalsSearchEl) {
      goalsSearchEl.addEventListener('input', (e) => {
        ui.goalsSearch = e.target.value || '';
        renderGoals();
      });
    }
    const invSearchEl = document.getElementById('investmentsSearchInput');
    if (invSearchEl) {
      invSearchEl.addEventListener('input', (e) => {
        ui.invSearch = e.target.value || '';
        renderInvestments();
      });
    }

    // Simulador de investimentos
    const simFormCard = document.getElementById('simFormCard');
    if (simFormCard) {
      simFormCard.addEventListener('input', (e) => {
        if (!e.target) return;
        if (e.target.id === 'simTicker' || e.target.id === 'simQuantity') renderSimQuotePanel();
        if (e.target.id === 'simEndDate' || e.target.id === 'simRedemptionDate' || e.target.id === 'simEarlyRedemption') {
          updateSimHorizonUi();
        }
        if (e.target.id !== 'simProduct') scheduleSimResults(140);
      });
      simFormCard.addEventListener('change', (e) => {
        if (!e.target) return;
        if (e.target.id === 'simProduct') {
          handleSimProductChange();
          return;
        }
        if (e.target.id === 'simTicker' || e.target.id === 'simQuantity') renderSimQuotePanel();
        if (e.target.id === 'simEndDate' || e.target.id === 'simRedemptionDate' || e.target.id === 'simEarlyRedemption') {
          updateSimHorizonUi();
        }
        scheduleSimResults(80);
      });
    }
    const simReset = document.getElementById('btnSimReset');
    if (simReset) simReset.addEventListener('click', () => resetSimulator());
    const simRefreshQuotes = document.getElementById('btnSimRefreshQuotes');
    if (simRefreshQuotes) simRefreshQuotes.addEventListener('click', () => loadSimulatorQuotes(true));
    const simFetchQuote = document.getElementById('btnSimFetchQuote');
    if (simFetchQuote) simFetchQuote.addEventListener('click', () => handleSimFetchQuote());
    const simUseQuote = document.getElementById('btnSimUseQuote');
    if (simUseQuote) simUseQuote.addEventListener('click', () => useSimQuoteValue());
    const simSaveTop = document.getElementById('btnSimSaveTop');
    if (simSaveTop) simSaveTop.addEventListener('click', () => openSimSaveModal());
    const simSaveCard = document.getElementById('btnSimSaveCard');
    if (simSaveCard) simSaveCard.addEventListener('click', () => openSimSaveModal());
    const simExportJson = document.getElementById('btnSimExportJson');
    if (simExportJson) simExportJson.addEventListener('click', () => exportSimJson());
    const simExportCsv = document.getElementById('btnSimExportCsv');
    if (simExportCsv) simExportCsv.addEventListener('click', () => exportSimCsv());
    const simSaveClose = document.getElementById('btnCloseSimSave');
    if (simSaveClose) simSaveClose.addEventListener('click', () => closeSimSaveModal());
    const simSaveModal = document.getElementById('simSaveModal');
    if (simSaveModal) simSaveModal.addEventListener('click', (e) => {
      if (e.target.id === 'simSaveModal') closeSimSaveModal();
    });
    const simSaveForm = document.getElementById('simSaveForm');
    if (simSaveForm) simSaveForm.addEventListener('submit', handleSimSaveSubmit);

    // Modal Meta
    document.getElementById('btnCloseGoalModal').addEventListener('click', () => document.getElementById('goalModal').classList.add('hidden'));
    document.getElementById('goalModal').addEventListener('click', (e) => {
      if (e.target.id === 'goalModal') document.getElementById('goalModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-goal-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.goalOwner = btn.dataset.goalOwner;
        document.querySelectorAll('[data-goal-owner]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    document.getElementById('goalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('goalFormError');
      const name = document.getElementById('goalName').value.trim().slice(0, 80);
      const targetCents = C.parseBRL(document.getElementById('goalTarget').value);
      const rawInit = document.getElementById('goalInitial').value.trim();
      const initialCents = rawInit ? C.parseBRL(rawInit) : 0;
      const targetDate = document.getElementById('goalDate').value;

      if (!name) {
        errEl.textContent = 'Informe o nome da meta.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!targetCents) {
        errEl.textContent = 'Informe o valor total desejado.';
        errEl.classList.remove('hidden');
        return;
      }
      if (rawInit && initialCents === null) {
        errEl.textContent = 'Valor inicial inválido.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(targetDate)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }

      const editId = document.getElementById('goalEditId').value;
      if (editId) {
        const idx = state.goals.findIndex((g) => g.id === editId);
        if (idx !== -1) {
          state.goals[idx] = { ...state.goals[idx], name, targetCents, initialCents: initialCents || 0, targetDate, owner: ui.goalOwner };
        }
      } else {
        state.goals.push({
          id: 'goal_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          name,
          targetCents,
          initialCents: initialCents || 0,
          targetDate,
          owner: ui.goalOwner,
          history: [],
          createdAt: Date.now()
        });
      }
      saveState();
      document.getElementById('goalModal').classList.add('hidden');
      render();
    });

    // Modal de investimento
    document.getElementById('btnOpenNewInvestment').addEventListener('click', () => openInvestmentModal(null));
    const btnRefreshQuotes = document.getElementById('btnRefreshQuotes');
    if (btnRefreshQuotes) btnRefreshQuotes.addEventListener('click', () => refreshInvestmentQuotes(null));
    const invTypeSel = document.getElementById('investmentType');
    if (invTypeSel) invTypeSel.addEventListener('change', syncInvestmentVarFields);
    document.getElementById('btnCloseInvestmentModal').addEventListener('click', () => document.getElementById('investmentModal').classList.add('hidden'));
    document.getElementById('investmentModal').addEventListener('click', (e) => {
      if (e.target.id === 'investmentModal') document.getElementById('investmentModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-investment-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.investmentOwner = btn.dataset.investmentOwner;
        document.querySelectorAll('[data-investment-owner]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    document.getElementById('investmentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('investmentFormError');
      const name = document.getElementById('investmentName').value.trim().slice(0, 80);
      const type = C.getInvestmentType(document.getElementById('investmentType').value).id;
      const institution = document.getElementById('investmentInstitution').value.trim().slice(0, 80);
      const rawTicker = document.getElementById('investmentTicker').value.trim();
      const ticker = C.normalizeTicker(rawTicker) || C.inferTickerFromInvestment({ name, type });
      const rawQty = document.getElementById('investmentQuantity').value.trim();
      const parsedQty = rawQty ? parseDecimalQty(rawQty) : 0;
      const investedCents = C.parseBRL(document.getElementById('investmentInvested').value);
      const rawCurrent = document.getElementById('investmentCurrent').value.trim();
      let currentCents = rawCurrent ? C.parseBRL(rawCurrent) : investedCents;
      const rawTarget = document.getElementById('investmentTarget').value.trim();
      const cleanedTarget = rawTarget.replace(/R\$\s*/gi, '').replace(/\s+/g, '');
      const targetCents = !rawTarget
        ? 0
        : (/^0+(?:[.,]0+)?$/.test(cleanedTarget) ? 0 : C.parseBRL(rawTarget));

      if (!name) {
        errEl.textContent = 'Informe o nome do investimento.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!institution) {
        errEl.textContent = 'Informe a instituição financeira.';
        errEl.classList.remove('hidden');
        return;
      }
      if (rawQty && parsedQty === null) {
        errEl.textContent = 'Quantidade inválida. Informe um número positivo (ex.: 10 ou 0,05).';
        errEl.classList.remove('hidden');
        return;
      }
      if (!investedCents) {
        errEl.textContent = 'Informe o valor investido.';
        errEl.classList.remove('hidden');
        return;
      }
      if (rawCurrent && !currentCents) {
        errEl.textContent = 'Valor atual inválido.';
        errEl.classList.remove('hidden');
        return;
      }
      if (rawTarget && targetCents === null) {
        errEl.textContent = 'Meta específica inválida.';
        errEl.classList.remove('hidden');
        return;
      }

      const todayISO = C.localDateISO(new Date());
      const appendInvSnapshot = (prevHistory, prevCreatedAt, prevInvested, prevAmount, nextAmt) => {
        const list = Array.isArray(prevHistory) ? prevHistory.slice() : [];
        if (!list.length && Number.isFinite(prevCreatedAt) && prevAmount > 0) {
          const origISO = C.localDateISO(new Date(prevCreatedAt));
          if (origISO < todayISO) {
            list.push({ date: origISO, investedCents: prevInvested || prevAmount, amountCents: prevAmount });
          }
        }
        const existingIdx = list.findIndex((p) => p && p.date === todayISO);
        const point = { date: todayISO, investedCents, amountCents: nextAmt };
        if (existingIdx !== -1) list[existingIdx] = point;
        else list.push(point);
        return list.slice(-120);
      };

      state.investments = state.investments || [];
      const owner = C.OWNERS.some((o) => o.id === ui.investmentOwner) ? ui.investmentOwner : 'casal';
      const editId = document.getElementById('investmentEditId').value;
      if (editId) {
        const idx = state.investments.findIndex((inv) => inv.id === editId);
        if (idx !== -1) {
          const prev = state.investments[idx];
          const sameTicker = Boolean(ticker && prev.ticker && ticker === prev.ticker);
          if (!rawCurrent && sameTicker && prev.quotePriceCents > 0 && parsedQty > 0) {
            currentCents = Math.max(1, Math.round(parsedQty * prev.quotePriceCents));
          }
          const updatedInv = {
            ...prev,
            name,
            type,
            institution,
            investedCents,
            amountCents: currentCents,
            targetCents,
            owner,
            history: appendInvSnapshot(prev.history, prev.createdAt, prev.investedCents, prev.amountCents, currentCents)
          };
          if (ticker) updatedInv.ticker = ticker;
          else delete updatedInv.ticker;
          if (parsedQty > 0) updatedInv.quantity = parsedQty;
          else delete updatedInv.quantity;
          if (!sameTicker) {
            delete updatedInv.quotePriceCents;
            delete updatedInv.quoteChangePct;
            delete updatedInv.quoteUpdatedAt;
            delete updatedInv.quoteSource;
          }
          state.investments[idx] = updatedInv;
        }
      } else {
        const newInv = {
          id: 'inv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          name,
          type,
          institution,
          investedCents,
          amountCents: currentCents,
          targetCents,
          owner,
          history: [{ date: todayISO, investedCents, amountCents: currentCents }],
          createdAt: Date.now()
        };
        if (ticker) newInv.ticker = ticker;
        if (parsedQty > 0) newInv.quantity = parsedQty;
        state.investments.push(newInv);
      }
      saveState();
      document.getElementById('investmentModal').classList.add('hidden');
      render();
    });

    // Modal Detalhamento de KPI (A pagar / Investido) e Aporte em Investimento
    document.getElementById('btnCloseKpiDetailModal').addEventListener('click', () => document.getElementById('kpiDetailModal').classList.add('hidden'));
    document.getElementById('kpiDetailModal').addEventListener('click', (e) => {
      if (e.target.id === 'kpiDetailModal') document.getElementById('kpiDetailModal').classList.add('hidden');
    });
    document.getElementById('btnCloseInvMoveModal').addEventListener('click', () => document.getElementById('investmentMoveModal').classList.add('hidden'));
    document.getElementById('investmentMoveModal').addEventListener('click', (e) => {
      if (e.target.id === 'investmentMoveModal') document.getElementById('investmentMoveModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-inv-move-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.invMoveType = btn.dataset.invMoveType === 'withdraw' ? 'withdraw' : 'deposit';
        document.querySelectorAll('[data-inv-move-type]').forEach((b) => b.classList.toggle('active', b === btn));
        const inv = (state.investments || []).find((x) => x.id === document.getElementById('invMoveId').value);
        if (inv) {
          document.getElementById('invMoveTitle').textContent = `${ui.invMoveType === 'withdraw' ? 'Resgatar de' : 'Aportar em'} · ${inv.name}`;
        }
      });
    });
    document.getElementById('invMoveForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('invMoveError');
      const invId = document.getElementById('invMoveId').value;
      const amountCents = C.parseBRL(document.getElementById('invMoveAmount').value);
      const date = document.getElementById('invMoveDate').value;
      const note = document.getElementById('invMoveNote').value.trim().slice(0, 80);
      const inv = (state.investments || []).find((x) => x.id === invId);
      if (!inv) return;
      if (!amountCents) {
        errEl.textContent = 'Informe um valor válido maior que zero.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(date)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }
      if (ui.invMoveType === 'withdraw' && amountCents >= (inv.amountCents || 0)) {
        errEl.textContent = 'O resgate não pode ser igual ou maior que o valor atual (use Excluir se zerou o ativo).';
        errEl.classList.remove('hidden');
        return;
      }
      inv.contributions = Array.isArray(inv.contributions) ? inv.contributions : [];
      inv.contributions.push({
        id: 'invc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        type: ui.invMoveType,
        amountCents,
        date,
        note,
        createdAt: Date.now()
      });
      if (ui.invMoveType === 'withdraw') {
        inv.amountCents = Math.max(1, (inv.amountCents || 0) - amountCents);
      } else {
        inv.investedCents = (inv.investedCents || 0) + amountCents;
        inv.amountCents = (inv.amountCents || 0) + amountCents;
      }
      inv.history = Array.isArray(inv.history) ? inv.history.slice() : [];
      const existingPt = inv.history.findIndex((p) => p && p.date === date);
      const pt = { date, investedCents: inv.investedCents, amountCents: inv.amountCents };
      if (existingPt !== -1) inv.history[existingPt] = pt;
      else inv.history.push(pt);
      inv.history.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      saveState();
      document.getElementById('investmentMoveModal').classList.add('hidden');
      render();
    });

    // Modal Guardar / Retirar / Corrigir histórico
    document.getElementById('btnCloseGoalMoveModal').addEventListener('click', () => document.getElementById('goalMoveModal').classList.add('hidden'));
    document.getElementById('goalMoveModal').addEventListener('click', (e) => {
      if (e.target.id === 'goalMoveModal') document.getElementById('goalMoveModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-move-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.moveType = btn.dataset.moveType;
        document.querySelectorAll('[data-move-type]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    document.getElementById('goalMoveForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('goalMoveError');
      const goalId = document.getElementById('goalMoveGoalId').value;
      const entryId = document.getElementById('goalMoveEntryId').value;
      const amountCents = C.parseBRL(document.getElementById('goalMoveAmount').value);
      const date = document.getElementById('goalMoveDate').value;
      const goal = (state.goals || []).find((g) => g.id === goalId);

      if (!goal) return;
      if (!amountCents) {
        errEl.textContent = 'Informe um valor válido maior que zero.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(date)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }

      if (ui.moveType === 'withdraw') {
        // Verifica saldo disponível considerando eventual edição
        const simulatedGoal = {
          ...goal,
          history: (goal.history || []).filter((h) => h.id !== entryId)
        };
        const available = C.calcGoalMetrics(simulatedGoal).savedCents;
        if (amountCents > available) {
          errEl.textContent = `Você tem ${C.formatBRL(available)} disponível nesta meta para retirar.`;
          errEl.classList.remove('hidden');
          return;
        }
      }

      if (entryId) {
        const idx = (goal.history || []).findIndex((h) => h.id === entryId);
        if (idx !== -1) {
          goal.history[idx] = { ...goal.history[idx], type: ui.moveType, amountCents, date };
        }
      } else {
        goal.history = goal.history || [];
        goal.history.push({
          id: 'gh_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          type: ui.moveType,
          amountCents,
          date,
          createdAt: Date.now()
        });
      }

      saveState();
      document.getElementById('goalMoveModal').classList.add('hidden');
      render();
    });

    // Modal Nova / Editar Conta Fixa
    document.getElementById('btnOpenNewBill').addEventListener('click', () => openBillModal(null));
    document.getElementById('btnCloseBillModal').addEventListener('click', () => document.getElementById('billModal').classList.add('hidden'));
    document.getElementById('billModal').addEventListener('click', (e) => {
      if (e.target.id === 'billModal') document.getElementById('billModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-bill-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.billType = btn.dataset.billType === 'income' ? 'income' : 'expense';
        syncBillTypeUi();
      });
    });
    document.querySelectorAll('[data-bill-due-rule]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.billDueRule = btn.dataset.billDueRule === 'business_day' ? 'business_day' : 'fixed';
        syncBillDueRuleUi();
      });
    });
    document.getElementById('billDueDay').addEventListener('input', updateBillDuePreview);
    document.getElementById('billStartMonth').addEventListener('change', updateBillDuePreview);
    document.querySelectorAll('[data-bill-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.billOwner = btn.dataset.billOwner;
        document.querySelectorAll('[data-bill-owner]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    document.querySelectorAll('[data-bill-recurring]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.billRecurring = btn.dataset.billRecurring === 'true';
        syncBillRecurrenceUi();
        updateBillDuePreview();
      });
    });
    document.getElementById('billForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('billFormError');
      const name = document.getElementById('billName').value.trim().slice(0, 80);
      const amountCents = C.parseBRL(document.getElementById('billAmount').value);
      const billType = ui.billType === 'income' ? 'income' : 'expense';
      const dueRule = ui.billDueRule === 'business_day' ? 'business_day' : 'fixed';
      const maxDueDay = dueRule === 'business_day' ? 23 : 31;
      const dueDay = Number(document.getElementById('billDueDay').value);
      const category = document.getElementById('billCategory').value;
      const variableAmount = document.getElementById('billVariable').checked;
      const curKey = C.getMonthKey(ui.year, ui.month);
      const startMonthEl = document.getElementById('billStartMonth');
      const endMonthEl = document.getElementById('billEndMonth');
      const startMonth = startMonthEl && /^\d{4}-\d{2}$/.test(startMonthEl.value) ? startMonthEl.value : curKey;
      const rawEnd = endMonthEl ? endMonthEl.value.trim() : '';
      const endMonth = ui.billRecurring ? rawEnd : '';

      if (!name) {
        errEl.textContent = 'Informe o nome da conta.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!amountCents) {
        errEl.textContent = 'Informe um valor válido maior que zero.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > maxDueDay) {
        errEl.textContent = dueRule === 'business_day'
          ? 'Informe um dia útil entre 1 e 23.'
          : 'Informe um dia de vencimento entre 1 e 31.';
        errEl.classList.remove('hidden');
        return;
      }
      if (endMonth && !/^\d{4}-\d{2}$/.test(endMonth)) {
        errEl.textContent = 'Informe um mês final válido.';
        errEl.classList.remove('hidden');
        return;
      }
      if (endMonth && endMonth < startMonth) {
        errEl.textContent = 'O mês final não pode ser anterior ao mês inicial.';
        errEl.classList.remove('hidden');
        return;
      }

      const editId = document.getElementById('billEditId').value;
      if (editId) {
        const idx = (state.bills || []).findIndex((b) => b.id === editId);
        if (idx !== -1) {
          const existing = state.bills[idx];
          const patch = { type: billType, name, amountCents, dueRule, dueDay, category, owner: ui.billOwner, variableAmount };
          const scopeSel = document.getElementById('billEditScope');
          const scope = ui.billRecurring ? (scopeSel ? scopeSel.value : 'from_current') : 'all';
          if (scope === 'all') {
            const nextBill = {
              ...existing,
              ...patch,
              startMonth,
              recurring: ui.billRecurring,
              endMonth
            };
            delete nextBill.revisions;
            state.bills[idx] = nextBill;
          } else {
            const nextIdx = ymIndex(ui.year, ui.month) + 1;
            const nextKey = `${Math.floor(nextIdx / 12)}-${String((((nextIdx % 12) + 12) % 12) + 1).padStart(2, '0')}`;
            const targetKey = scope === 'from_next' ? nextKey : curKey;
            if (!startMonth || targetKey <= startMonth) {
              const nextRevs = {};
              if (existing.revisions && typeof existing.revisions === 'object') {
                Object.keys(existing.revisions).forEach((mk) => {
                  if (mk < targetKey) nextRevs[mk] = existing.revisions[mk];
                });
              }
              const nextBill = {
                ...existing,
                ...patch,
                startMonth,
                recurring: ui.billRecurring,
                endMonth
              };
              if (Object.keys(nextRevs).length) nextBill.revisions = nextRevs;
              else delete nextBill.revisions;
              state.bills[idx] = nextBill;
            } else {
              const nextRevs = {};
              if (existing.revisions && typeof existing.revisions === 'object') {
                Object.keys(existing.revisions).forEach((mk) => {
                  if (mk < targetKey) nextRevs[mk] = existing.revisions[mk];
                });
              }
              nextRevs[targetKey] = patch;
              state.bills[idx] = {
                ...existing,
                startMonth,
                recurring: ui.billRecurring,
                endMonth,
                revisions: nextRevs
              };
            }
          }
        }
      } else {
        state.bills = state.bills || [];
        const newBill = {
          id: 'bill_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          type: billType,
          name,
          amountCents,
          dueRule,
          dueDay,
          category,
          owner: ui.billOwner,
          variableAmount,
          startMonth,
          recurring: ui.billRecurring,
          endMonth,
          active: true,
          createdAt: Date.now()
        };
        state.bills.push(newBill);
        saveState();
        document.getElementById('billModal').classList.add('hidden');
        render();
        if (startMonth !== curKey) {
          const [sy, sm] = startMonth.split('-').map(Number);
          const mName = C.MONTHS[sm - 1] ? C.MONTHS[sm - 1].short : String(sm).padStart(2, '0');
          showUndoToast(`Conta agendada para ${mName}/${sy}.`, () => {
            const bi = (state.bills || []).findIndex((x) => x.id === newBill.id);
            if (bi !== -1) state.bills.splice(bi, 1);
          });
        }
        return;
      }
      saveState();
      document.getElementById('billModal').classList.add('hidden');
      render();
    });

    // Modal Pagar Conta Variável
    document.getElementById('btnCloseBillPayModal').addEventListener('click', () => document.getElementById('billPayModal').classList.add('hidden'));
    document.getElementById('billPayModal').addEventListener('click', (e) => {
      if (e.target.id === 'billPayModal') document.getElementById('billPayModal').classList.add('hidden');
    });
    document.getElementById('billPayForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('billPayError');
      const billId = document.getElementById('billPayId').value;
      const amountCents = C.parseBRL(document.getElementById('billPayAmount').value);
      const payDate = document.getElementById('billPayDate').value;
      const bill = (state.bills || []).find((b) => b.id === billId);
      if (!bill) return;
      if (!amountCents) {
        errEl.textContent = 'Informe o valor pago válido.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(payDate)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }
      document.getElementById('billPayModal').classList.add('hidden');
      markBillPaid(bill, amountCents, payDate);
    });

    document.getElementById('btnUndoDelete').addEventListener('click', () => {
      if (!ui.lastUndo) return;
      ui.lastUndo();
      ui.lastUndo = null;
      clearTimeout(ui.undoTimer);
      document.getElementById('undoToast').classList.add('hidden');
      saveState();
      render();
    });

    // Backup local
    document.getElementById('btnCopyBackup').addEventListener('click', async () => {
      const text = JSON.stringify(state);
      const status = document.getElementById('copyStatus');
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Backup copiado para a área de transferência.';
        status.classList.remove('hidden');
      } catch {
        status.textContent = 'Não foi possível copiar automaticamente. Use a sincronização com a planilha.';
        status.className = 'status-msg err';
        status.classList.remove('hidden');
      }
    });

    const cloudCfg = loadCloudConfig();
    function bindCloudFieldPair(urlId, tokenId, urlKey, tokenKey, extraPatchFn) {
      const urlEl = document.getElementById(urlId);
      const tokEl = document.getElementById(tokenId);
      urlEl.value = cloudCfg[urlKey] || '';
      tokEl.value = cloudCfg[tokenKey] || '';
      const saveDraft = () => {
        const rawUrl = urlEl.value.trim();
        const norm = C.normalizeAppsScriptUrl(rawUrl);
        const url = norm.ok ? norm.url : rawUrl;
        const token = tokEl.value.trim();
        const patch = { [urlKey]: url, [tokenKey]: token };
        if (extraPatchFn) Object.assign(patch, extraPatchFn(url, token) || {});
        saveCloudPatch(patch);
      };
      ['input', 'change', 'blur'].forEach((ev) => {
        urlEl.addEventListener(ev, saveDraft);
        tokEl.addEventListener(ev, saveDraft);
      });
    }

    bindCloudFieldPair('cloudUrlInput', 'cloudTokenInput', 'url', 'token', (url, token) => {
      const prev = loadCloudConfig();
      if (prev.url !== url || prev.token !== token) {
        return { lastLocalHash: '', lastRemoteHash: '', lastSyncAt: 0, lastRemoteUpdatedAt: '', cloudHasManifest: false };
      }
      return null;
    });
    bindCloudFieldPair('fisioUrlInput', 'fisioTokenInput', 'fisioUrl', 'fisioToken', () => ({ fisioAuthBlocked: false }));
    document.getElementById('fisioAutoSyncCheck').checked = cloudCfg.fisioAutoSync !== false;
    document.getElementById('fisioAutoSyncCheck').addEventListener('change', (e) => {
      saveCloudPatch({ fisioAutoSync: e.target.checked });
    });
    document.getElementById('btnSyncFisioBackup').addEventListener('click', () => syncScarletFisio(false));
    document.getElementById('btnCloudSync').addEventListener('click', async () => {
      const cfg = validateCloudInputs();
      if (!cfg) return;
      const res = await syncMainCloud({ auto: false, reason: 'manual' });
      if (res && res.ok) refreshCloudUi();
    });
    document.getElementById('btnConfirmCloudPull').addEventListener('click', async () => {
      if (!ui.cloudConflictMeta) return;
      let remoteState = ui.cloudConflictRemote;
      try {
        if (!remoteState) {
          const remote = await fetchCloudBackup(loadCloudConfig());
          remoteState = remote.state;
        }
        await applyRemoteBackup(remoteState, ui.cloudConflictMeta.hash || '', ui.cloudConflictMeta.updatedAt || '');
        ui.cloudLastMessage = 'Dados atualizados a partir da planilha.';
        showCloudStatus('Dados atualizados a partir da planilha.', false);
      } catch (err) {
        showCloudStatus((err && err.message) || 'Não foi possível trazer o backup da planilha.', true);
      }
    });
    document.getElementById('btnConfirmCloudPush').addEventListener('click', async () => {
      const cfg = loadCloudConfig();
      if (!cloudConfigValid(cfg)) return;
      try {
        await pushCloudBackup(cfg, '', true);
        clearCloudConflict();
        showCloudStatus('Backup deste aparelho enviado para a planilha.', false);
      } catch (err) {
        showCloudStatus((err && err.message) || 'Não foi possível enviar o backup.', true);
      }
    });
    document.getElementById('btnCancelCloudPull').addEventListener('click', () => {
      clearCloudConflict();
    });
    document.getElementById('btnSyncBanner').addEventListener('click', () => {
      ui.tab = 'backup';
      render();
      const box = document.getElementById('cloudConfirmBox');
      if (box && ui.cloudConflict) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      document.getElementById('btnInstallPwa').classList.add('hidden');
    }

    async function handleInstallClick() {
      if (ui.deferredInstallPrompt) {
        ui.deferredInstallPrompt.prompt();
        await ui.deferredInstallPrompt.userChoice;
        ui.deferredInstallPrompt = null;
        return;
      }
      document.getElementById('installHelpModal').classList.remove('hidden');
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      document.getElementById('btnInstallPwa').classList.remove('hidden');
    });
    window.addEventListener('appinstalled', () => {
      ui.deferredInstallPrompt = null;
      document.getElementById('btnInstallPwa').classList.add('hidden');
    });
    document.getElementById('btnInstallPwa').addEventListener('click', handleInstallClick);
    document.getElementById('btnCloseInstallHelp').addEventListener('click', () => {
      document.getElementById('installHelpModal').classList.add('hidden');
    });
    document.getElementById('installHelpModal').addEventListener('click', (e) => {
      if (e.target.id === 'installHelpModal') e.currentTarget.classList.add('hidden');
    });
    document.getElementById('btnApplyUpdate').addEventListener('click', () => {
      if (ui.waitingWorker) ui.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });

    // VA & VR, Notas e QR Code
    document.querySelectorAll('[data-notes-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.notesScope = btn.dataset.notesScope;
        renderBenefitsAndPurchases();
      });
    });
    document.getElementById('purchaseSearchInput').addEventListener('input', (e) => {
      ui.purchaseSearch = e.target.value;
      renderBenefitsAndPurchases();
    });
    document.getElementById('btnOpenNewPurchase').addEventListener('click', () => openPurchaseModal(null));
    document.getElementById('btnRecoverPurchases').addEventListener('click', () => {
      if (!B) return;
      B.ensureRecoveredPurchases(state, true);
      saveState();
      render();
    });
    document.getElementById('btnClosePurchaseModal').addEventListener('click', () => document.getElementById('purchaseModal').classList.add('hidden'));
    document.getElementById('purchaseModal').addEventListener('click', (e) => {
      if (e.target.id === 'purchaseModal') document.getElementById('purchaseModal').classList.add('hidden');
    });
    ['purchaseSplitToggle', 'purchaseTotal', 'purchaseSplitAmt1', 'purchaseSplitMethod2'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateSplitPreview);
      document.getElementById(id).addEventListener('change', updateSplitPreview);
    });
    document.getElementById('purchaseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('purchaseFormError');
      const marketName = document.getElementById('purchaseMarket').value.trim().slice(0, 100) || 'Supermercado';
      const totalCents = C.parseBRL(document.getElementById('purchaseTotal').value);
      const date = document.getElementById('purchaseDate').value;
      const paymentMethod = document.getElementById('purchaseMethod').value;
      const notes = document.getElementById('purchaseNotes').value.trim().slice(0, 200);
      const nfeKey = document.getElementById('purchaseNfeKey').value.trim();
      const nfeUrl = document.getElementById('purchaseNfeUrl').value.trim();

      if (!totalCents) {
        errEl.textContent = 'Informe o total válido da compra.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(date)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }

      let splitPayment = null;
      if (document.getElementById('purchaseSplitToggle').checked) {
        const a1Cents = C.parseBRL(document.getElementById('purchaseSplitAmt1').value);
        const m2 = document.getElementById('purchaseSplitMethod2').value;
        if (!a1Cents || a1Cents >= totalCents || m2 === paymentMethod) {
          errEl.textContent = 'Na divisão, informe valor menor que o total e escolha uma 2ª forma diferente.';
          errEl.classList.remove('hidden');
          return;
        }
        splitPayment = {
          enabled: true,
          method1: paymentMethod,
          amount1: Math.round(a1Cents) / 100,
          method2: m2,
          amount2: Math.round(totalCents - a1Cents) / 100
        };
      }

      const editId = document.getElementById('purchaseEditId').value;
      state.purchases = state.purchases || [];
      const existingByKey = !editId && nfeKey ? state.purchases.find((x) => x.nfeKey === nfeKey) : null;
      const targetId = editId || (existingByKey && existingByKey.id);

      const purchaseCatEl = document.getElementById('purchaseCategory');
      const purchaseCategory = purchaseCatEl && purchaseCatEl.value ? purchaseCatEl.value : 'alimentacao';
      const rec = {
        id: targetId || ('nfe_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)),
        marketName,
        date,
        monthKey: date.slice(0, 7),
        total: Math.round(totalCents) / 100,
        paymentMethod,
        category: purchaseCategory,
        splitPayment,
        items: ui.pendingPurchaseItems.slice(),
        nfeKey,
        nfeUrl,
        notes,
        createdAt: new Date().toISOString()
      };

      if (targetId) {
        const idx = state.purchases.findIndex((x) => x.id === targetId);
        if (idx !== -1) state.purchases[idx] = { ...state.purchases[idx], ...rec };
        else state.purchases.push(rec);
      } else {
        state.purchases.push(rec);
      }

      saveState();
      document.getElementById('purchaseModal').classList.add('hidden');
      render();
    });

    // QR Code Modal
    document.getElementById('btnOpenQrScanner').addEventListener('click', () => openQrScannerModal());
    document.getElementById('btnPasteSefazDirect').addEventListener('click', openQrPasteFlow);

    // FAB contextual da aba VA & VR
    document.getElementById('btnCloseBenefitsQuickAdd').addEventListener('click', () => document.getElementById('benefitsQuickAddModal').classList.add('hidden'));
    document.getElementById('benefitsQuickAddModal').addEventListener('click', (e) => {
      if (e.target.id === 'benefitsQuickAddModal') e.currentTarget.classList.add('hidden');
    });
    document.getElementById('btnBenefitsQuickQr').addEventListener('click', () => {
      document.getElementById('benefitsQuickAddModal').classList.add('hidden');
      openQrScannerModal();
    });
    document.getElementById('btnBenefitsQuickPaste').addEventListener('click', () => {
      document.getElementById('benefitsQuickAddModal').classList.add('hidden');
      openQrPasteFlow();
    });
    document.getElementById('btnBenefitsQuickManual').addEventListener('click', () => {
      document.getElementById('benefitsQuickAddModal').classList.add('hidden');
      openPurchaseModal(null);
    });
    document.getElementById('btnCloseQrModal').addEventListener('click', () => {
      stopQrCamera();
      document.getElementById('qrModal').classList.add('hidden');
    });
    document.getElementById('qrModal').addEventListener('click', (e) => {
      if (e.target.id === 'qrModal') {
        stopQrCamera();
        document.getElementById('qrModal').classList.add('hidden');
      }
    });
    document.getElementById('btnStartQrCam').addEventListener('click', startQrCamera);
    document.getElementById('qrPhotoInput').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) decodeQrFromPhotoFile(f);
    });
    document.getElementById('btnParseQrManual').addEventListener('click', () => {
      const txt = document.getElementById('qrManualInput').value.trim();
      if (txt) processScannedText(txt);
    });
    document.getElementById('btnQrPasteSefaz').addEventListener('click', pasteSefazFromClipboard);
    document.getElementById('btnQrOpenSefaz').addEventListener('click', openSefazFromQrModal);
    document.getElementById('btnQrContinueWithoutItems').addEventListener('click', () => {
      stopQrCamera();
      document.getElementById('qrModal').classList.add('hidden');
      openPurchaseModal(ui.lastQrInfo ? { ...ui.lastQrInfo } : null);
    });

    document.getElementById('btnCopySefazLink').addEventListener('click', async () => {
      const url = document.getElementById('purchaseNfeUrl').value.trim();
      const key = document.getElementById('purchaseNfeKey').value.trim();
      const value = url || key;
      if (!value) return;
      const btn = document.getElementById('btnCopySefazLink');
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copiado!';
        setTimeout(() => { btn.textContent = url ? 'Copiar link da SEFAZ' : 'Copiar chave da nota'; }, 1800);
      } catch (_) {
        btn.textContent = 'Não foi possível copiar';
        setTimeout(() => { btn.textContent = url ? 'Copiar link da SEFAZ' : 'Copiar chave da nota'; }, 1800);
      }
    });

    // Ajustar / Histórico / Encerrar ciclo VA & VR
    const autoRollToggle = document.getElementById('benAutoRollover');
    if (autoRollToggle) {
      autoRollToggle.addEventListener('change', () => {
        const rollFields = document.getElementById('benRolloverFields');
        if (rollFields) rollFields.classList.toggle('hidden', autoRollToggle.checked);
      });
    }
    document.getElementById('btnOpenAdjustBenefits').addEventListener('click', openBenefitsAdjustModal);
    document.getElementById('btnCloseBenefitsAdjust').addEventListener('click', () => document.getElementById('benefitsAdjustModal').classList.add('hidden'));
    document.getElementById('benefitsAdjustForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!B) return;
      const cycleKey = document.getElementById('benCycleInput').value;
      if (!/^\d{4}-\d{2}$/.test(cycleKey)) return;
      const vaMonthOnlyEl = document.getElementById('benVaMonthOnly');
      const autoRollEl = document.getElementById('benAutoRollover');
      const autoRoll = autoRollEl ? autoRollEl.checked : false;
      B.updateMonthlyBenefitsConfig(state, cycleKey, {
        vaFixed: (C.parseBRL(document.getElementById('benVaFixed').value) || 205000) / 100,
        vaMonthOnly: vaMonthOnlyEl ? vaMonthOnlyEl.checked : true,
        vrDaily: (C.parseBRL(document.getElementById('benVrDaily').value) || 6500) / 100,
        vrDays: Number(document.getElementById('benVrDays').value) || 0,
        creditDate: document.getElementById('benCreditDate').value,
        autoRollover: autoRoll,
        vaRollover: (C.parseBRL(document.getElementById('benVaRoll').value) || 0) / 100,
        vrRollover: (C.parseBRL(document.getElementById('benVrRoll').value) || 0) / 100
      });
      ui.benefitsCycle = cycleKey;
      saveState();
      document.getElementById('benefitsAdjustModal').classList.add('hidden');
      render();
    });
    document.getElementById('btnOpenBenefitsHistory').addEventListener('click', openBenefitsHistoryModal);
    document.getElementById('btnOpenCloseCycle').addEventListener('click', openCloseCycleModal);
    document.getElementById('btnCloseBenefitsExtra').addEventListener('click', () => document.getElementById('benefitsExtraModal').classList.add('hidden'));
    document.getElementById('benefitsExtraBody').addEventListener('click', (e) => {
      if (e.target.id === 'btnConfirmCloseCycle' && B) {
        const dt = document.getElementById('closeCycleDateInput').value;
        const cycleKey = ui.benefitsCycle || B.getCurrentBenefitCycleKey(state);
        const res = B.closeBenefitCycleEarly(state, cycleKey, dt);
        ui.benefitsCycle = res.nextCycleKey;
        saveState();
        document.getElementById('benefitsExtraModal').classList.add('hidden');
        render();
      }
    });

    // Faturas: modal edição/adição, perfil, CSV/OFX, calculadora, combo, categorização, notas e import backup
    if (F) {
      document.getElementById('btnFaturaNewItem').addEventListener('click', () => openFaturaEditModal({ mode: 'new' }));
      document.getElementById('btnCloseFaturaEdit').addEventListener('click', () => document.getElementById('faturaEditModal').classList.add('hidden'));
      document.getElementById('faturaEditForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = F.ensureFaturasState(state);
        const errEl = document.getElementById('faturaEditError');
        const desc = document.getElementById('faturaItemDesc').value.trim().slice(0, 120);
        const valCents = C.parseBRL(document.getElementById('faturaItemVal').value);
        if (!desc || !valCents) {
          errEl.textContent = 'Informe descrição e valor mensal válido.';
          errEl.classList.remove('hidden');
          return;
        }
        const val = valCents / 100;
        const mode = document.getElementById('faturaEditMode').value;
        const mIdx = Number(document.getElementById('faturaEditMIdx').value) || 1;
        if (mode === 'edit') {
          const baseKey = document.getElementById('faturaEditKey').value;
          const extraIdxStr = document.getElementById('faturaEditExtraIdx').value;
          const applyAll = document.getElementById('faturaEditApplyAll').checked;
          if (baseKey) {
            f.overrides[baseKey] = val;
            if (applyAll) {
              const origDesc = baseKey.split('__')[0];
              const maxM = F.getMaxActiveMonth(f);
              for (let m = mIdx; m <= maxM; m++) {
                if (F.getMonthItems(f, m).some((x) => x.isBase && x.desc === origDesc)) {
                  f.overrides[F.overKey(origDesc, m)] = val;
                }
              }
            }
          } else if (extraIdxStr !== '' && f.extraItems[Number(extraIdxStr)]) {
            f.extraItems[Number(extraIdxStr)].desc = desc;
            f.extraItems[Number(extraIdxStr)].val = val;
          }
        } else {
          const de = Number(document.getElementById('faturaItemDe').value) || F.getDefaultInvoiceMonth(f);
          const parc = Math.max(1, Math.min(48, Number(document.getElementById('faturaItemParc').value) || 1));
          f.extraItems.push({ desc, val, de, ate: de + parc - 1, tag: 'extra', isExtra: true });
        }
        rememberDescription('fatura', desc);
        saveState();
        document.getElementById('faturaEditModal').classList.add('hidden');
        renderFaturasMonths(f);
      });

      document.getElementById('btnFaturaOpenProfile').addEventListener('click', () => {
        const f = F.ensureFaturasState(state);
        document.getElementById('profMeta').value = String(f.profile.meta || 3000);
        document.getElementById('profSelic').value = String(f.profile.selic || 13.75);
        document.getElementById('profCambio').value = String(f.profile.cambio || 5.55);
        document.getElementById('profMilhas').value = String(f.profile.milhas || 2.2);
        document.getElementById('profMilhaVal').value = String(f.profile.milhaVal != null ? f.profile.milhaVal : 0.03);
        document.getElementById('faturaProfileModal').classList.remove('hidden');
      });
      document.getElementById('btnCloseFaturaProfile').addEventListener('click', () => document.getElementById('faturaProfileModal').classList.add('hidden'));
      document.getElementById('faturaProfileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = F.ensureFaturasState(state);
        const num = (id, def) => { const n = parseFloat(String(document.getElementById(id).value).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : def; };
        f.profile.meta = num('profMeta', 3000);
        f.profile.selic = num('profSelic', 13.75);
        f.profile.cambio = num('profCambio', 5.55);
        f.profile.milhas = num('profMilhas', 2.2);
        f.profile.milhaVal = num('profMilhaVal', 0.03);
        saveState();
        document.getElementById('faturaProfileModal').classList.add('hidden');
        renderFaturasView();
      });

      document.getElementById('btnFaturaOpenImport').addEventListener('click', () => {
        const f = F.ensureFaturasState(state);
        document.getElementById('faturaImportMonth').innerHTML = buildMonthOptionsHtml(f, F.getDefaultInvoiceMonth(f));
        rebuildChipSelect(document.getElementById('faturaImportMonth'));
        document.getElementById('faturaImportPreview').innerHTML = '';
        ui.pendingCsvItems = [];
        document.getElementById('faturaImportModal').classList.remove('hidden');
      });
      document.getElementById('btnCloseFaturaImport').addEventListener('click', () => document.getElementById('faturaImportModal').classList.add('hidden'));
      document.getElementById('faturaCsvFile').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => { document.getElementById('faturaCsvPaste').value = String(reader.result || ''); };
        reader.readAsText(file);
      });
      document.getElementById('btnAnalyzeCsv').addEventListener('click', () => {
        const f = F.ensureFaturasState(state);
        const raw = document.getElementById('faturaCsvPaste').value;
        const parsed = F.parseFaturaData(raw);
        if (!parsed.length) {
          document.getElementById('faturaImportPreview').innerHTML = '<div class="status-msg err">Nenhum item reconhecido no CSV/OFX.</div>';
          return;
        }
        const inferred = F.inferTargetMonthFromItems(parsed, f);
        if (inferred) document.getElementById('faturaImportMonth').value = String(inferred);
        syncChipSelect(document.getElementById('faturaImportMonth'));
        const mIdx = Number(document.getElementById('faturaImportMonth').value) || F.getDefaultInvoiceMonth(f);
        const existing = F.getMonthItems(f, mIdx);
        ui.pendingCsvItems = parsed.map((c) => ({ ...c, match: F.detectItemMatch(c, existing) }));
        document.getElementById('faturaImportPreview').innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;">Encontrados <strong>${ui.pendingCsvItems.length}</strong> itens para <strong>${C.escapeHtml(F.getMonthName(mIdx))}</strong>:</div>
          <div class="items-mini" style="max-height:180px;overflow-y:auto;">
            ${ui.pendingCsvItems.map((it, i) => `<label class="check-row" style="padding:3px 0;"><input type="checkbox" data-csv-idx="${i}" ${it.match.type === 'exact' ? '' : 'checked'}><span>${C.escapeHtml(it.desc)} — <strong>${C.escapeHtml(formatBRLNumber(it.val))}</strong> ${it.match.type === 'exact' ? '· já existe' : ''}</span></label>`).join('')}
          </div>
          <button type="button" class="btn" id="btnConfirmCsvImport" style="width:100%;margin-top:8px;">Adicionar marcados na fatura</button>
        `;
      });
      document.getElementById('faturaImportPreview').addEventListener('click', (e) => {
        if (e.target.id !== 'btnConfirmCsvImport') return;
        const f = F.ensureFaturasState(state);
        const mIdx = Number(document.getElementById('faturaImportMonth').value) || F.getDefaultInvoiceMonth(f);
        let added = 0;
        document.querySelectorAll('[data-csv-idx]').forEach((cb) => {
          if (!cb.checked) return;
          const it = ui.pendingCsvItems[Number(cb.dataset.csvIdx)];
          if (it) {
            f.extraItems.push({ desc: it.desc, val: it.val, de: mIdx, ate: mIdx, tag: 'extra', isExtra: true });
            added++;
          }
        });
        saveState();
        document.getElementById('faturaImportModal').classList.add('hidden');
        renderFaturasMonths(f);
        showUndoToast(`${added} itens importados na fatura.`, () => { f.extraItems.splice(f.extraItems.length - added, added); });
      });

      ['calcCashPrice', 'calcDiscountPct', 'calcInstTotal', 'calcMaxParc', 'calcPayType', 'calcInvestRate', 'calcBoletoEntry', 'calcBoletoInterval', 'calcStartMonth', 'calcUseMiles', 'calcUseBudget'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => renderFaturaCalcResults(F.ensureFaturasState(state)));
        el.addEventListener('change', () => {
          const f = F.ensureFaturasState(state);
          f.useMiles = document.getElementById('calcUseMiles').checked;
          f.useBudget = document.getElementById('calcUseBudget').checked;
          renderFaturaCalcResults(f);
        });
      });

      document.getElementById('faturaHistList').addEventListener('change', (e) => {
        const cb = e.target.closest('[data-combo-check]');
        if (!cb) return;
        const idx = Number(cb.dataset.comboCheck);
        if (cb.checked) ui.selectedComboIndices.add(idx);
        else ui.selectedComboIndices.delete(idx);
        document.getElementById('comboSelCount').textContent = String(ui.selectedComboIndices.size);
      });

      document.getElementById('btnOpenComboModal').addEventListener('click', () => {
        const f = F.ensureFaturasState(state);
        const items = Array.from(ui.selectedComboIndices).map((i) => f.purchHist[i]).filter(Boolean);
        const body = document.getElementById('faturaComboBody');
        if (items.length < 2) {
          body.innerHTML = '<div class="empty-txt">Marque pelo menos 2 simulações no histórico para montar uma Compra Combinada.</div>';
        } else {
          const nMap = {};
          items.forEach((h, i) => {
            const w = h.winN != null ? h.winN : (h.bestN || 0);
            nMap[i] = w > 0 ? w : 1;
          });
          const plan = F.buildComboPlan(items, nMap, F.getFirstOpenMonth(f));
          body.innerHTML = `
            <div style="font-size:13px;margin-bottom:8px;">Total combinado: <strong>${C.escapeHtml(formatBRLNumber(plan.grandTotal))}</strong> · Pico em ${C.escapeHtml(F.getMonthName(plan.peakMonth))}: <strong>${C.escapeHtml(formatBRLNumber(plan.peakVal))}</strong></div>
            <div class="items-mini">${plan.months.map((mm) =>
              `<div style="display:flex;justify-content:space-between;padding:2px 0;"><span>${C.escapeHtml(F.getMonthName(mm.mIdx))}</span><strong>+${C.escapeHtml(formatBRLNumber(mm.sum))}</strong></div>`
            ).join('')}</div>
          `;
        }
        document.getElementById('faturaComboModal').classList.remove('hidden');
      });
      document.getElementById('btnCloseFaturaCombo').addEventListener('click', () => document.getElementById('faturaComboModal').classList.add('hidden'));

      document.getElementById('btnCloseFaturaCat').addEventListener('click', () => document.getElementById('faturaCatModal').classList.add('hidden'));
      document.getElementById('btnCloseFaturaNewCat').addEventListener('click', () => document.getElementById('faturaNewCatModal').classList.add('hidden'));

      function openFaturaNewCatModal(editId) {
        const f = F.ensureFaturasState(state);
        const emojiEl = document.getElementById('newCatEmoji');
        const colorEl = document.getElementById('newCatColor');
        const labelEl = document.getElementById('newCatLabel');
        const allCategories = F.getAllCategories(f);
        const editing = editId ? allCategories.find((c) => c.id === editId) : null;
        document.getElementById('faturaNewCatForm').reset();
        document.getElementById('faturaNewCatEditId').value = editing ? editing.id : '';
        document.getElementById('faturaNewCatTitle').textContent = editing ? 'Editar categoria de gastos' : 'Nova categoria de gastos';
        document.getElementById('btnSaveFaturaCat').textContent = editing ? 'Salvar alterações' : 'Criar categoria';
        emojiEl.value = editing ? (editing.emoji || '🏷️') : '🏷️';
        colorEl.value = editing ? (editing.color || '#B5542E') : '#B5542E';
        labelEl.value = editing ? (editing.label || editing.name || '') : '';
        const existing = document.getElementById('faturaNewCatExisting');
        existing.innerHTML = allCategories.length
          ? allCategories.map((c) => `<button type="button" class="btn-sm${editing && editing.id === c.id ? ' active' : ''}" data-edit-fatura-cat="${C.escapeHtml(c.id)}">${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label || c.name || 'Categoria')}</button>`).join('')
          : '<span class="page-sub" style="margin:0;">Nenhuma categoria cadastrada.</span>';
        document.getElementById('faturaNewCatModal').classList.remove('hidden');
        labelEl.focus();
      }

      document.getElementById('btnFaturaNewCat').addEventListener('click', () => openCategoryModal('expense', 'relatorios'));
      document.getElementById('btnEditGastosCategories').addEventListener('click', () => openCategoryManager('expense'));
      document.getElementById('faturaNewCatExisting').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-edit-fatura-cat]');
        if (btn) openFaturaNewCatModal(btn.dataset.editFaturaCat);
      });
      document.getElementById('faturaNewCatForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = F.ensureFaturasState(state);
        const label = document.getElementById('newCatLabel').value.trim().slice(0, 36);
        if (!label) return;
        const emoji = document.getElementById('newCatEmoji').value.trim() || '🏷️';
        const color = document.getElementById('newCatColor').value || '#B5542E';
        const editId = document.getElementById('faturaNewCatEditId').value;
        if (editId) {
          updateCategory('expense', editId, label, color, emoji);
        } else {
          addCustomCategory(label, 'expense', color, emoji);
        }
        saveState();
        document.getElementById('faturaNewCatModal').classList.add('hidden');
        render();
      });

      document.getElementById('btnCloseFaturaRule').addEventListener('click', () => document.getElementById('faturaRuleModal').classList.add('hidden'));
      document.getElementById('btnFaturaNewRule').addEventListener('click', () => {
        document.getElementById('newRuleCat').innerHTML = C.getCategories(state, 'expense').map((c) =>
          `<option value="${C.escapeHtml(c.id)}">${C.escapeHtml(c.emoji || '🏷️')} ${C.escapeHtml(c.label)}</option>`
        ).join('');
        rebuildChipSelect(document.getElementById('newRuleCat'));
        document.getElementById('faturaRuleModal').classList.remove('hidden');
      });
      document.getElementById('faturaRuleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = F.ensureFaturasState(state);
        const match = document.getElementById('newRuleMatch').value.trim().toLowerCase().slice(0, 60);
        const cat = document.getElementById('newRuleCat').value;
        if (!match) return;
        f.userCatRules.push({ match, cat });
        saveState();
        document.getElementById('faturaRuleForm').reset();
        document.getElementById('faturaRuleModal').classList.add('hidden');
        renderGastosCategorization(f);
      });

      document.getElementById('btnCloseFaturaNote').addEventListener('click', () => document.getElementById('faturaNoteModal').classList.add('hidden'));
      document.getElementById('faturaNoteForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = F.ensureFaturasState(state);
        F.setItemNote(
          f,
          document.getElementById('faturaNoteDesc').value,
          Number(document.getElementById('faturaNoteMIdx').value),
          Number(document.getElementById('faturaNoteVal').value),
          document.getElementById('faturaNoteText').value.trim(),
          document.getElementById('faturaNoteSeries').checked
        );
        saveState();
        document.getElementById('faturaNoteModal').classList.add('hidden');
        renderFaturasMonths(f);
      });

      ['gastosOriginSelect', 'gastosMonthSelect', 'gastosCatSelect', 'gastosSearchInput', 'chkGastosOnlyUncat'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const ev = id === 'gastosSearchInput' ? 'input' : 'change';
        el.addEventListener(ev, () => {
          ui.gastosOrigin = document.getElementById('gastosOriginSelect').value;
          ui.gastosMonth = document.getElementById('gastosMonthSelect').value;
          ui.gastosCat = document.getElementById('gastosCatSelect').value;
          ui.gastosSearch = document.getElementById('gastosSearchInput').value;
          const uncatChk = document.getElementById('chkGastosOnlyUncat');
          ui.gastosOnlyUncat = Boolean(uncatChk && uncatChk.checked);
          renderGastosCategorization(F.ensureFaturasState(state));
        });
      });
      document.getElementById('btnGastosClearFilters').addEventListener('click', () => {
        ui.gastosOrigin = 'all';
        ui.gastosMonth = 'all';
        ui.gastosCat = 'all';
        ui.gastosSearch = '';
        ui.gastosOnlyUncat = false;
        document.getElementById('gastosSearchInput').value = '';
        const originSel = document.getElementById('gastosOriginSelect');
        if (originSel) {
          originSel.value = 'all';
          syncChipSelect(originSel);
        }
        renderGastosCategorization(F.ensureFaturasState(state));
      });

    }

    // Preferências de alerta de contas (In-App + E-mail Apps Script na aba Configurações)
    const setBillEmailStatus = (msg, err) => {
      const statusEl = document.getElementById('billEmailAlertStatus');
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = `status-msg ${err ? 'err' : 'ok'}`;
      statusEl.classList.remove('hidden');
    };
    const saveBillAlertPrefs = () => {
      const inAppEl = document.getElementById('chkBillInAppAlert');
      const emailEl = document.getElementById('chkBillEmailAlert');
      const matheusChk = document.getElementById('chkBillEmailMatheus');
      const matheusInp = document.getElementById('billAlertEmailMatheus');
      const scarletChk = document.getElementById('chkBillEmailScarlet');
      const scarletInp = document.getElementById('billAlertEmailScarlet');
      const scarletScopeEl = document.getElementById('billAlertScarletScope');
      const inpEl = document.getElementById('billAlertEmailInput');
      state.billAlerts = C.sanitizeBillAlerts({
        inAppEnabled: inAppEl ? inAppEl.checked : true,
        emailEnabled: emailEl ? emailEl.checked : false,
        matheusEnabled: matheusChk ? matheusChk.checked : true,
        matheusEmail: matheusInp ? matheusInp.value : '',
        scarletEnabled: scarletChk ? scarletChk.checked : true,
        scarletEmail: scarletInp ? scarletInp.value : '',
        scarletScope: scarletScopeEl ? scarletScopeEl.value : 'all',
        emails: inpEl ? inpEl.value : '',
        daysBefore: 1
      });
      saveState();
      renderBillAlerts();
    };
    [
      'chkBillInAppAlert',
      'chkBillEmailAlert',
      'chkBillEmailMatheus',
      'chkBillEmailScarlet',
      'billAlertScarletScope',
      'billAlertEmailMatheus',
      'billAlertEmailScarlet',
      'billAlertEmailInput'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', saveBillAlertPrefs);
    });
    ['billAlertEmailMatheus', 'billAlertEmailScarlet', 'billAlertEmailInput'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', saveBillAlertPrefs);
      el.addEventListener('input', () => {
        const val = String(el.value || '').trim();
        if (!val || /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(val) || id === 'billAlertEmailInput') {
          saveBillAlertPrefs();
        }
      });
    });
    const btnGoAlertsCfg = document.getElementById('btnGoBillAlertsConfig');
    if (btnGoAlertsCfg) {
      btnGoAlertsCfg.addEventListener('click', openBillAlertsConfig);
    }
    const btnSaveAlerts = document.getElementById('btnSaveBillAlerts');
    if (btnSaveAlerts) {
      btnSaveAlerts.addEventListener('click', async () => {
        const scarletRaw = (document.getElementById('billAlertEmailScarlet')?.value || '').trim();
        const matheusRaw = (document.getElementById('billAlertEmailMatheus')?.value || '').trim();
        saveBillAlertPrefs();
        if (scarletRaw && !state.billAlerts.scarletEmail) {
          setBillEmailStatus('O e-mail da Scarlet parece inválido. Confira e tente novamente.', true);
          return;
        }
        if (matheusRaw && !state.billAlerts.matheusEmail) {
          setBillEmailStatus('O e-mail do Matheus parece inválido. Confira e tente novamente.', true);
          return;
        }
        const cfg = loadCloudConfig();
        if (!cloudConfigValid(cfg)) {
          setBillEmailStatus('Preferências salvas neste aparelho. Configure a planilha abaixo para ativar os envios diários.', false);
          return;
        }
        btnSaveAlerts.disabled = true;
        btnSaveAlerts.textContent = 'Salvando…';
        try {
          await pushCloudBackup(cfg, '', true);
          setBillEmailStatus('Alertas salvos e sincronizados com a planilha.', false);
        } catch (err) {
          setBillEmailStatus((err && err.message) || 'Salvo no aparelho, mas não foi possível sincronizar agora.', true);
        } finally {
          btnSaveAlerts.disabled = false;
          btnSaveAlerts.textContent = 'Salvar e sincronizar alertas';
        }
      });
    }
    const btnTestEmail = document.getElementById('btnTestBillEmail');
    if (btnTestEmail) {
      btnTestEmail.addEventListener('click', async () => {
        const scarletRaw = (document.getElementById('billAlertEmailScarlet')?.value || '').trim();
        const matheusRaw = (document.getElementById('billAlertEmailMatheus')?.value || '').trim();
        saveBillAlertPrefs();
        if (scarletRaw && !state.billAlerts.scarletEmail) {
          setBillEmailStatus('O e-mail da Scarlet parece inválido. Confira antes de enviar o teste.', true);
          return;
        }
        if (matheusRaw && !state.billAlerts.matheusEmail) {
          setBillEmailStatus('O e-mail do Matheus parece inválido. Confira antes de enviar o teste.', true);
          return;
        }
        const cfg = loadCloudConfig();
        if (!cloudConfigValid(cfg)) {
          setBillEmailStatus('Configure primeiro a URL e o Token na seção "Sincronizar com a planilha" abaixo.', true);
          return;
        }
        const recipients = C.getBillAlertRecipients ? C.getBillAlertRecipients(state.billAlerts) : { emails: (state.billAlerts && state.billAlerts.emails) || [] };
        btnTestEmail.disabled = true;
        btnTestEmail.textContent = 'Enviando e-mail…';
        try {
          await pushCloudBackup(cfg, '', true);
          const res = await fetch(cfg.url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'sendBillAlertTest',
              token: cfg.token,
              billAlerts: state.billAlerts,
              emails: recipients.emails
            })
          });
          const data = await res.json();
          if (!res.ok || !data || !data.ok) {
            throw new Error((data && data.error) || 'Atualize o apps_script.gs na planilha para ativar o envio de e-mail.');
          }
          const toTxt = Array.isArray(data.sentTo) && data.sentTo.length ? data.sentTo.join(', ') : 'seu e-mail Google';
          setBillEmailStatus(`E-mail de teste enviado para ${toTxt}.`, false);
        } catch (err) {
          setBillEmailStatus((err && err.message) || 'Não foi possível enviar o e-mail de teste.', true);
        } finally {
          btnTestEmail.disabled = false;
          btnTestEmail.textContent = 'Enviar e-mail de teste agora';
        }
      });
    }

    // Configurações do app
    document.getElementById('btnOpenSettings').addEventListener('click', openSettings);
    document.querySelectorAll('[data-settings-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.settingsJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const syncPeriodAfterClosingChange = () => {
      const active = getActivePeriod(new Date());
      ui.year = active.year;
      ui.month = active.month;
      ui.userPickedPeriod = false;
      renderPeriodBar();
      renderMonthClosingSettings();
    };
    const devClosingSel = document.getElementById('settingDeviceClosingUser');
    if (devClosingSel) {
      devClosingSel.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!['auto', 'matheus', 'scarlet', 'calendar'].includes(val)) return;
        ui.deviceClosingUser = val;
        saveUiPrefs();
        syncPeriodAfterClosingChange();
      });
    }
    const updatePersonClosingRule = (personKey, patch) => {
      const current = C.sanitizeMonthClosing(state && state.monthClosing);
      const prevRule = current[personKey];
      const nextMode = patch.mode !== undefined ? patch.mode : prevRule.mode;
      let nextDay = patch.day !== undefined ? patch.day : prevRule.day;
      if (patch.mode !== undefined && patch.day === undefined && patch.mode !== prevRule.mode) {
        nextDay = patch.mode === 'next_business_day' ? 4 : (patch.mode === 'same_fixed_day' ? 25 : 5);
      }
      current[personKey] = C.sanitizeSingleMonthClosingRule({ mode: nextMode, day: nextDay });
      state.monthClosing = current;
      saveState();
      syncPeriodAfterClosingChange();
    };
    [['matheus', 'Matheus'], ['scarlet', 'Scarlet']].forEach(([key, cap]) => {
      const modeSel = document.getElementById(`settingClosing${cap}Mode`);
      if (modeSel) {
        modeSel.addEventListener('change', (e) => {
          updatePersonClosingRule(key, { mode: e.target.value });
        });
      }
      const dayInput = document.getElementById(`settingClosing${cap}Day`);
      if (dayInput) {
        const onDayChange = () => {
          const val = parseInt(dayInput.value, 10);
          if (!Number.isInteger(val) || val < 1) return;
          updatePersonClosingRule(key, { day: val });
        };
        dayInput.addEventListener('change', onDayChange);
        dayInput.addEventListener('input', onDayChange);
      }
      const quickHost = document.getElementById(`closingQuickDays${cap}`);
      if (quickHost) {
        quickHost.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-closing-quick]');
          if (!btn) return;
          const parts = String(btn.dataset.closingQuick || '').split(':');
          const day = parseInt(parts[1], 10);
          if (!Number.isInteger(day) || day < 1) return;
          if (dayInput) dayInput.value = String(day);
          updatePersonClosingRule(key, { day });
        });
      }
    });
    document.getElementById('settingTheme').addEventListener('change', (e) => {
      const value = e.target.value;
      if (!['light', 'dark', 'auto'].includes(value)) return;
      ui.theme = value;
      saveUiPrefs();
      applyAppearance();
      renderSettingsUI();
    });
    document.getElementById('accentSwatches').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-accent]');
      if (!btn) return;
      const color = normalizeHexColor(btn.dataset.accent);
      if (!color) return;
      ui.accent = color;
      saveUiPrefs();
      applyAppearance();
      renderSettingsUI();
    });
    document.getElementById('btnResetAccent').addEventListener('click', () => {
      ui.accent = DEFAULT_ACCENT;
      saveUiPrefs();
      applyAppearance();
      renderSettingsUI();
    });
    document.getElementById('settingFontBody').addEventListener('change', (e) => {
      if (!hasOwn(BODY_FONTS, e.target.value)) return;
      ui.fontBody = e.target.value;
      saveUiPrefs();
      applyAppearance();
    });
    document.getElementById('settingFontHeading').addEventListener('change', (e) => {
      if (!hasOwn(HEADING_FONTS, e.target.value)) return;
      ui.fontHeading = e.target.value;
      saveUiPrefs();
      applyAppearance();
    });
    document.getElementById('wallpaperPresets').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wallpaper-preset]');
      if (!btn) return;
      const key = btn.dataset.wallpaperPreset;
      if (!hasOwn(WALLPAPER_PRESETS, key)) return;
      if (saveWallpaperPreference(key)) setSettingsStatus('Papel de parede atualizado.', false, 2000);
    });
    document.getElementById('wallpaperInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (file) processWallpaperFile(file);
    });
    document.getElementById('btnRemoveWallpaper').addEventListener('click', () => {
      if (saveWallpaperPreference('')) setSettingsStatus('Papel de parede removido.', false, 2000);
    });
    document.getElementById('settingStartTab').addEventListener('change', (e) => {
      const value = e.target.value;
      if (!ui.tabOrder.includes(value)) return;
      ui.startTab = value;
      saveUiPrefs();
    });
    document.getElementById('tabOrderList').addEventListener('click', (e) => {
      const up = e.target.closest('[data-tab-up]');
      const down = e.target.closest('[data-tab-down]');
      if (!up && !down) return;
      const id = up ? up.dataset.tabUp : down.dataset.tabDown;
      const delta = up ? -1 : 1;
      const idx = ui.tabOrder.indexOf(id);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= ui.tabOrder.length) return;
      [ui.tabOrder[idx], ui.tabOrder[nextIdx]] = [ui.tabOrder[nextIdx], ui.tabOrder[idx]];
      saveUiPrefs();
      applyTabNavigation();
      render();
      renderSettingsUI();
    });
    document.getElementById('btnResetTabOrder').addEventListener('click', () => {
      ui.tabOrder = DEFAULT_TAB_ORDER.slice();
      saveUiPrefs();
      applyTabNavigation();
      render();
      renderSettingsUI();
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting) {
        ui.waitingWorker = reg.waiting;
        document.getElementById('updateBanner').classList.remove('hidden');
      }
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            ui.waitingWorker = sw;
            document.getElementById('updateBanner').classList.remove('hidden');
          }
        });
      });
    }).catch(() => {});

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'OPEN_TAB' && event.data.tab === 'contas') {
        switchTab('contas');
      }
    });
  }

  let lastActiveDateISO = C.localDateISO(new Date());

  function syncTodayDateIfNeeded() {
    const today = new Date();
    const todayISO = C.localDateISO(today);
    if (todayISO !== lastActiveDateISO) {
      lastActiveDateISO = todayISO;
      const active = getActivePeriod(today);
      ui.year = active.year;
      ui.month = active.month;
      ui.userPickedPeriod = false;
      render();
    }
  }

  // Garante que toda abertura do app inicie no período ativo conforme a regra de encerramento.
  {
    const openToday = new Date();
    const active = getActivePeriod(openToday);
    ui.year = active.year;
    ui.month = active.month;
    ui.userPickedPeriod = false;
    lastActiveDateISO = C.localDateISO(openToday);
    if (window.location.hash === '#contas') ui.tab = 'contas';
  }

  // Ativa Google Fonts sem bloquear o primeiro paint (compatível com CSP)
  const gfLink = document.getElementById('googleFontsLink');
  if (gfLink) gfLink.media = 'all';

  populateSimProducts();
  bindEvents();
  applyAppearance();
  applyTabNavigation();
  initModalBackGuard();
  applyPrivacyFlags();
  render();
  scrollActiveNavIntoView(true);
  registerSW();
  updatePrivacyButtons();
  // Adia tarefas não críticas do primeiro frame para abertura instantânea
  setTimeout(() => {
    enhanceAllSelects();
    if (ui.tab === 'backup') renderSettingsUI();
  }, 40);
  setTimeout(() => {
    autoSyncOnOpen();
  }, 0);
  if (THEME_MEDIA) {
    const onThemeChange = () => {
      if (ui.theme !== 'auto') return;
      applyAppearance();
      if (ui.tab === 'backup') renderSettingsUI();
    };
    if (THEME_MEDIA.addEventListener) THEME_MEDIA.addEventListener('change', onThemeChange);
    else if (THEME_MEDIA.addListener) THEME_MEDIA.addListener(onThemeChange);
  }
  window.addEventListener('online', () => {
    if (cloudConfigValid(loadCloudConfig())) {
      if (cloudSyncTimer || loadCloudConfig().pendingLocalPush) scheduleCloudSync(80);
      else syncMainCloud({ auto: true, reason: 'resume' });
    }
  });
  window.addEventListener('pagehide', flushPendingCloudBackup);
  window.addEventListener('pageshow', syncTodayDateIfNeeded);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      flushPendingCloudBackup();
      return;
    }
    syncTodayDateIfNeeded();
    if (cloudConfigValid(loadCloudConfig())) {
      if (cloudSyncTimer || loadCloudConfig().pendingLocalPush) scheduleCloudSync(80);
      else syncMainCloud({ auto: true, reason: 'resume' });
    }
  });
})();
