'use strict';

(function (root) {
  const MONTHS = [
    { idx: 0, short: 'Jan', name: 'Janeiro', tint: '#FFF6EE' },
    { idx: 1, short: 'Fev', name: 'Fevereiro', tint: '#FDF2EC' },
    { idx: 2, short: 'Mar', name: 'Março', tint: '#FFF4E8' },
    { idx: 3, short: 'Abr', name: 'Abril', tint: '#F5F7EE' },
    { idx: 4, short: 'Mai', name: 'Maio', tint: '#FBF4E8' },
    { idx: 5, short: 'Jun', name: 'Junho', tint: '#FAEFE9' },
    { idx: 6, short: 'Jul', name: 'Julho', tint: '#FDF3F0' },
    { idx: 7, short: 'Ago', name: 'Agosto', tint: '#F9F3EA' },
    { idx: 8, short: 'Set', name: 'Setembro', tint: '#FDF5E9' },
    { idx: 9, short: 'Out', name: 'Outubro', tint: '#FBEFEB' },
    { idx: 10, short: 'Nov', name: 'Novembro', tint: '#F4F5EC' },
    { idx: 11, short: 'Dez', name: 'Dezembro', tint: '#FBF0EA' }
  ];

  const EXPENSE_CATEGORIES = [
    { id: 'casa', label: 'Casa', color: '#B5542E', emoji: '🏠' },
    { id: 'carro', label: 'Carro', color: '#1565C0', emoji: '🚗' },
    { id: 'pets', label: 'Pets', color: '#D84315', emoji: '🐾' },
    { id: 'alimentacao', label: 'Alimentação', color: '#2E7D32', emoji: '🍽️' },
    { id: 'lazer', label: 'Lazer', color: '#EF6C00', emoji: '🛍️' },
    { id: 'saude', label: 'Saúde', color: '#C62828', emoji: '🩺' },
    { id: 'investimentos', label: 'Investimentos', color: '#00695C', emoji: '📈' }
  ];

  const INCOME_CATEGORIES = [
    { id: 'salario_matheus', label: 'Salário de Matheus', color: '#1B7F3B', emoji: '💼' },
    { id: 'fisio_scarlet', label: 'Atendimentos Fisio da Scarlet', color: '#00897B', emoji: '🩺' },
    { id: 'outras_rendas', label: 'Outras Rendas', color: '#689F38', emoji: '💰' }
  ];

  const INVESTMENT_TYPES = [
    { id: 'cdb', label: 'CDB', emoji: '🏦' },
    { id: 'tesouro', label: 'Tesouro Direto', emoji: '🏛️' },
    { id: 'acoes', label: 'Ações', emoji: '📈' },
    { id: 'fii', label: 'FIIs', emoji: '🏢' },
    { id: 'fundo', label: 'Fundos', emoji: '🧺' },
    { id: 'lci_lca', label: 'LCI e LCA', emoji: '🌱' },
    { id: 'poupanca', label: 'Poupança', emoji: '🐷' },
    { id: 'previdencia', label: 'Previdência', emoji: '🛡️' },
    { id: 'cripto', label: 'Cripto', emoji: '₿' },
    { id: 'outro', label: 'Outro', emoji: '📌' }
  ];

  const INVESTMENT_SIM_PRODUCT_IDS = [
    'tesouro-reserva', 'tesouro-selic', 'tesouro-prefixado', 'tesouro-ipca',
    'tesouro-educa', 'tesouro-renda', 'cdb', 'lci', 'lca', 'acoes', 'fii',
    'fundo', 'cripto', 'poupanca', 'outro'
  ];

  const OWNERS = [
    { id: 'casal', label: 'Casal' },
    { id: 'matheus', label: 'Matheus' },
    { id: 'scarlet', label: 'Scarlet' }
  ];

  const PAYMENT_METHODS_TX = [
    { id: 'debito', label: 'Débito' },
    { id: 'pix', label: 'PIX' },
    { id: 'dinheiro', label: 'Dinheiro' },
    { id: 'credito', label: 'Cartão Crédito' },
    { id: 'boleto', label: 'Boleto' },
    { id: 'transferencia', label: 'Transferência' },
    { id: 'outro', label: 'Outro' }
  ];

  const BILL_PRESETS = [
    { id: 'salario', name: 'Salário', type: 'income', category: 'salario', variableAmount: false, dueRule: 'business_day', dueDay: 4 },
    { id: 'aluguel', name: 'Aluguel', type: 'expense', category: 'casa', variableAmount: false, dueRule: 'fixed', dueDay: 10 },
    { id: 'energia', name: 'Energia', type: 'expense', category: 'casa', variableAmount: true, dueRule: 'fixed', dueDay: 10 },
    { id: 'agua', name: 'Água', type: 'expense', category: 'casa', variableAmount: true, dueRule: 'fixed', dueDay: 10 },
    { id: 'internet', name: 'Internet', type: 'expense', category: 'casa', variableAmount: false, dueRule: 'fixed', dueDay: 10 },
    { id: 'celular', name: 'Celular', type: 'expense', category: 'casa', variableAmount: false, dueRule: 'fixed', dueDay: 10 },
    { id: 'mei', name: 'MEI', type: 'expense', category: 'casa', variableAmount: false, dueRule: 'fixed', dueDay: 20 },
    { id: 'gas', name: 'Gás', type: 'expense', category: 'casa', variableAmount: true, dueRule: 'fixed', dueDay: 10 },
    { id: 'academia', name: 'Academia', type: 'expense', category: 'saude', variableAmount: false, dueRule: 'fixed', dueDay: 10 },
    { id: 'streaming', name: 'Streaming', type: 'expense', category: 'lazer', variableAmount: false, dueRule: 'fixed', dueDay: 10 }
  ];

  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_AMOUNT_CENTS = 100000000000; // R$ 1 bilhão
  const MS_PER_DAY = 86400000;

  let hideValues = false;

  function setHideValues(hidden) {
    hideValues = Boolean(hidden);
  }

  function isHidingValues() {
    return hideValues;
  }

  function createEmptyState() {
    return {
      version: 1,
      transactions: [],
      budgets: {},
      goals: [],
      investments: [],
      investmentSimulations: [],
      bills: [],
      billPayments: {},
      monthClosing: {
        matheus: { mode: 'calendar_end', day: 1 },
        scarlet: { mode: 'calendar_end', day: 1 }
      },
      billAlerts: {
        inAppEnabled: true,
        emailEnabled: false,
        matheusEnabled: true,
        matheusEmail: '',
        scarletEnabled: true,
        scarletEmail: '',
        scarletScope: 'all',
        emails: [],
        daysBefore: 1
      },
      purchases: [],
      benefits: null,
      deletedPurchaseIds: {},
      faturas: null,
      scarletFisio: null,
      customCategories: [],
      categoryEdits: {},
      descriptionHistory: { expense: [], income: [], fatura: [] },
      updatedAt: 0
    };
  }

  function sanitizeDescriptionHistory(raw) {
    const out = { expense: [], income: [], fatura: [] };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const type of ['expense', 'income', 'fatura']) {
      const list = Array.isArray(raw[type]) ? raw[type] : [];
      const seen = new Set();
      for (const entry of list) {
        const text = typeof entry === 'string'
          ? entry
          : (entry && typeof entry === 'object' ? (entry.text || entry.label || entry.description || '') : '');
        const clean = String(text).replace(/\s+/g, ' ').trim().slice(0, 120);
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out[type].push(clean);
        if (out[type].length >= 80) break;
      }
    }
    return out;
  }

  function sanitizeCategoryEdits(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    const validIds = new Set(EXPENSE_CATEGORIES.concat(INCOME_CATEGORIES).map((c) => c.id));
    for (const id of Object.keys(raw)) {
      if (!validIds.has(id)) continue;
      const entry = raw[id];
      if (!entry || typeof entry !== 'object') continue;
      const label = String(entry.label || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const color = /^#[0-9a-fA-F]{3,8}$/.test(String(entry.color || '')) ? String(entry.color) : '';
      const emoji = String(entry.emoji || '').trim().slice(0, 8);
      if (!label && !color && !emoji) continue;
      out[id] = {};
      if (label) out[id].label = label;
      if (color) out[id].color = color;
      if (emoji) out[id].emoji = emoji;
    }
    return out;
  }

  function sanitizeCustomCategories(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = new Set();
    for (const c of raw.slice(0, 120)) {
      if (!c || typeof c !== 'object') continue;
      if (c.type !== 'income' && c.type !== 'expense') continue;
      const label = String(c.label || c.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!label) continue;
      let id = String(c.id || '');
      if (!/^uc_[a-zA-Z0-9_-]{2,40}$/.test(id)) id = 'uc_' + Math.random().toString(36).slice(2, 10);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({
        id,
        label,
        type: c.type,
        color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : '#B5542E',
        emoji: String(c.emoji || '').trim().slice(0, 8) || '🏷️'
      });
    }
    return out;
  }

  function getCategories(state, type) {
    const base = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const edits = state && state.categoryEdits && typeof state.categoryEdits === 'object' && !Array.isArray(state.categoryEdits)
      ? state.categoryEdits
      : {};
    const baseWithEdits = base.map((c) => {
      const e = edits[c.id];
      if (!e) return { ...c };
      return {
        ...c,
        label: e.label || c.label,
        color: e.color || c.color,
        emoji: e.emoji || c.emoji || '🏷️',
        edited: true
      };
    });
    const custom = (state && Array.isArray(state.customCategories) ? state.customCategories : [])
      .filter((c) => c && c.type === type)
      .map((c) => ({
        id: c.id,
        label: c.label,
        color: c.color,
        emoji: c.emoji || '🏷️',
        custom: true
      }));
    return baseWithEdits.concat(custom);
  }

  function stripProto(obj) {
    if (Array.isArray(obj)) return obj.map(stripProto);
    if (!obj || typeof obj !== 'object') return obj;
    const clean = {};
    for (const key of Object.keys(obj)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      clean[key] = stripProto(obj[key]);
    }
    return clean;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseBRL(raw) {
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw <= 0) return null;
      const cents = Math.round(raw * 100);
      return cents > 0 && cents <= MAX_AMOUNT_CENTS ? cents : null;
    }
    if (typeof raw !== 'string') return null;
    const cleaned = raw.trim().replace(/R\$\s*/gi, '').replace(/\s+/g, '');
    if (!cleaned || !/^[0-9.,]+$/.test(cleaned)) return null;

    let normalized;
    if (cleaned.includes(',')) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
      normalized = cleaned.replace(/\./g, '');
    } else {
      normalized = cleaned;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
    const num = Number(normalized);
    if (!Number.isFinite(num) || num <= 0) return null;
    const cents = Math.round(num * 100);
    return cents > 0 && cents <= MAX_AMOUNT_CENTS ? cents : null;
  }

  function formatBRL(cents) {
    if (hideValues) return 'R$ ••••';
    const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
    const sign = safe < 0 ? '-' : '';
    const abs = Math.abs(safe) / 100;
    return sign + 'R$ ' + abs.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function isValidDateISO(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function toDayUTC(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function localDateISO(refDate) {
    const dt = refDate || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function diffDaysISO(fromISO, toISO) {
    return Math.round((toDayUTC(toISO) - toDayUTC(fromISO)) / MS_PER_DAY);
  }

  function addDaysISO(baseISO, days) {
    const dt = new Date(toDayUTC(baseISO) + days * MS_PER_DAY);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateBR(dateISO) {
    if (!isValidDateISO(dateISO)) return '';
    return dateISO.split('-').reverse().join('/');
  }

  function getCategoryInfo(type, categoryId, state) {
    const list = getCategories(state, type);
    return list.find((c) => c.id === categoryId) || list[0];
  }

  const VARIABLE_INCOME_TYPES = ['acoes', 'fii', 'fundo', 'cripto'];

  function isVariableIncomeType(typeId) {
    return VARIABLE_INCOME_TYPES.includes(String(typeId || ''));
  }

  function normalizeTicker(raw) {
    const cleaned = String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/^BVMF:/, '')
      .replace(/\.SA$/, '')
      .replace(/[^A-Z0-9.:_-]/g, '');
    if (cleaned.length < 2 || cleaned.length > 20) return '';
    return cleaned;
  }

  function inferTickerFromInvestment(inv) {
    if (!inv || typeof inv !== 'object') return '';
    const explicit = normalizeTicker(inv.ticker);
    if (explicit) return explicit;
    const name = String(inv.name || '').toUpperCase();
    const b3Match = name.match(/\b([A-Z]{4}(?:3|4|5|6|11|32|33|34|35|39))\b/);
    if (b3Match) return b3Match[1];
    if (inv.type === 'cripto') {
      const cryptoMatch = name.match(/\b(BTC|ETH|SOL|USDT|USDC|BNB|XRP|ADA|DOGE|MATIC|LTC)\b/);
      if (cryptoMatch) return cryptoMatch[1];
      if (/BITCOIN/i.test(name)) return 'BTC';
      if (/ETHEREUM/i.test(name)) return 'ETH';
      if (/SOLANA/i.test(name)) return 'SOL';
    }
    return '';
  }

  function calcReturnPct(investedCents, currentCents) {
    const inv = Number(investedCents);
    const cur = Number(currentCents);
    if (!Number.isFinite(inv) || inv <= 0 || !Number.isFinite(cur)) return null;
    return ((cur - inv) / inv) * 100;
  }

  function applyQuoteToInvestment(inv, quote, todayISO) {
    if (!inv || typeof inv !== 'object' || !quote || typeof quote !== 'object') {
      return { updated: false, recalculatedValue: false, investment: inv };
    }
    const priceCents = Number.isInteger(quote.priceCents) && quote.priceCents > 0
      ? quote.priceCents
      : (Number.isFinite(Number(quote.price)) && Number(quote.price) > 0
        ? Math.round(Number(quote.price) * 100)
        : 0);
    if (priceCents <= 0 || priceCents > MAX_AMOUNT_CENTS) {
      return { updated: false, recalculatedValue: false, investment: inv };
    }
    const next = { ...inv };
    const inferred = inferTickerFromInvestment(inv);
    if (!next.ticker && inferred) next.ticker = inferred;
    next.quotePriceCents = priceCents;
    if (quote.changePct !== null && quote.changePct !== undefined && Number.isFinite(Number(quote.changePct))) {
      next.quoteChangePct = Math.round(Number(quote.changePct) * 100) / 100;
    }
    next.quoteUpdatedAt = String(quote.updatedAt || new Date().toISOString()).slice(0, 40);
    next.quoteSource = String(quote.source || 'Google Finance').slice(0, 40);

    const qty = Number(inv.quantity);
    let recalculatedValue = false;
    if (Number.isFinite(qty) && qty > 0) {
      const newAmountCents = Math.max(1, Math.min(MAX_AMOUNT_CENTS, Math.round(qty * priceCents)));
      const iso = isValidDateISO(todayISO) ? todayISO : localDateISO(new Date());
      const list = Array.isArray(inv.history) ? inv.history.slice() : [];
      if (!list.length && Number.isFinite(inv.createdAt) && inv.amountCents > 0) {
        const origISO = localDateISO(new Date(inv.createdAt));
        if (origISO < iso) {
          list.push({ date: origISO, investedCents: inv.investedCents || inv.amountCents, amountCents: inv.amountCents });
        }
      }
      const pt = { date: iso, investedCents: inv.investedCents || newAmountCents, amountCents: newAmountCents };
      const existingIdx = list.findIndex((p) => p && p.date === iso);
      if (existingIdx !== -1) list[existingIdx] = pt;
      else list.push(pt);
      list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      next.amountCents = newAmountCents;
      next.history = list.slice(-120);
      recalculatedValue = true;
    }
    return { updated: true, recalculatedValue, investment: next };
  }

  function getInvestmentType(typeId) {
    return INVESTMENT_TYPES.find((t) => t.id === typeId) || INVESTMENT_TYPES[INVESTMENT_TYPES.length - 1];
  }

  function getMonthKey(year, month) {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
  }

  function filterTransactions(transactions, year, month, ownerFilter) {
    const prefix = getMonthKey(year, month);
    const owner = ownerFilter || 'todos';
    return (transactions || [])
      .filter((t) => {
        if (!t || typeof t.date !== 'string' || !t.date.startsWith(prefix)) return false;
        if (owner === 'todos') return true;
        return (t.owner || 'casal') === owner;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  const MONTH_CLOSING_MODES = ['calendar_end', 'next_business_day', 'next_fixed_day', 'same_fixed_day'];

  function shiftYearMonth(year, month, delta) {
    const idx = year * 12 + month + delta;
    return {
      year: Math.floor(idx / 12),
      month: ((idx % 12) + 12) % 12
    };
  }

  function sanitizeSingleMonthClosingRule(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { mode: 'calendar_end', day: 1 };
    }
    const mode = MONTH_CLOSING_MODES.includes(raw.mode) ? raw.mode : 'calendar_end';
    if (mode === 'calendar_end') return { mode: 'calendar_end', day: 1 };
    const defaultDay = mode === 'next_business_day' ? 4 : (mode === 'same_fixed_day' ? 25 : 5);
    const maxDay = mode === 'next_business_day' ? 23 : 28;
    const num = Math.trunc(Number(raw.day));
    const day = Number.isInteger(num) && num >= 1 ? Math.min(maxDay, num) : defaultDay;
    return { mode, day };
  }

  function sanitizeMonthClosing(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      matheus: sanitizeSingleMonthClosingRule(obj.matheus),
      scarlet: sanitizeSingleMonthClosingRule(obj.scarlet)
    };
  }

  function resolveClosingRule(state, ownerFilter, deviceClosingUser) {
    const cfg = sanitizeMonthClosing(state && state.monthClosing);
    if (ownerFilter === 'matheus') {
      return { ...cfg.matheus, profile: 'matheus', profileLabel: 'Matheus' };
    }
    if (ownerFilter === 'scarlet') {
      return { ...cfg.scarlet, profile: 'scarlet', profileLabel: 'Scarlet' };
    }
    const dev = String(deviceClosingUser || 'auto');
    if (dev === 'matheus') {
      return { ...cfg.matheus, profile: 'matheus', profileLabel: 'Matheus' };
    }
    if (dev === 'scarlet') {
      return { ...cfg.scarlet, profile: 'scarlet', profileLabel: 'Scarlet' };
    }
    if (dev === 'calendar') {
      return { mode: 'calendar_end', day: 1, profile: 'calendar', profileLabel: 'Mês civil' };
    }
    if (cfg.matheus.mode !== 'calendar_end' && cfg.scarlet.mode === 'calendar_end') {
      return { ...cfg.matheus, profile: 'matheus', profileLabel: 'Matheus' };
    }
    if (cfg.scarlet.mode !== 'calendar_end' && cfg.matheus.mode === 'calendar_end') {
      return { ...cfg.scarlet, profile: 'scarlet', profileLabel: 'Scarlet' };
    }
    if (cfg.matheus.mode !== 'calendar_end') {
      return { ...cfg.matheus, profile: 'matheus', profileLabel: 'Matheus' };
    }
    return { mode: 'calendar_end', day: 1, profile: 'calendar', profileLabel: 'Mês civil' };
  }

  function formatClosingRuleLabel(rawRule) {
    const rule = sanitizeSingleMonthClosingRule(rawRule);
    if (rule.mode === 'next_business_day') return `${rule.day}º dia útil do mês seguinte`;
    if (rule.mode === 'next_fixed_day') return `Dia ${rule.day} do mês seguinte`;
    if (rule.mode === 'same_fixed_day') return `Dia ${rule.day} do próprio mês`;
    return 'Fim do mês civil';
  }

  function getPeriodBoundsForMonth(year, month, rawRule) {
    const rule = sanitizeSingleMonthClosingRule(rawRule);
    const next = shiftYearMonth(year, month, 1);
    const prev = shiftYearMonth(year, month, -1);

    if (rule.mode === 'next_business_day') {
      const startBiz = getNthBusinessDayOfMonth(year, month, rule.day);
      const nextBiz = getNthBusinessDayOfMonth(next.year, next.month, rule.day);
      return {
        year,
        month,
        monthKey: getMonthKey(year, month),
        rule,
        startISO: startBiz.dateISO,
        nextStartISO: nextBiz.dateISO,
        closeDateISO: nextBiz.dateISO,
        lastActiveISO: addDaysISO(nextBiz.dateISO, -1),
        totalDays: Math.max(1, diffDaysISO(startBiz.dateISO, nextBiz.dateISO))
      };
    }

    if (rule.mode === 'next_fixed_day') {
      const startDays = new Date(year, month + 1, 0).getDate();
      const startDay = Math.max(1, Math.min(startDays, rule.day));
      const nextDays = new Date(next.year, next.month + 1, 0).getDate();
      const nextDay = Math.max(1, Math.min(nextDays, rule.day));
      const startISO = `${getMonthKey(year, month)}-${String(startDay).padStart(2, '0')}`;
      const nextStartISO = `${getMonthKey(next.year, next.month)}-${String(nextDay).padStart(2, '0')}`;
      return {
        year,
        month,
        monthKey: getMonthKey(year, month),
        rule,
        startISO,
        nextStartISO,
        closeDateISO: nextStartISO,
        lastActiveISO: addDaysISO(nextStartISO, -1),
        totalDays: Math.max(1, diffDaysISO(startISO, nextStartISO))
      };
    }

    if (rule.mode === 'same_fixed_day') {
      const prevDays = new Date(prev.year, prev.month + 1, 0).getDate();
      const prevCloseDay = Math.max(1, Math.min(prevDays, rule.day));
      const prevCloseISO = `${getMonthKey(prev.year, prev.month)}-${String(prevCloseDay).padStart(2, '0')}`;
      const startISO = addDaysISO(prevCloseISO, 1);
      const curDays = new Date(year, month + 1, 0).getDate();
      const curCloseDay = Math.max(1, Math.min(curDays, rule.day));
      const lastActiveISO = `${getMonthKey(year, month)}-${String(curCloseDay).padStart(2, '0')}`;
      const nextStartISO = addDaysISO(lastActiveISO, 1);
      return {
        year,
        month,
        monthKey: getMonthKey(year, month),
        rule,
        startISO,
        nextStartISO,
        closeDateISO: lastActiveISO,
        lastActiveISO,
        totalDays: Math.max(1, diffDaysISO(startISO, nextStartISO))
      };
    }

    const startISO = `${getMonthKey(year, month)}-01`;
    const nextStartISO = `${getMonthKey(next.year, next.month)}-01`;
    const lastActiveISO = addDaysISO(nextStartISO, -1);
    return {
      year,
      month,
      monthKey: getMonthKey(year, month),
      rule,
      startISO,
      nextStartISO,
      closeDateISO: lastActiveISO,
      lastActiveISO,
      totalDays: Math.max(1, diffDaysISO(startISO, nextStartISO))
    };
  }

  function getActivePeriodForDate(refDate, rawRule) {
    const now = refDate || new Date();
    const todayISO = localDateISO(now);
    const y = now.getFullYear();
    const m = now.getMonth();
    const cur = getPeriodBoundsForMonth(y, m, rawRule);
    if (todayISO < cur.startISO) {
      const prev = shiftYearMonth(y, m, -1);
      return getPeriodBoundsForMonth(prev.year, prev.month, rawRule);
    }
    if (todayISO >= cur.nextStartISO) {
      const next = shiftYearMonth(y, m, 1);
      return getPeriodBoundsForMonth(next.year, next.month, rawRule);
    }
    return cur;
  }

  function calcRemainingDays(year, month, refDate, closingRule) {
    const now = refDate || new Date();
    const bounds = getPeriodBoundsForMonth(year, month, closingRule);
    const todayISO = localDateISO(now);
    if (todayISO >= bounds.nextStartISO) return 0;
    if (todayISO < bounds.startISO) return bounds.totalDays;
    return Math.max(1, diffDaysISO(todayISO, bounds.nextStartISO));
  }

  function calcGoalMonthNetCents(goals, year, month, ownerFilter) {
    const prefix = getMonthKey(year, month);
    const owner = ownerFilter || 'todos';
    let net = 0;
    for (const g of goals || []) {
      if (!g) continue;
      if (owner !== 'todos' && (g.owner || 'casal') !== owner) continue;
      for (const h of g.history || []) {
        if (!h || typeof h.date !== 'string' || !h.date.startsWith(prefix)) continue;
        if (h.countsInMonth === false) continue;
        const delta = h.type === 'withdraw' ? -(h.amountCents || 0) : (h.amountCents || 0);
        net += delta;
      }
    }
    return net;
  }

  function calcInvestedMonthDetails(state, year, month, ownerFilter) {
    const prefix = getMonthKey(year, month);
    const owner = ownerFilter || 'todos';
    const items = [];
    let txInvestCents = 0;
    let invContribCents = 0;
    let goalsNetCents = 0;

    // 1) Lançamentos no Extrato com categoria 'investimentos' (já estão em saiuCents)
    const monthTxs = filterTransactions(state && state.transactions, year, month, owner);
    for (const tx of monthTxs) {
      if (!tx || tx.type !== 'expense' || tx.category !== 'investimentos') continue;
      txInvestCents += tx.amountCents || 0;
      items.push({
        source: 'tx',
        id: tx.id,
        label: tx.description || 'Investimento (Extrato)',
        sub: 'Extrato · Investimentos',
        date: tx.date,
        amountCents: tx.amountCents || 0,
        owner: tx.owner || 'casal'
      });
    }

    // 2) Aportes / resgates registrados diretamente nos Investimentos (Renda+, CDBs, bancos, etc.)
    for (const inv of (state && state.investments) || []) {
      if (!inv) continue;
      if (owner !== 'todos' && (inv.owner || 'casal') !== owner) continue;
      for (const c of inv.contributions || []) {
        if (!c || typeof c.date !== 'string' || !c.date.startsWith(prefix)) continue;
        const delta = c.type === 'withdraw' ? -(c.amountCents || 0) : (c.amountCents || 0);
        invContribCents += delta;
        const typeInfo = getInvestmentType(inv.type);
        items.push({
          source: 'investment',
          id: c.id || inv.id,
          investmentId: inv.id,
          label: inv.name || 'Investimento',
          sub: `${typeInfo.label}${inv.institution ? ` · ${inv.institution}` : ''}${c.type === 'withdraw' ? ' (resgate)' : ''}`,
          date: c.date,
          amountCents: delta,
          owner: inv.owner || 'casal'
        });
      }
    }

    // 3) Aportes / retiradas em Metas no mês
    for (const g of (state && state.goals) || []) {
      if (!g) continue;
      if (owner !== 'todos' && (g.owner || 'casal') !== owner) continue;
      for (const h of g.history || []) {
        if (!h || typeof h.date !== 'string' || !h.date.startsWith(prefix)) continue;
        if (h.countsInMonth === false) continue;
        const delta = h.type === 'withdraw' ? -(h.amountCents || 0) : (h.amountCents || 0);
        goalsNetCents += delta;
        items.push({
          source: 'goal',
          id: h.id || g.id,
          goalId: g.id,
          label: g.name || 'Meta',
          sub: h.type === 'withdraw' ? 'Meta (retirada)' : 'Meta (aporte)',
          date: h.date,
          amountCents: delta,
          owner: g.owner || 'casal'
        });
      }
    }

    items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const totalInvestedCents = txInvestCents + invContribCents + goalsNetCents;
    const extraOutflowCents = invContribCents + goalsNetCents;

    return {
      txInvestCents,
      invContribCents,
      goalsNetCents,
      totalInvestedCents,
      extraOutflowCents,
      items
    };
  }

  function calcMonthSummary(state, year, month, ownerFilter, refDate, closingRule) {
    const list = filterTransactions(state.transactions, year, month, ownerFilter);
    let entrouCents = 0;
    let saiuCents = 0;

    for (const tx of list) {
      if (tx.type === 'income') entrouCents += tx.amountCents;
      else if (tx.type === 'expense') saiuCents += tx.amountCents;
    }

    const investedDetails = calcInvestedMonthDetails(state, year, month, ownerFilter);
    const guardadoCents = investedDetails.totalInvestedCents;

    const monthBills = getMonthBillsStatus(state, year, month, ownerFilter, refDate);
    const pendingBills = [];
    let aPagarCents = 0;
    for (const b of monthBills) {
      if (b.type !== 'income' && b.status !== 'paid') {
        aPagarCents += b.effectiveAmountCents;
        pendingBills.push(b);
      }
    }

    // Despesas do Extrato na categoria 'investimentos' já entram em saiuCents; evita desconto em duplicidade.
    const livreCents = entrouCents - saiuCents - investedDetails.extraOutflowCents - aPagarCents;
    const periodBounds = getPeriodBoundsForMonth(year, month, closingRule);
    const remainingDays = calcRemainingDays(year, month, refDate, closingRule);
    const perDayCents = remainingDays > 0 ? Math.trunc(livreCents / remainingDays) : 0;

    return {
      list,
      entrouCents,
      saiuCents,
      guardadoCents,
      investedDetails,
      aPagarCents,
      pendingBills,
      pendingBillsCount: pendingBills.length,
      livreCents,
      remainingDays,
      periodBounds,
      perDayCents,
      isNegative: livreCents < 0
    };
  }

  function calcCategoryBreakdown(transactions, state) {
    const totals = new Map();
    let grandTotal = 0;
    for (const tx of transactions || []) {
      if (tx.type !== 'expense') continue;
      grandTotal += tx.amountCents;
      totals.set(tx.category, (totals.get(tx.category) || 0) + tx.amountCents);
    }

    const items = [];
    for (const cat of getCategories(state, 'expense')) {
      const amountCents = totals.get(cat.id) || 0;
      if (amountCents > 0) {
        items.push({
          id: cat.id,
          label: cat.label,
          color: cat.color,
          amountCents,
          pct: grandTotal > 0 ? (amountCents / grandTotal) * 100 : 0
        });
      }
    }
    items.sort((a, b) => b.amountCents - a.amountCents);
    return { items, totalCents: grandTotal };
  }

  // Orçamento: o limite definido em um mês vale para os meses seguintes até ser alterado
  function getEffectiveBudgetCents(budgets, categoryId, year, month) {
    const catEntry = budgets && budgets[categoryId];
    if (!catEntry) return 0;
    if (typeof catEntry === 'number') return catEntry > 0 ? catEntry : 0;
    if (typeof catEntry !== 'object') return 0;

    const targetKey = getMonthKey(year, month);
    const keys = Object.keys(catEntry)
      .filter((k) => /^\d{4}-\d{2}$/.test(k) && k <= targetKey)
      .sort();
    if (!keys.length) return 0;
    const val = catEntry[keys[keys.length - 1]];
    return Number.isInteger(val) && val > 0 ? val : 0;
  }

  function setCategoryBudgetCents(budgets, categoryId, year, month, limitCents) {
    const next = budgets && typeof budgets === 'object' ? { ...budgets } : {};
    const prevCat = next[categoryId] && typeof next[categoryId] === 'object' && !Array.isArray(next[categoryId])
      ? { ...next[categoryId] }
      : {};
    prevCat[getMonthKey(year, month)] = limitCents > 0 ? Math.round(limitCents) : 0;
    next[categoryId] = prevCat;
    return next;
  }

  function mapFaturaCategoryToExpenseId(fCat, expenseCategories) {
    const validIds = new Set((expenseCategories || []).map((c) => c.id));
    if (fCat && fCat.id && validIds.has(fCat.id)) return fCat.id;
    const rawLabel = String((fCat && (fCat.label || fCat.name)) || '').trim().toLowerCase();
    if (rawLabel) {
      const byLabel = (expenseCategories || []).find((c) => String(c.label || '').trim().toLowerCase() === rawLabel);
      if (byLabel) return byLabel.id;
    }
    if (fCat && fCat.coreCat && validIds.has(fCat.coreCat)) return fCat.coreCat;
    const fallback = {
      alim: 'alimentacao',
      transp: 'carro',
      compras: 'lazer',
      moda: 'lazer',
      saude: 'saude',
      casa: 'casa',
      servicos: 'casa',
      pets: 'pets',
      invest: 'investimentos',
      outros: 'casa'
    };
    const mapped = fCat && fCat.id ? fallback[fCat.id] : '';
    if (mapped && validIds.has(mapped)) return mapped;
    return validIds.has('casa') ? 'casa' : ((expenseCategories[0] && expenseCategories[0].id) || 'casa');
  }

  function resolveItemCatId(state, expenseCategories, validIds, fatApi, desc, scopeKey, fallbackId, explicitId) {
    if (explicitId && validIds.has(explicitId)) return explicitId;
    const f = state && state.faturas;
    const sDesc = String(desc || '').trim();
    const map = (f && f.itemCatMap) || {};
    if (sDesc) {
      if (scopeKey != null && map[`${scopeKey}::${sDesc}`] && validIds.has(map[`${scopeKey}::${sDesc}`])) {
        return map[`${scopeKey}::${sDesc}`];
      }
      if (map[sDesc] && validIds.has(map[sDesc])) {
        return map[sDesc];
      }
      const low = sDesc.toLowerCase();
      for (const r of (f && f.userCatRules) || []) {
        if (r && r.match && validIds.has(r.cat) && low.includes(String(r.match).toLowerCase().trim())) {
          return r.cat;
        }
      }
    }
    if (fatApi && typeof fatApi.getItemCategory === 'function') {
      const fCat = fatApi.getItemCategory(f || {}, sDesc, scopeKey, fallbackId);
      return mapFaturaCategoryToExpenseId(fCat, expenseCategories);
    }
    return validIds.has(fallbackId) ? fallbackId : ((expenseCategories[0] && expenseCategories[0].id) || 'casa');
  }

  function calcBudgetStatusList(state, year, month, ownerFilter, faturasApi) {
    const expenseCategories = getCategories(state, 'expense');
    const validIds = new Set(expenseCategories.map((c) => c.id));
    const catLabelMap = new Map(expenseCategories.map((c) => [c.id, c.label]));
    const monthKey = getMonthKey(year, month);
    const list = filterTransactions(state.transactions, year, month, ownerFilter);
    const extratoByCat = new Map();
    const itemsByCat = new Map();
    const pushItem = (catId, item) => {
      if (!itemsByCat.has(catId)) itemsByCat.set(catId, []);
      itemsByCat.get(catId).push(item);
    };

    for (const tx of list) {
      if (tx.type !== 'expense') continue;
      extratoByCat.set(tx.category, (extratoByCat.get(tx.category) || 0) + tx.amountCents);
      const pmInfo = PAYMENT_METHODS_TX.find((m) => m.id === (tx.paymentMethod || 'debito'));
      const desc = tx.description || catLabelMap.get(tx.category) || 'Despesa';
      pushItem(tx.category, {
        desc,
        amountCents: tx.amountCents,
        source: 'extrato',
        sourceType: 'extrato',
        sourceId: tx.id,
        scopeKey: `tx_${tx.id}`,
        sourceLabel: tx.billId ? 'Conta fixa' : (pmInfo ? pmInfo.label : 'Extrato'),
        date: tx.date || ''
      });
    }

    const cardByCat = new Map();
    const benefitsByCat = new Map();
    const includeShared = !ownerFilter || ownerFilter === 'todos' || ownerFilter === 'casal';
    let fatApi = faturasApi || (root && root.FinancasFaturas) || null;
    if (!fatApi && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      try {
        fatApi = require('./faturas.js');
      } catch (_) {
        fatApi = null;
      }
    }

    if (includeShared && state && state.faturas && fatApi && typeof fatApi.getMonthItems === 'function') {
      const mIdx = typeof fatApi.spendMonthKeyToInvoiceMIdx === 'function'
        ? fatApi.spendMonthKeyToInvoiceMIdx(monthKey)
        : (fatApi.monthKeyToMIdx(monthKey) + 1);
      const items = fatApi.getMonthItems(state.faturas, mIdx);
      const fatLabel = typeof fatApi.getMonthName === 'function' ? `Cartão · fat. ${fatApi.getMonthName(mIdx)}` : 'Cartão';
      for (const it of items) {
        if (!it || it.isSimul) continue;
        const cents = Math.round((Number(it.val) || 0) * 100);
        if (cents <= 0) continue;
        const scopeKey = typeof fatApi.overKey === 'function' ? fatApi.overKey(it.desc, mIdx) : `${it.desc}__${mIdx}`;
        const targetId = resolveItemCatId(state, expenseCategories, validIds, fatApi, it.desc, scopeKey, 'casa', null);
        cardByCat.set(targetId, (cardByCat.get(targetId) || 0) + cents);
        pushItem(targetId, {
          desc: it.desc,
          amountCents: cents,
          source: 'faturas',
          sourceType: 'faturas',
          sourceId: it.isBase ? it.key : String(it.extraIdx),
          scopeKey,
          sourceLabel: fatLabel,
          date: `${monthKey}-10`
        });
      }
    }

    if (includeShared && state && Array.isArray(state.purchases)) {
      const methodNames = { va: 'VA', vr: 'VR', pix: 'PIX', credito: 'Crédito', debito: 'Débito', dinheiro: 'Dinheiro', outro: 'Outro' };
      for (const p of state.purchases) {
        if (!p) continue;
        const pMk = p.monthKey || String(p.date || '').slice(0, 7);
        if (pMk !== monthKey) continue;
        const cents = Math.round((Number(p.total) || 0) * 100);
        if (cents <= 0) continue;
        const desc = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
        const scopeKey = `nfe_${p.id}`;
        const targetId = resolveItemCatId(state, expenseCategories, validIds, fatApi, desc, scopeKey, 'alimentacao', p.category);
        benefitsByCat.set(targetId, (benefitsByCat.get(targetId) || 0) + cents);
        const pmKey = String(p.paymentMethod || 'va').toLowerCase();
        const pmLabel = p.splitPayment && p.splitPayment.enabled
          ? `${methodNames[p.splitPayment.method1] || 'VA'} + ${methodNames[p.splitPayment.method2] || 'Outro'}`
          : (methodNames[pmKey] || pmKey.toUpperCase());
        pushItem(targetId, {
          desc,
          amountCents: cents,
          source: 'beneficios',
          sourceType: 'beneficios',
          sourceId: p.id,
          scopeKey,
          sourceLabel: pmLabel,
          date: p.date || ''
        });
      }
    }

    return expenseCategories.map((cat) => {
      const extratoCents = extratoByCat.get(cat.id) || 0;
      const cardCents = cardByCat.get(cat.id) || 0;
      const benefitsCents = benefitsByCat.get(cat.id) || 0;
      const spentCents = extratoCents + cardCents + benefitsCents;
      const items = (itemsByCat.get(cat.id) || []).slice().sort((a, b) =>
        (b.amountCents - a.amountCents) || String(b.date || '').localeCompare(String(a.date || ''))
      );
      const limitCents = getEffectiveBudgetCents(state.budgets, cat.id, year, month);
      if (limitCents <= 0) {
        return {
          ...cat,
          spentCents,
          extratoCents,
          cardCents,
          benefitsCents,
          items,
          limitCents: 0,
          pct: 0,
          status: 'none',
          statusLabel: 'Sem limite definido'
        };
      }
      const pct = (spentCents / limitCents) * 100;
      let status = 'ok';
      let statusLabel = 'Dentro do limite';
      if (spentCents > limitCents) {
        status = 'over';
        statusLabel = 'Passou do limite';
      } else if (pct >= 85) {
        status = 'warn';
        statusLabel = 'Quase no limite';
      }
      return { ...cat, spentCents, extratoCents, cardCents, benefitsCents, items, limitCents, pct, status, statusLabel };
    });
  }

  function isExpenseItemUncategorized(state, fatApi, item, validExpenseIds) {
    if (!item) return false;
    const validIds = validExpenseIds || new Set(getCategories(state, 'expense').map((c) => c.id));
    if (item.sourceType === 'extrato') {
      return !validIds.has(item.category);
    }
    if (item.sourceType === 'beneficios' && item.category && validIds.has(item.category)) {
      return false;
    }
    let resolvedFat = fatApi || (root && root.FinancasFaturas) || null;
    if (!resolvedFat && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      try { resolvedFat = require('./faturas.js'); } catch (_) { resolvedFat = null; }
    }
    const f = state && state.faturas;
    const map = (f && f.itemCatMap) || {};
    const rules = (f && Array.isArray(f.userCatRules)) ? f.userCatRules : [];
    const sDesc = String(item.desc || '').trim();
    if (sDesc) {
      if (item.scopeKey != null && map[`${item.scopeKey}::${sDesc}`]) return false;
      if (map[sDesc]) return false;
      const low = sDesc.toLowerCase();
      if (rules.some((r) => r && r.match && low.includes(String(r.match).toLowerCase().trim()))) return false;
    }
    if (resolvedFat && typeof resolvedFat.getItemCategory === 'function') {
      const autoCat = resolvedFat.getItemCategory(f || {}, sDesc, item.scopeKey);
      if (autoCat && autoCat.id !== 'outros') return false;
    }
    return true;
  }

  function getMonthUncategorizedItems(state, year, month, ownerFilter, faturasApi) {
    const expenseCategories = getCategories(state, 'expense');
    const validIds = new Set(expenseCategories.map((c) => c.id));
    const monthKey = getMonthKey(year, month);
    const out = [];
    const list = filterTransactions(state.transactions, year, month, ownerFilter);
    for (const tx of list) {
      if (tx.type !== 'expense') continue;
      if (isExpenseItemUncategorized(state, faturasApi, { sourceType: 'extrato', category: tx.category }, validIds)) {
        out.push({
          sourceType: 'extrato',
          sourceId: tx.id,
          scopeKey: `tx_${tx.id}`,
          desc: tx.description || 'Despesa no extrato',
          amountCents: tx.amountCents,
          sourceLabel: 'Extrato',
          date: tx.date || ''
        });
      }
    }
    const includeShared = !ownerFilter || ownerFilter === 'todos' || ownerFilter === 'casal';
    let fatApi = faturasApi || (root && root.FinancasFaturas) || null;
    if (!fatApi && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      try { fatApi = require('./faturas.js'); } catch (_) { fatApi = null; }
    }
    const f = state && state.faturas;
    if (includeShared && f && fatApi && typeof fatApi.getMonthItems === 'function') {
      const mIdx = typeof fatApi.spendMonthKeyToInvoiceMIdx === 'function'
        ? fatApi.spendMonthKeyToInvoiceMIdx(monthKey)
        : (fatApi.monthKeyToMIdx(monthKey) + 1);
      const fatLabel = typeof fatApi.getMonthName === 'function' ? `Cartão · fat. ${fatApi.getMonthName(mIdx)}` : 'Cartão';
      for (const it of fatApi.getMonthItems(f, mIdx)) {
        if (!it || it.isSimul) continue;
        const cents = Math.round((Number(it.val) || 0) * 100);
        if (cents <= 0) continue;
        const sDesc = String(it.desc || '').trim();
        const scopeKey = typeof fatApi.overKey === 'function' ? fatApi.overKey(it.desc, mIdx) : `${it.desc}__${mIdx}`;
        if (isExpenseItemUncategorized(state, fatApi, { sourceType: 'faturas', desc: sDesc, scopeKey }, validIds)) {
          out.push({
            sourceType: 'faturas',
            sourceId: it.isBase ? it.key : String(it.extraIdx),
            scopeKey,
            desc: sDesc || 'Item do cartão',
            amountCents: cents,
            sourceLabel: fatLabel,
            date: `${monthKey}-10`
          });
        }
      }
    }
    if (includeShared && state && Array.isArray(state.purchases)) {
      for (const p of state.purchases) {
        if (!p) continue;
        const pMk = p.monthKey || String(p.date || '').slice(0, 7);
        if (pMk !== monthKey) continue;
        const cents = Math.round((Number(p.total) || 0) * 100);
        if (cents <= 0) continue;
        const desc = (p.marketName || 'Supermercado') + (p.notes ? ' · ' + p.notes : '');
        const scopeKey = `nfe_${p.id}`;
        if (isExpenseItemUncategorized(state, fatApi, { sourceType: 'beneficios', category: p.category, desc, scopeKey }, validIds)) {
          out.push({
            sourceType: 'beneficios',
            sourceId: p.id,
            scopeKey,
            desc,
            amountCents: cents,
            sourceLabel: 'VA & VR',
            date: p.date || ''
          });
        }
      }
    }
    return out.sort((a, b) => b.amountCents - a.amountCents);
  }

  // Metas: totais, plano necessário até a data e ritmo atual (90 dias ou desde 1º aporte, mín. 30 dias)
  function calcGoalMetrics(goal, refDate) {
    const todayISO = localDateISO(refDate);
    const initialCents = Number.isInteger(goal.initialCents) && goal.initialCents >= 0 ? goal.initialCents : 0;
    const history = Array.isArray(goal.history) ? goal.history : [];

    let historyNetCents = 0;
    for (const h of history) {
      const delta = h.type === 'withdraw' ? -(h.amountCents || 0) : (h.amountCents || 0);
      historyNetCents += delta;
    }
    const savedCents = Math.max(0, initialCents + historyNetCents);
    const targetCents = Math.max(1, goal.targetCents || 1);
    const remainingCents = Math.max(0, targetCents - savedCents);
    const pct = Math.min(100, (savedCents / targetCents) * 100);

    // Plano necessário até a data escolhida
    const daysLeft = isValidDateISO(goal.targetDate) ? diffDaysISO(todayISO, goal.targetDate) : 0;
    let plan = { status: 'no_date', perDayCents: 0, perWeekCents: 0, perMonthCents: 0, daysLeft };
    if (remainingCents === 0) {
      plan = { status: 'done', perDayCents: 0, perWeekCents: 0, perMonthCents: 0, daysLeft };
    } else if (daysLeft > 0) {
      const perDay = remainingCents / daysLeft;
      plan = {
        status: 'active',
        perDayCents: Math.round(perDay),
        perWeekCents: Math.round(perDay * 7),
        perMonthCents: Math.round(perDay * 30.44),
        daysLeft
      };
    } else {
      plan = { status: 'overdue', perDayCents: 0, perWeekCents: 0, perMonthCents: 0, daysLeft };
    }

    // Ritmo atual: exclui o que já tinha antes de criar a meta (initialCents)
    const validEntries = history
      .filter((h) => h && isValidDateISO(h.date) && h.date <= todayISO)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

    let pace = { status: 'none', monthlyCents: 0, dailyRate: 0, projectedDate: null, diffDays: 0 };
    if (remainingCents === 0) {
      pace = { status: 'done', monthlyCents: 0, dailyRate: 0, projectedDate: todayISO, diffDays: 0 };
    } else if (validEntries.length > 0) {
      const firstDate = validEntries[0].date;
      const windowStart = addDaysISO(todayISO, -89);
      let windowNetCents = 0;
      for (const h of validEntries) {
        if (h.date >= windowStart) {
          windowNetCents += h.type === 'withdraw' ? -(h.amountCents || 0) : (h.amountCents || 0);
        }
      }
      const elapsedSinceFirst = Math.max(1, diffDaysISO(firstDate, todayISO) + 1);
      const divisorDays = Math.max(30, Math.min(90, elapsedSinceFirst));
      const dailyRate = windowNetCents / divisorDays;

      if (dailyRate > 0) {
        const monthlyCents = Math.round(dailyRate * 30.44);
        const daysNeeded = Math.ceil(remainingCents / dailyRate);
        const projectedDate = addDaysISO(todayISO, daysNeeded);
        const diff = isValidDateISO(goal.targetDate) ? diffDaysISO(goal.targetDate, projectedDate) : 0;
        pace = {
          status: 'active',
          monthlyCents,
          dailyRate,
          projectedDate,
          diffDays: diff // < 0: antes do prazo, > 0: depois do prazo
        };
      } else {
        pace = { status: 'stalled', monthlyCents: 0, dailyRate: 0, projectedDate: null, diffDays: 0 };
      }
    }

    return { savedCents, targetCents, remainingCents, pct, plan, pace };
  }

  function normSearchText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function filterGoals(goals, filters, refDate) {
    const f = filters || {};
    const owner = f.owner || 'todos';
    const status = f.status || 'all';
    const q = normSearchText(f.search || '');
    return (Array.isArray(goals) ? goals : []).filter((g) => {
      if (!g) return false;
      if (owner !== 'todos' && (g.owner || 'casal') !== owner) return false;
      if (status !== 'all') {
        const m = calcGoalMetrics(g, refDate);
        const isDone = m.remainingCents === 0;
        if (status === 'done' && !isDone) return false;
        if (status === 'active' && isDone) return false;
      }
      if (q) {
        const hay = normSearchText(g.name || '');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getInvestmentInstitutions(investments) {
    const map = new Map();
    for (const inv of Array.isArray(investments) ? investments : []) {
      if (!inv) continue;
      const raw = String(inv.institution || '').replace(/\s+/g, ' ').trim();
      if (!raw) continue;
      const key = normSearchText(raw);
      if (!key) continue;
      const prev = map.get(key);
      if (prev) prev.count += 1;
      else map.set(key, { key, label: raw, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  }

  function filterInvestments(investments, filters) {
    const f = filters || {};
    const owner = f.owner || 'todos';
    const inst = f.institution && f.institution !== 'all' ? normSearchText(f.institution) : '';
    const type = f.type && f.type !== 'all' ? String(f.type) : '';
    const metaMode = f.metaMode || 'all';
    const q = normSearchText(f.search || '');

    return (Array.isArray(investments) ? investments : []).filter((inv) => {
      if (!inv) return false;
      if (owner !== 'todos' && (inv.owner || 'casal') !== owner) return false;
      if (inst && normSearchText(inv.institution || '') !== inst) return false;
      if (type && (inv.type || 'outros') !== type) return false;
      if (metaMode === 'with_target' && !(Number(inv.targetCents) > 0)) return false;
      if (metaMode === 'without_target' && Number(inv.targetCents) > 0) return false;
      if (q) {
        const typeInfo = getInvestmentType(inv.type);
        const hay = normSearchText(`${inv.name || ''} ${inv.ticker || ''} ${inv.institution || ''} ${typeInfo.label || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  const CHART_PALETTE = [
    '#B5542E', '#2B7FB8', '#2E6F40', '#6A3FA0', '#C28A2E',
    '#1B8A9E', '#A23D6A', '#6B7B2E', '#7A4E2D', '#3F4B9A'
  ];

  function calcInvestmentDistribution(investments) {
    const list = Array.isArray(investments) ? investments.filter(Boolean) : [];
    const totalCurrent = list.reduce((s, inv) => s + (Number(inv.amountCents) || 0), 0);

    const instMap = new Map();
    const typeMap = new Map();
    const ownerMap = new Map();

    for (const inv of list) {
      const amt = Number(inv.amountCents) || 0;
      const invd = Number(inv.investedCents) || 0;

      const rawInst = String(inv.institution || '').replace(/\s+/g, ' ').trim() || 'Sem instituição';
      const instKey = normSearchText(rawInst) || 'sem-instituicao';
      const iCur = instMap.get(instKey) || { key: instKey, label: rawInst, amountCents: 0, investedCents: 0, count: 0 };
      iCur.amountCents += amt;
      iCur.investedCents += invd;
      iCur.count += 1;
      instMap.set(instKey, iCur);

      const tInfo = getInvestmentType(inv.type);
      const tCur = typeMap.get(tInfo.id) || { id: tInfo.id, label: tInfo.label, emoji: tInfo.emoji, amountCents: 0, investedCents: 0, count: 0 };
      tCur.amountCents += amt;
      tCur.investedCents += invd;
      tCur.count += 1;
      typeMap.set(tInfo.id, tCur);

      const owId = inv.owner || 'casal';
      const owInfo = OWNERS.find((o) => o.id === owId) || OWNERS[0];
      const oCur = ownerMap.get(owInfo.id) || { id: owInfo.id, label: owInfo.label, amountCents: 0, investedCents: 0, count: 0 };
      oCur.amountCents += amt;
      oCur.investedCents += invd;
      oCur.count += 1;
      ownerMap.set(owInfo.id, oCur);
    }

    const finalize = (arr) => arr
      .sort((a, b) => b.amountCents - a.amountCents || a.label.localeCompare(b.label, 'pt-BR'))
      .map((item, idx) => ({
        ...item,
        profitCents: item.amountCents - item.investedCents,
        returnPct: calcReturnPct(item.investedCents, item.amountCents),
        pct: totalCurrent > 0 ? (item.amountCents / totalCurrent) * 100 : 0,
        color: CHART_PALETTE[idx % CHART_PALETTE.length]
      }));

    return {
      totalCurrentCents: totalCurrent,
      byInstitution: finalize(Array.from(instMap.values())),
      byType: finalize(Array.from(typeMap.values())),
      byOwner: finalize(Array.from(ownerMap.values()))
    };
  }

  function calcGoalsOverview(goals, refDate) {
    const list = Array.isArray(goals) ? goals.filter(Boolean) : [];
    let totalSavedCents = 0;
    let totalTargetCents = 0;
    let doneCount = 0;
    let activeCount = 0;
    const ownerMap = new Map();
    const byGoal = [];

    list.forEach((g, idx) => {
      const m = calcGoalMetrics(g, refDate);
      totalSavedCents += m.savedCents;
      totalTargetCents += m.targetCents;
      if (m.remainingCents === 0) doneCount += 1;
      else activeCount += 1;
      const owId = g.owner || 'casal';
      const owInfo = OWNERS.find((o) => o.id === owId) || OWNERS[0];
      const oCur = ownerMap.get(owInfo.id) || { id: owInfo.id, label: owInfo.label, savedCents: 0, targetCents: 0, count: 0 };
      oCur.savedCents += m.savedCents;
      oCur.targetCents += m.targetCents;
      oCur.count += 1;
      ownerMap.set(owInfo.id, oCur);
      byGoal.push({
        id: g.id,
        name: g.name,
        owner: owInfo.id,
        ownerLabel: owInfo.label,
        savedCents: m.savedCents,
        targetCents: m.targetCents,
        remainingCents: m.remainingCents,
        pct: m.pct,
        color: CHART_PALETTE[idx % CHART_PALETTE.length]
      });
    });

    byGoal.sort((a, b) => b.pct - a.pct || b.savedCents - a.savedCents);
    const byOwner = Array.from(ownerMap.values())
      .sort((a, b) => b.savedCents - a.savedCents || b.targetCents - a.targetCents)
      .map((item, idx) => ({
        ...item,
        pct: totalSavedCents > 0 ? (item.savedCents / totalSavedCents) * 100 : (totalTargetCents > 0 ? (item.targetCents / totalTargetCents) * 100 : 0),
        color: CHART_PALETTE[idx % CHART_PALETTE.length]
      }));

    return {
      totalSavedCents,
      totalTargetCents,
      totalRemainingCents: Math.max(0, totalTargetCents - totalSavedCents),
      overallPct: totalTargetCents > 0 ? Math.min(100, (totalSavedCents / totalTargetCents) * 100) : 0,
      doneCount,
      activeCount,
      byGoal,
      byOwner
    };
  }

  // Evolução patrimonial mês a mês (investimentos + metas), reconstruída de history e createdAt.
  function calcPatrimonyEvolution(investments, goals, refDate, maxMonths) {
    const ref = refDate || new Date();
    const curY = ref.getFullYear();
    const curM = ref.getMonth();
    const curIdx = curY * 12 + curM;
    const limitMonths = Math.max(3, Math.min(24, Number(maxMonths) || 12));

    const invList = Array.isArray(investments) ? investments.filter(Boolean) : [];
    const goalList = Array.isArray(goals) ? goals.filter(Boolean) : [];

    let minIdx = curIdx - 5; // mínimo de 6 meses de janela visual
    const considerISO = (iso) => {
      if (!isValidDateISO(iso)) return;
      const y = Number(iso.slice(0, 4));
      const m = Number(iso.slice(5, 7)) - 1;
      const idx = y * 12 + m;
      if (idx < minIdx && idx >= curIdx - (limitMonths - 1)) minIdx = idx;
    };

    const invSeries = invList.map((inv) => {
      const createdISO = localDateISO(new Date(Number.isFinite(inv.createdAt) ? inv.createdAt : ref.getTime()));
      const pts = Array.isArray(inv.history) && inv.history.length
        ? inv.history
            .filter((h) => h && isValidDateISO(h.date))
            .map((h) => ({ date: h.date, amountCents: Number(h.amountCents) || 0, investedCents: Number(h.investedCents) || 0 }))
            .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
        : [{ date: createdISO, amountCents: Number(inv.amountCents) || 0, investedCents: Number(inv.investedCents) || 0 }];
      const todayISO = localDateISO(ref);
      const last = pts[pts.length - 1];
      if (!last || last.amountCents !== (Number(inv.amountCents) || 0) || last.investedCents !== (Number(inv.investedCents) || 0)) {
        pts.push({ date: todayISO, amountCents: Number(inv.amountCents) || 0, investedCents: Number(inv.investedCents) || 0 });
      }
      pts.forEach((p) => considerISO(p.date));
      return pts;
    });

    const goalSeries = goalList.map((g) => {
      const createdISO = localDateISO(new Date(Number.isFinite(g.createdAt) ? g.createdAt : ref.getTime()));
      const hist = Array.isArray(g.history)
        ? g.history.filter((h) => h && isValidDateISO(h.date)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
        : [];
      const firstDate = hist.length && hist[0].date < createdISO ? hist[0].date : createdISO;
      considerISO(firstDate);
      return {
        initialCents: Number.isInteger(g.initialCents) && g.initialCents > 0 ? g.initialCents : 0,
        startMonthKey: firstDate.slice(0, 7),
        history: hist
      };
    });

    if (minIdx < curIdx - (limitMonths - 1)) minIdx = curIdx - (limitMonths - 1);

    const months = [];
    for (let idx = minIdx; idx <= curIdx; idx++) {
      const y = Math.floor(idx / 12);
      const m = ((idx % 12) + 12) % 12;
      const mk = getMonthKey(y, m);
      const endOfMonthISO = `${mk}-31`;

      let investCents = 0;
      let investedCents = 0;
      for (const pts of invSeries) {
        let latest = null;
        for (const p of pts) {
          if (p.date <= endOfMonthISO) latest = p;
          else break;
        }
        if (latest) {
          investCents += latest.amountCents;
          investedCents += latest.investedCents;
        }
      }

      let goalsCents = 0;
      for (const gs of goalSeries) {
        if (mk < gs.startMonthKey) continue;
        let net = gs.initialCents;
        for (const h of gs.history) {
          if (h.date <= endOfMonthISO) {
            net += h.type === 'withdraw' ? -(Number(h.amountCents) || 0) : (Number(h.amountCents) || 0);
          }
        }
        if (net > 0) goalsCents += net;
      }

      const mShort = MONTHS[m] ? MONTHS[m].short : String(m + 1).padStart(2, '0');
      months.push({
        monthKey: mk,
        label: `${mShort}/${String(y).slice(2)}`,
        investCents,
        investedCents,
        goalsCents,
        totalCents: investCents + goalsCents
      });
    }

    const firstNonZero = months.find((x) => x.totalCents > 0) || months[0] || { totalCents: 0 };
    const latest = months[months.length - 1] || { totalCents: 0, investCents: 0, investedCents: 0, goalsCents: 0 };
    const deltaCents = latest.totalCents - firstNonZero.totalCents;
    const deltaPct = firstNonZero.totalCents > 0 ? (deltaCents / firstNonZero.totalCents) * 100 : 0;

    return {
      months,
      currentTotalCents: latest.totalCents,
      currentInvestCents: latest.investCents,
      currentInvestedCents: latest.investedCents,
      currentGoalsCents: latest.goalsCents,
      deltaCents,
      deltaPct
    };
  }

  function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  const _nationalHolidaysCache = new Map();
  function getNationalBankingHolidays(year) {
    const y = Number(year);
    if (_nationalHolidaysCache.has(y)) return _nationalHolidaysCache.get(y);
    const holidays = new Set();
    const pad = (n) => String(n).padStart(2, '0');
    const add = (m, d) => holidays.add(`${y}-${pad(m)}-${pad(d)}`);
    add(1, 1); add(4, 21); add(5, 1); add(9, 7); add(10, 12);
    add(11, 2); add(11, 15); add(11, 20); add(12, 25);
    const easter = getEasterDate(y);
    [-47, -2, 60].forEach((off) => {
      const dt = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + off);
      holidays.add(localDateISO(dt));
    });
    _nationalHolidaysCache.set(y, holidays);
    return holidays;
  }

  function isBusinessDay(date, holidaysSet) {
    const dow = date.getDay();
    if (dow === 0 || dow === 6) return false;
    return !holidaysSet.has(localDateISO(date));
  }

  // Retorna o N-ésimo dia útil bancário nacional do mês (monthIdx: 0..11, n: 1..23).
  // Se n exceder os dias úteis do mês, retorna o último dia útil do mês.
  function getNthBusinessDayOfMonth(year, monthIdx, n) {
    const targetN = Math.max(1, Math.min(23, Math.trunc(Number(n) || 1)));
    const holidays = getNationalBankingHolidays(year);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    let count = 0;
    let lastBiz = null;
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, monthIdx, d);
      if (isBusinessDay(dt, holidays)) {
        count++;
        lastBiz = {
          date: dt,
          dateISO: localDateISO(dt),
          day: d,
          monthIdx: dt.getMonth(),
          year: dt.getFullYear(),
          businessDayNumber: count
        };
        if (count === targetN) return lastBiz;
      }
    }
    return lastBiz || {
      date: new Date(year, monthIdx, 1),
      dateISO: `${getMonthKey(year, monthIdx)}-01`,
      day: 1,
      monthIdx,
      year,
      businessDayNumber: 1
    };
  }

  // Para datas fixas: se cair em sábado (6) ou domingo (0), antecipa para a sexta-feira anterior.
  function resolveFixedDateAnticipateWeekend(year, monthIdx, dueDay) {
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const clampedDay = Math.max(1, Math.min(daysInMonth, Math.trunc(Number(dueDay) || 1)));
    const origDt = new Date(year, monthIdx, clampedDay);
    const originalDateISO = localDateISO(origDt);
    const dow = origDt.getDay();
    const effDt = new Date(year, monthIdx, clampedDay);
    if (dow === 6) effDt.setDate(effDt.getDate() - 1);
    else if (dow === 0) effDt.setDate(effDt.getDate() - 2);
    return {
      date: effDt,
      dateISO: localDateISO(effDt),
      day: effDt.getDate(),
      monthIdx: effDt.getMonth(),
      year: effDt.getFullYear(),
      originalDateISO,
      originalDay: clampedDay,
      anticipatedFromWeekend: dow === 0 || dow === 6,
      originalWeekday: dow
    };
  }

  function resolveBillDueDate(bill, year, monthIdx) {
    const rule = bill && bill.dueRule === 'business_day' ? 'business_day' : 'fixed';
    const rawDay = Number(bill && bill.dueDay) || 1;
    if (rule === 'business_day') {
      const biz = getNthBusinessDayOfMonth(year, monthIdx, rawDay);
      return {
        dueDateISO: biz.dateISO,
        effectiveDay: biz.day,
        effectiveMonthKey: biz.dateISO.slice(0, 7),
        dueRule: 'business_day',
        businessDay: biz.businessDayNumber,
        anticipatedFromWeekend: false,
        originalDay: null,
        originalDateISO: biz.dateISO,
        originalWeekday: biz.date.getDay()
      };
    }
    const fixed = resolveFixedDateAnticipateWeekend(year, monthIdx, rawDay);
    return {
      dueDateISO: fixed.dateISO,
      effectiveDay: fixed.day,
      effectiveMonthKey: fixed.dateISO.slice(0, 7),
      dueRule: 'fixed',
      businessDay: null,
      anticipatedFromWeekend: fixed.anticipatedFromWeekend,
      originalDay: fixed.originalDay,
      originalDateISO: fixed.originalDateISO,
      originalWeekday: fixed.originalWeekday
    };
  }

  function resolveBillForMonth(bill, monthKey) {
    if (!bill || typeof bill !== 'object') return bill;
    const revMap = bill.revisions;
    if (!revMap || typeof revMap !== 'object' || Array.isArray(revMap)) return bill;
    const keys = Object.keys(revMap)
      .filter((k) => /^\d{4}-\d{2}$/.test(k) && (!monthKey || k <= monthKey))
      .sort();
    if (!keys.length) return bill;
    const patch = revMap[keys[keys.length - 1]];
    return patch && typeof patch === 'object' ? { ...bill, ...patch } : bill;
  }

  function getMonthBillsStatus(state, year, month, ownerFilter, refDate) {
    const monthKey = getMonthKey(year, month);
    const todayISO = localDateISO(refDate);
    const owner = ownerFilter || 'todos';
    const paidMap = (state.billPayments && state.billPayments[monthKey]) || {};
    const list = [];

    for (const b of state.bills || []) {
      if (!b || b.active === false) continue;
      const isRecurring = b.recurring !== false;
      if (b.startMonth) {
        if (!isRecurring && monthKey !== b.startMonth) continue;
        if (monthKey < b.startMonth) continue;
      }
      if (isRecurring && b.endMonth && monthKey > b.endMonth) continue;
      const resolved = resolveBillForMonth(b, monthKey);
      if (owner !== 'todos' && (resolved.owner || 'casal') !== owner) continue;

      const billType = resolved.type === 'income' ? 'income' : 'expense';
      const due = resolveBillDueDate(resolved, year, month);
      const effectiveDay = due.effectiveDay;
      const dueDateISO = due.dueDateISO;
      const payment = paidMap[b.id] || null;
      let status = 'pending';
      let statusLabel = billType === 'income' ? 'A receber' : 'A pagar';
      if (payment) {
        status = 'paid';
        statusLabel = billType === 'income' ? 'Recebido' : 'Pago';
      } else if (dueDateISO < todayISO) {
        status = 'overdue';
        statusLabel = billType === 'income' ? 'A receber' : 'Atrasado';
      }

      list.push({
        ...resolved,
        type: billType,
        dueRule: due.dueRule,
        id: b.id,
        startMonth: b.startMonth,
        recurring: isRecurring,
        endMonth: b.endMonth || '',
        revisions: b.revisions,
        effectiveDay,
        effectiveMonthKey: due.effectiveMonthKey,
        dueDateISO,
        businessDay: due.businessDay,
        anticipatedFromWeekend: due.anticipatedFromWeekend,
        originalDay: due.originalDay,
        originalDateISO: due.originalDateISO,
        originalWeekday: due.originalWeekday,
        payment,
        effectiveAmountCents: payment ? payment.amountCents : (resolved.amountCents || 0),
        status,
        statusLabel
      });
    }

    list.sort((a, b) => (a.dueDateISO < b.dueDateISO ? -1 : a.dueDateISO > b.dueDateISO ? 1 : 0) || a.name.localeCompare(b.name, 'pt-BR'));
    return list;
  }

  function cleanAlertEmail(entry) {
    const clean = String(entry || '').trim().toLowerCase().slice(0, 120);
    return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(clean) ? clean : '';
  }

  function sanitizeBillAlerts(raw) {
    const def = {
      inAppEnabled: true,
      emailEnabled: false,
      matheusEnabled: true,
      matheusEmail: '',
      scarletEnabled: true,
      scarletEmail: '',
      scarletScope: 'all',
      emails: [],
      daysBefore: 1
    };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return def;
    const matheusEmail = cleanAlertEmail(raw.matheusEmail);
    const scarletEmail = cleanAlertEmail(raw.scarletEmail);
    const rawList = Array.isArray(raw.emails)
      ? raw.emails
      : (typeof raw.emails === 'string' ? raw.emails.split(/[,;\s]+/) : []);
    const emails = [];
    const seen = new Set();
    if (matheusEmail) seen.add(matheusEmail);
    if (scarletEmail) seen.add(scarletEmail);
    for (const entry of rawList) {
      const clean = cleanAlertEmail(entry);
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      emails.push(clean);
      if (emails.length >= 10) break;
    }
    const daysRaw = Number(raw.daysBefore);
    const daysBefore = Number.isInteger(daysRaw) && daysRaw >= 0 && daysRaw <= 7 ? daysRaw : 1;
    const scarletScope = raw.scarletScope === 'own_and_casal' ? 'own_and_casal' : 'all';
    return {
      inAppEnabled: raw.inAppEnabled !== false,
      emailEnabled: Boolean(raw.emailEnabled),
      matheusEnabled: raw.matheusEnabled !== false,
      matheusEmail,
      scarletEnabled: raw.scarletEnabled !== false,
      scarletEmail,
      scarletScope,
      emails,
      daysBefore
    };
  }

  function getBillAlertRecipients(raw) {
    const cfg = sanitizeBillAlerts(raw);
    const active = [];
    const seen = new Set();
    const push = (email) => {
      if (!email || seen.has(email)) return;
      seen.add(email);
      active.push(email);
    };
    if (cfg.matheusEnabled && cfg.matheusEmail) push(cfg.matheusEmail);
    if (cfg.scarletEnabled && cfg.scarletEmail) push(cfg.scarletEmail);
    for (const em of cfg.emails) push(em);
    return {
      matheusEnabled: cfg.matheusEnabled,
      matheusEmail: cfg.matheusEmail,
      scarletEnabled: cfg.scarletEnabled,
      scarletEmail: cfg.scarletEmail,
      scarletScope: cfg.scarletScope,
      extraEmails: cfg.emails.slice(),
      emails: active
    };
  }

  // Retorna contas a pagar próximas do vencimento (padrão: 1 dia de antecedência) e atrasadas,
  // cobrindo inclusive virada de mês/ano (ex.: 31/12 detectando 01/01) e contas únicas ou recorrentes.
  function getUpcomingBillAlerts(state, ownerFilter, refDate, daysAhead) {
    const cfg = sanitizeBillAlerts(state && state.billAlerts);
    const daysBefore = Number.isInteger(daysAhead) && daysAhead >= 0 ? daysAhead : (cfg.daysBefore || 1);
    const ref = refDate || new Date();
    const todayISO = localDateISO(ref);
    const targetISO = addDaysISO(todayISO, daysBefore);

    const monthsToCheck = [];
    const seenMonths = new Set();
    const addMonthFromISO = (iso) => {
      const mk = String(iso || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(mk) && !seenMonths.has(mk)) {
        seenMonths.add(mk);
        monthsToCheck.push({ year: Number(mk.slice(0, 4)), month: Number(mk.slice(5, 7)) - 1 });
      }
    };
    addMonthFromISO(todayISO);
    addMonthFromISO(targetISO);
    // Cobre contas do dia 1 ou 2 do mês seguinte antecipadas para sexta-feira no final deste mês
    addMonthFromISO(addDaysISO(targetISO, 3));

    const overdue = [];
    const today = [];
    const tomorrow = [];
    const seenKeys = new Set();

    for (const ym of monthsToCheck) {
      const bills = getMonthBillsStatus(state, ym.year, ym.month, ownerFilter, ref);
      for (const b of bills) {
        if (!b || b.status === 'paid' || b.type === 'income') continue;
        const key = `${b.id}|${b.dueDateISO}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        const daysUntil = diffDaysISO(todayISO, b.dueDateISO);
        const item = { ...b, daysUntil };
        if (daysUntil < 0) {
          overdue.push(item);
        } else if (daysUntil === 0) {
          today.push(item);
        } else if (daysUntil <= daysBefore) {
          tomorrow.push(item);
        }
      }
    }

    const soon = tomorrow.concat(today);
    const all = tomorrow.concat(today, overdue);
    const totalCents = all.reduce((s, b) => s + (b.effectiveAmountCents || 0), 0);
    return {
      todayISO,
      targetISO,
      daysBefore,
      overdue,
      today,
      tomorrow,
      soon,
      all,
      totalCents
    };
  }

  function sanitizeBillCoreFields(raw, validExpenseIds, validIncomeIds, validOwners) {
    if (!raw || typeof raw !== 'object') return null;
    if (!Number.isInteger(raw.amountCents) || raw.amountCents <= 0 || raw.amountCents > MAX_AMOUNT_CENTS) return null;
    const dueRule = raw.dueRule === 'business_day' ? 'business_day' : 'fixed';
    const maxDay = dueRule === 'business_day' ? 23 : 31;
    const dueDay = Number(raw.dueDay);
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > maxDay) return null;
    const type = raw.type === 'income' ? 'income' : 'expense';
    const validCats = type === 'income' ? validIncomeIds : validExpenseIds;
    const fallbackCat = type === 'income' ? 'salario' : 'casa';
    return {
      type,
      name: String(raw.name || 'Conta').trim().slice(0, 80) || 'Conta',
      amountCents: raw.amountCents,
      dueRule,
      dueDay,
      category: validCats.has(raw.category) ? raw.category : fallbackCat,
      owner: validOwners.has(raw.owner) ? raw.owner : 'casal',
      variableAmount: Boolean(raw.variableAmount)
    };
  }

  function sanitizeBills(rawBills, customCategories) {
    if (!Array.isArray(rawBills)) return [];
    const customExpense = (Array.isArray(customCategories) ? customCategories : [])
      .filter((c) => c && c.type === 'expense')
      .map((c) => c.id);
    const customIncome = (Array.isArray(customCategories) ? customCategories : [])
      .filter((c) => c && c.type === 'income')
      .map((c) => c.id);
    const validExpenseIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id).concat(customExpense));
    const validIncomeIds = new Set(INCOME_CATEGORIES.map((c) => c.id).concat(customIncome));
    const validOwners = new Set(OWNERS.map((o) => o.id));
    const safe = [];
    for (const b of rawBills) {
      const fields = sanitizeBillCoreFields(b, validExpenseIds, validIncomeIds, validOwners);
      if (!fields) continue;
      const startMonth = typeof b.startMonth === 'string' && /^\d{4}-\d{2}$/.test(b.startMonth) ? b.startMonth : '';
      const recurring = startMonth ? b.recurring !== false : true;
      const rawEnd = typeof b.endMonth === 'string' && /^\d{4}-\d{2}$/.test(b.endMonth) ? b.endMonth : '';
      const endMonth = recurring && rawEnd && (!startMonth || rawEnd >= startMonth) ? rawEnd : '';
      const rec = {
        id: typeof b.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(b.id)
          ? b.id
          : 'bill_' + Math.random().toString(36).slice(2, 10),
        ...fields,
        startMonth,
        recurring,
        endMonth,
        active: b.active !== false,
        createdAt: Number.isFinite(b.createdAt) ? b.createdAt : Date.now()
      };
      if (b.revisions && typeof b.revisions === 'object' && !Array.isArray(b.revisions)) {
        const cleanRev = {};
        for (const mk of Object.keys(b.revisions)) {
          if (!/^\d{4}-\d{2}$/.test(mk)) continue;
          const revFields = sanitizeBillCoreFields(b.revisions[mk], validExpenseIds, validIncomeIds, validOwners);
          if (revFields) cleanRev[mk] = revFields;
        }
        if (Object.keys(cleanRev).length) rec.revisions = cleanRev;
      }
      safe.push(rec);
    }
    return safe;
  }

  function sanitizeBillPayments(rawPayments) {
    const out = {};
    if (!rawPayments || typeof rawPayments !== 'object' || Array.isArray(rawPayments)) return out;
    for (const mk of Object.keys(rawPayments)) {
      if (!/^\d{4}-\d{2}$/.test(mk)) continue;
      const monthObj = rawPayments[mk];
      if (!monthObj || typeof monthObj !== 'object' || Array.isArray(monthObj)) continue;
      const safeMonth = {};
      for (const billId of Object.keys(monthObj)) {
        if (!/^[a-zA-Z0-9_-]{3,64}$/.test(billId)) continue;
        const p = monthObj[billId];
        if (!p || typeof p !== 'object') continue;
        if (!Number.isInteger(p.amountCents) || p.amountCents <= 0 || p.amountCents > MAX_AMOUNT_CENTS) continue;
        if (!isValidDateISO(p.date)) continue;
        safeMonth[billId] = {
          txId: typeof p.txId === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(p.txId) ? p.txId : '',
          amountCents: p.amountCents,
          date: p.date
        };
      }
      if (Object.keys(safeMonth).length) out[mk] = safeMonth;
    }
    return out;
  }

  function sanitizeBudgets(rawBudgets, customCategories) {
    const out = {};
    if (!rawBudgets || typeof rawBudgets !== 'object' || Array.isArray(rawBudgets)) return out;
    const customExpense = (Array.isArray(customCategories) ? customCategories : [])
      .filter((c) => c && c.type === 'expense')
      .map((c) => c.id);
    const validCatIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id).concat(customExpense));
    for (const catId of Object.keys(rawBudgets)) {
      if (!validCatIds.has(catId)) continue;
      const val = rawBudgets[catId];
      if (Number.isInteger(val) && val > 0 && val <= MAX_AMOUNT_CENTS) {
        out[catId] = val;
      } else if (val && typeof val === 'object' && !Array.isArray(val)) {
        const monthMap = {};
        for (const mk of Object.keys(val)) {
          if (/^\d{4}-\d{2}$/.test(mk) && Number.isInteger(val[mk]) && val[mk] >= 0 && val[mk] <= MAX_AMOUNT_CENTS) {
            monthMap[mk] = val[mk];
          }
        }
        if (Object.keys(monthMap).length) out[catId] = monthMap;
      }
    }
    return out;
  }

  function sanitizeGoals(rawGoals) {
    if (!Array.isArray(rawGoals)) return [];
    const validOwners = new Set(OWNERS.map((o) => o.id));
    const safe = [];
    for (const g of rawGoals) {
      if (!g || typeof g !== 'object') continue;
      if (!Number.isInteger(g.targetCents) || g.targetCents <= 0 || g.targetCents > MAX_AMOUNT_CENTS) continue;
      if (!isValidDateISO(g.targetDate)) continue;
      const initialCents = Number.isInteger(g.initialCents) && g.initialCents >= 0 && g.initialCents <= MAX_AMOUNT_CENTS
        ? g.initialCents
        : 0;
      const safeHistory = [];
      for (const h of Array.isArray(g.history) ? g.history : []) {
        if (!h || typeof h !== 'object') continue;
        if (h.type !== 'deposit' && h.type !== 'withdraw') continue;
        if (!Number.isInteger(h.amountCents) || h.amountCents <= 0 || h.amountCents > MAX_AMOUNT_CENTS) continue;
        if (!isValidDateISO(h.date)) continue;
        safeHistory.push({
          id: typeof h.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(h.id)
            ? h.id
            : 'gh_' + Math.random().toString(36).slice(2, 10),
          type: h.type,
          amountCents: h.amountCents,
          date: h.date,
          createdAt: Number.isFinite(h.createdAt) ? h.createdAt : Date.now()
        });
      }
      safe.push({
        id: typeof g.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(g.id)
          ? g.id
          : 'goal_' + Math.random().toString(36).slice(2, 10),
        name: String(g.name || 'Meta').trim().slice(0, 80) || 'Meta',
        targetCents: g.targetCents,
        initialCents,
        targetDate: g.targetDate,
        owner: validOwners.has(g.owner) ? g.owner : 'casal',
        history: safeHistory,
        createdAt: Number.isFinite(g.createdAt) ? g.createdAt : Date.now()
      });
    }
    return safe;
  }

  function sanitizeInvestments(rawInvestments) {
    if (!Array.isArray(rawInvestments)) return [];
    const validOwners = new Set(OWNERS.map((o) => o.id));
    const validTypes = new Set(INVESTMENT_TYPES.map((t) => t.id));
    const safe = [];
    for (const inv of rawInvestments) {
      if (!inv || typeof inv !== 'object') continue;
      if (!Number.isInteger(inv.amountCents) || inv.amountCents <= 0 || inv.amountCents > MAX_AMOUNT_CENTS) continue;
      if (!Number.isInteger(inv.investedCents) || inv.investedCents <= 0 || inv.investedCents > MAX_AMOUNT_CENTS) continue;
      const targetCents = Number.isInteger(inv.targetCents) && inv.targetCents > 0 && inv.targetCents <= MAX_AMOUNT_CENTS
        ? inv.targetCents
        : 0;
      const history = [];
      if (Array.isArray(inv.history)) {
        const seenDates = new Map();
        for (const h of inv.history.slice(-120)) {
          if (!h || typeof h !== 'object' || !isValidDateISO(h.date)) continue;
          const hAmt = Number.isInteger(h.amountCents) && h.amountCents >= 0 && h.amountCents <= MAX_AMOUNT_CENTS ? h.amountCents : null;
          const hInv = Number.isInteger(h.investedCents) && h.investedCents >= 0 && h.investedCents <= MAX_AMOUNT_CENTS ? h.investedCents : hAmt;
          if (hAmt === null) continue;
          seenDates.set(h.date, { date: h.date, investedCents: hInv, amountCents: hAmt });
        }
        Array.from(seenDates.values())
          .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
          .forEach((p) => history.push(p));
      }
      const contributions = [];
      if (Array.isArray(inv.contributions)) {
        for (const c of inv.contributions.slice(-200)) {
          if (!c || typeof c !== 'object' || !isValidDateISO(c.date)) continue;
          if (!Number.isInteger(c.amountCents) || c.amountCents <= 0 || c.amountCents > MAX_AMOUNT_CENTS) continue;
          contributions.push({
            id: typeof c.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(c.id)
              ? c.id
              : 'invc_' + Math.random().toString(36).slice(2, 10),
            type: c.type === 'withdraw' ? 'withdraw' : 'deposit',
            amountCents: c.amountCents,
            date: c.date,
            note: String(c.note || '').trim().slice(0, 80),
            createdAt: Number.isFinite(c.createdAt) ? c.createdAt : Date.now()
          });
        }
      }
      const cleanInv = {
        id: typeof inv.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(inv.id)
          ? inv.id
          : 'inv_' + Math.random().toString(36).slice(2, 10),
        name: String(inv.name || 'Investimento').trim().slice(0, 80) || 'Investimento',
        type: validTypes.has(inv.type) ? inv.type : 'outro',
        institution: String(inv.institution || '').trim().slice(0, 80),
        investedCents: inv.investedCents,
        amountCents: inv.amountCents,
        targetCents,
        owner: validOwners.has(inv.owner) ? inv.owner : 'casal',
        createdAt: Number.isFinite(inv.createdAt) ? inv.createdAt : Date.now()
      };
      if (history.length) cleanInv.history = history;
      if (contributions.length) cleanInv.contributions = contributions;
      const ticker = normalizeTicker(inv.ticker);
      if (ticker) cleanInv.ticker = ticker;
      const qtyNum = Number(inv.quantity);
      if (Number.isFinite(qtyNum) && qtyNum > 0 && qtyNum <= 1000000000) {
        cleanInv.quantity = Math.round(qtyNum * 100000000) / 100000000;
      }
      if (Number.isInteger(inv.quotePriceCents) && inv.quotePriceCents > 0 && inv.quotePriceCents <= MAX_AMOUNT_CENTS) {
        cleanInv.quotePriceCents = inv.quotePriceCents;
      }
      if (inv.quoteChangePct !== null && inv.quoteChangePct !== undefined && Number.isFinite(Number(inv.quoteChangePct))) {
        const pct = Number(inv.quoteChangePct);
        if (pct >= -1000 && pct <= 100000) {
          cleanInv.quoteChangePct = Math.round(pct * 100) / 100;
        }
      }
      if (typeof inv.quoteUpdatedAt === 'string' && inv.quoteUpdatedAt.trim()) {
        cleanInv.quoteUpdatedAt = inv.quoteUpdatedAt.trim().slice(0, 40);
      }
      if (typeof inv.quoteSource === 'string' && inv.quoteSource.trim()) {
        cleanInv.quoteSource = inv.quoteSource.trim().slice(0, 40);
      }
      safe.push(cleanInv);
    }
    return safe;
  }

  function sanitizeInvestmentSimulations(rawList) {
    if (!Array.isArray(rawList)) return [];
    const validProducts = new Set(INVESTMENT_SIM_PRODUCT_IDS);
    const validTaxKinds = new Set(['regressive', 'exempt', 'profit15', 'profit20']);
    const safe = [];
    const seenIds = new Set();
    for (const sim of rawList) {
      if (!sim || typeof sim !== 'object') continue;
      if (!isValidDateISO(sim.endDate)) continue;
      const productId = validProducts.has(sim.productId) ? sim.productId : 'outro';
      const initialCents = Number.isInteger(sim.initialCents) && sim.initialCents >= 0 && sim.initialCents <= MAX_AMOUNT_CENTS
        ? sim.initialCents
        : 0;
      const monthlyCents = Number.isInteger(sim.monthlyCents) && sim.monthlyCents >= 0 && sim.monthlyCents <= MAX_AMOUNT_CENTS
        ? sim.monthlyCents
        : 0;
      const targetCents = Number.isInteger(sim.targetCents) && sim.targetCents >= 0 && sim.targetCents <= MAX_AMOUNT_CENTS
        ? sim.targetCents
        : 0;
      let earlyRedemption = Boolean(sim.earlyRedemption);
      let redemptionDate = '';
      if (earlyRedemption && isValidDateISO(sim.redemptionDate) && sim.redemptionDate < sim.endDate) {
        redemptionDate = sim.redemptionDate;
      } else if (earlyRedemption) {
        earlyRedemption = false;
      }
      const rateOr = (value, fallback) => {
        const n = Number(value);
        return Number.isFinite(n) && n >= -100 && n <= 10000 ? Math.round(n * 10000) / 10000 : fallback;
      };
      const feeAnnual = Number(sim.feeAnnual);
      const quantity = Number(sim.quantity);
      const ticker = normalizeTicker(sim.ticker);
      const id = typeof sim.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(sim.id)
        ? sim.id
        : 'sim_' + Math.random().toString(36).slice(2, 10);
      if (seenIds.has(id)) continue;
      seenIds.add(id);
      safe.push({
        id,
        name: String(sim.name || 'Simulação').trim().slice(0, 80) || 'Simulação',
        productId,
        initialCents,
        monthlyCents,
        targetCents,
        endDate: sim.endDate,
        earlyRedemption,
        redemptionDate,
        selicAnnual: rateOr(sim.selicAnnual, 0),
        cdiAnnual: rateOr(sim.cdiAnnual, 0),
        cdiPercent: rateOr(sim.cdiPercent, 0),
        fixedAnnual: rateOr(sim.fixedAnnual, 0),
        realAnnual: rateOr(sim.realAnnual, 0),
        inflationAnnual: rateOr(sim.inflationAnnual, 0),
        variableAnnual: rateOr(sim.variableAnnual, 0),
        feeAnnual: Number.isFinite(feeAnnual) && feeAnnual >= 0 && feeAnnual <= 10000 ? Math.round(feeAnnual * 10000) / 10000 : 0,
        taxKind: validTaxKinds.has(sim.taxKind) ? sim.taxKind : 'regressive',
        ticker: ticker ? ticker.slice(0, 20) : '',
        quantity: Number.isFinite(quantity) && quantity >= 0 && quantity <= 1000000000 ? Math.round(quantity * 100000000) / 100000000 : 0,
        createdAt: Number.isFinite(sim.createdAt) ? sim.createdAt : Date.now(),
        updatedAt: Number.isFinite(sim.updatedAt) ? sim.updatedAt : (Number.isFinite(sim.createdAt) ? sim.createdAt : Date.now())
      });
      if (safe.length >= 100) break;
    }
    return safe;
  }

  function sanitizePurchases(rawList) {
    if (!Array.isArray(rawList)) return [];
    const safe = [];
    for (const p of rawList) {
      if (!p || typeof p !== 'object') continue;
      const dateStr = String(p.date || p.createdAt || '').slice(0, 10);
      if (!isValidDateISO(dateStr)) continue;
      let totalNum = typeof p.total === 'number' ? p.total : Number(String(p.total || 0).replace(',', '.'));
      if (!Number.isFinite(totalNum) || totalNum < 0 || totalNum > 1000000) totalNum = 0;
      totalNum = Math.round(totalNum * 100) / 100;
      const items = Array.isArray(p.items) ? p.items.slice(0, 300).map((it) => ({
        name: String((it && (it.alias || it.name || it.rawName)) || 'Item').slice(0, 120),
        quantity: Number(it && it.quantity) > 0 ? Number(it.quantity) : 1,
        unit: String((it && it.unit) || 'UN').slice(0, 12),
        unitPrice: Math.round((Number(it && it.unitPrice) || 0) * 100) / 100,
        totalPrice: Math.round((Number(it && (it.totalPrice !== undefined ? it.totalPrice : it.price)) || 0) * 100) / 100
      })) : [];
      const rec = {
        id: typeof p.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(p.id)
          ? p.id
          : 'nfe_' + Math.random().toString(36).slice(2, 10),
        marketName: String(p.marketName || 'Supermercado').trim().slice(0, 100) || 'Supermercado',
        date: dateStr,
        monthKey: dateStr.slice(0, 7),
        total: totalNum,
        paymentMethod: String(p.paymentMethod || 'va').toLowerCase().slice(0, 20),
        nfeKey: String(p.nfeKey || p.accessKey || '').replace(/\D/g, '').slice(0, 44),
        nfeUrl: String(p.nfeUrl || p.rawUrl || '').slice(0, 600),
        cnpj: String(p.cnpj || '').slice(0, 24),
        notes: String(p.notes || '').slice(0, 300),
        items,
        createdAt: String(p.createdAt || new Date().toISOString())
      };
      if (typeof p.category === 'string' && p.category.trim()) {
        rec.category = p.category.trim().slice(0, 40);
      }
      if (p.splitPayment && typeof p.splitPayment === 'object' && p.splitPayment.enabled) {
        rec.splitPayment = {
          enabled: true,
          method1: String(p.splitPayment.method1 || rec.paymentMethod).toLowerCase(),
          amount1: Math.round((Number(p.splitPayment.amount1) || 0) * 100) / 100,
          method2: String(p.splitPayment.method2 || 'credito').toLowerCase(),
          amount2: Math.round((Number(p.splitPayment.amount2) || 0) * 100) / 100
        };
      }
      if (Array.isArray(p.payments) && p.payments.length > 1) {
        rec.payments = p.payments.slice(0, 4).map((x) => ({
          method: String((x && x.method) || 'va').toLowerCase(),
          amount: Math.round((Number(x && x.amount) || 0) * 100) / 100
        }));
      }
      safe.push(rec);
    }
    return safe;
  }

  function sanitizeBenefits(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = {};
    if (Number.isFinite(Number(raw.vaFixedAmount)) && Number(raw.vaFixedAmount) >= 0) {
      out.vaFixedAmount = Math.round(Number(raw.vaFixedAmount) * 100) / 100;
    }
    if (Number.isFinite(Number(raw.vrDailyAmount)) && Number(raw.vrDailyAmount) >= 0) {
      out.vrDailyAmount = Math.round(Number(raw.vrDailyAmount) * 100) / 100;
    }
    if (typeof raw.city === 'string') out.city = raw.city.slice(0, 60);
    if (raw.monthlyDays && typeof raw.monthlyDays === 'object') {
      out.monthlyDays = {};
      for (const mk of Object.keys(raw.monthlyDays)) {
        if (/^\d{4}-\d{2}$/.test(mk) && Number.isFinite(Number(raw.monthlyDays[mk]))) {
          out.monthlyDays[mk] = Math.max(0, Math.min(31, Math.round(Number(raw.monthlyDays[mk]))));
        }
      }
    }
    if (raw.monthlyCreditDates && typeof raw.monthlyCreditDates === 'object') {
      out.monthlyCreditDates = {};
      for (const mk of Object.keys(raw.monthlyCreditDates)) {
        if (/^\d{4}-\d{2}$/.test(mk) && isValidDateISO(raw.monthlyCreditDates[mk])) {
          out.monthlyCreditDates[mk] = raw.monthlyCreditDates[mk];
        }
      }
    }
    if (raw.monthlyEndingBalances && typeof raw.monthlyEndingBalances === 'object') {
      out.monthlyEndingBalances = {};
      for (const mk of Object.keys(raw.monthlyEndingBalances)) {
        const eb = raw.monthlyEndingBalances[mk];
        if (/^\d{4}-\d{2}$/.test(mk) && eb && typeof eb === 'object') {
          out.monthlyEndingBalances[mk] = {};
          if (eb.vaEndingBalance !== undefined) out.monthlyEndingBalances[mk].vaEndingBalance = Math.round(Number(eb.vaEndingBalance) * 100) / 100;
          if (eb.vrEndingBalance !== undefined) out.monthlyEndingBalances[mk].vrEndingBalance = Math.round(Number(eb.vrEndingBalance) * 100) / 100;
        }
      }
    }
    if (raw.monthlyVaAmounts && typeof raw.monthlyVaAmounts === 'object') {
      out.monthlyVaAmounts = {};
      for (const mk of Object.keys(raw.monthlyVaAmounts)) {
        const val = Number(raw.monthlyVaAmounts[mk]);
        if (/^\d{4}-\d{2}$/.test(mk) && Number.isFinite(val) && val >= 0) {
          out.monthlyVaAmounts[mk] = Math.round(val * 100) / 100;
        }
      }
    }
    if (raw.monthlyRolloverOverrides && typeof raw.monthlyRolloverOverrides === 'object') {
      out.monthlyRolloverOverrides = {};
      for (const mk of Object.keys(raw.monthlyRolloverOverrides)) {
        const ov = raw.monthlyRolloverOverrides[mk];
        if (/^\d{4}-\d{2}$/.test(mk) && ov && typeof ov === 'object') {
          out.monthlyRolloverOverrides[mk] = {};
          if (ov.vaRollover !== undefined) out.monthlyRolloverOverrides[mk].vaRollover = Math.round(Number(ov.vaRollover) * 100) / 100;
          if (ov.vrRollover !== undefined) out.monthlyRolloverOverrides[mk].vrRollover = Math.round(Number(ov.vrRollover) * 100) / 100;
          if (ov.manual) out.monthlyRolloverOverrides[mk].manual = true;
        }
      }
    }
    return Object.keys(out).length ? out : null;
  }

  function sanitizeFaturas(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
    const out = {
      profile: { meta: 3000, selic: 13.75, cambio: 5.55, milhas: 2.2, milhaVal: 0.03 },
      useMiles: raw.useMiles !== false,
      useBudget: raw.useBudget !== false,
      extraItems: [],
      simItems: [],
      deletedSimKeys: {},
      deletedExtraKeys: {},
      overrides: {},
      monthStatus: {},
      purchHist: [],
      userCategories: [],
      userCatRules: [],
      itemCatMap: {},
      itemNotes: {},
      categoryEdits: {}
    };
    if (raw.profile && typeof raw.profile === 'object') {
      ['meta', 'selic', 'cambio', 'milhas', 'milhaVal'].forEach((k) => {
        const n = Number(raw.profile[k]);
        if (Number.isFinite(n) && n >= 0) out.profile[k] = round2(n);
      });
    }
    if (Array.isArray(raw.extraItems)) {
      for (const it of raw.extraItems.slice(0, 2000)) {
        if (!it || typeof it !== 'object' || !it.desc) continue;
        out.extraItems.push({
          desc: String(it.desc).slice(0, 120),
          val: round2(it.val),
          de: Number.isFinite(Number(it.de)) ? Number(it.de) : 1,
          ate: Number.isFinite(Number(it.ate)) ? Number(it.ate) : 1,
          tag: typeof it.tag === 'string' ? it.tag.slice(0, 24) : 'extra',
          isExtra: true
        });
      }
    }
    const normFatDesc = (s) => String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (raw.deletedSimKeys && typeof raw.deletedSimKeys === 'object' && !Array.isArray(raw.deletedSimKeys)) {
      for (const k of Object.keys(raw.deletedSimKeys).slice(0, 1000)) {
        if (k && raw.deletedSimKeys[k]) out.deletedSimKeys[String(k).slice(0, 180)] = Number(raw.deletedSimKeys[k]) || 1;
      }
    }
    if (raw.deletedExtraKeys && typeof raw.deletedExtraKeys === 'object' && !Array.isArray(raw.deletedExtraKeys)) {
      for (const k of Object.keys(raw.deletedExtraKeys).slice(0, 1000)) {
        if (k && raw.deletedExtraKeys[k]) out.deletedExtraKeys[String(k).slice(0, 180)] = Number(raw.deletedExtraKeys[k]) || 1;
      }
    }
    if (Array.isArray(raw.simItems)) {
      const seenSim = new Set();
      for (const it of raw.simItems.slice(0, 500)) {
        if (!it || typeof it !== 'object' || !it.d) continue;
        const dStr = String(it.d).slice(0, 120);
        const vNum = round2(it.v);
        const deNum = Number.isFinite(Number(it.de)) ? Number(it.de) : 1;
        const ateNum = Number.isFinite(Number(it.ate)) ? Number(it.ate) : 1;
        const grpStr = String(it.group || '').slice(0, 80);
        const nd = normFatDesc(dStr);
        const ng = normFatDesc(grpStr || dStr);
        const exactKey = `${nd}|${vNum}|${deNum}|${ateNum}`;
        const looseKey = `${nd}|${vNum}`;
        const grpKey = ng ? `grp:${ng}` : '';
        if (out.deletedSimKeys[exactKey] || out.deletedSimKeys[looseKey] || (grpKey && out.deletedSimKeys[grpKey])) continue;
        if (seenSim.has(exactKey)) continue;
        seenSim.add(exactKey);
        out.simItems.push({
          d: dStr,
          v: vNum,
          de: deNum,
          ate: ateNum,
          group: grpStr,
          tag: 'sim'
        });
      }
    }
    if (raw.overrides && typeof raw.overrides === 'object' && !Array.isArray(raw.overrides)) {
      for (const k of Object.keys(raw.overrides)) {
        const v = Number(raw.overrides[k]);
        if (Number.isFinite(v)) out.overrides[String(k).slice(0, 160)] = round2(v);
      }
    }
    if (raw.monthStatus && typeof raw.monthStatus === 'object' && !Array.isArray(raw.monthStatus)) {
      for (const k of Object.keys(raw.monthStatus)) {
        const st = String(raw.monthStatus[k] || '');
        if (/^\d{1,3}$/.test(k) && (st === 'paga' || st === 'fechada' || st === 'aberta')) {
          out.monthStatus[k] = st;
        }
      }
    }
    if (Array.isArray(raw.purchHist)) {
      for (const h of raw.purchHist.slice(0, 400)) {
        if (h && typeof h === 'object' && h.name) out.purchHist.push(h);
      }
    }
    if (Array.isArray(raw.userCategories)) {
      for (const c of raw.userCategories.slice(0, 60)) {
        const lbl = c && (c.label || c.name);
        if (c && typeof c === 'object' && c.id && lbl) {
          out.userCategories.push({
            id: String(c.id).slice(0, 40),
            name: String(lbl).slice(0, 40),
            label: String(lbl).slice(0, 40),
            color: String(c.color || '#B5542E').slice(0, 16),
            emoji: String(c.emoji || '🏷️').slice(0, 8)
          });
        }
      }
    }
    if (Array.isArray(raw.userCatRules)) {
      for (const r of raw.userCatRules.slice(0, 200)) {
        if (r && typeof r === 'object' && r.match && r.cat) {
          out.userCatRules.push({ match: String(r.match).slice(0, 80), cat: String(r.cat).slice(0, 40) });
        }
      }
    }
    if (raw.itemCatMap && typeof raw.itemCatMap === 'object' && !Array.isArray(raw.itemCatMap)) {
      for (const k of Object.keys(raw.itemCatMap)) {
        out.itemCatMap[String(k).slice(0, 160)] = String(raw.itemCatMap[k]).slice(0, 40);
      }
    }
    if (raw.itemNotes && typeof raw.itemNotes === 'object' && !Array.isArray(raw.itemNotes)) {
      for (const k of Object.keys(raw.itemNotes)) {
        out.itemNotes[String(k).slice(0, 180)] = String(raw.itemNotes[k]).slice(0, 240);
      }
    }
    if (raw.categoryEdits && typeof raw.categoryEdits === 'object' && !Array.isArray(raw.categoryEdits)) {
      const validIds = new Set(['alim', 'moda', 'saude', 'casa', 'servicos', 'pets', 'transp', 'compras', 'invest', 'outros']);
      for (const id of Object.keys(raw.categoryEdits)) {
        if (!validIds.has(id)) continue;
        const e = raw.categoryEdits[id];
        if (!e || typeof e !== 'object') continue;
        const entry = {};
        if (e.label || e.name) entry.label = String(e.label || e.name).slice(0, 80);
        if (e.emoji) entry.emoji = String(e.emoji).slice(0, 8);
        if (e.color) entry.color = String(e.color).slice(0, 16);
        if (Object.keys(entry).length) out.categoryEdits[id] = entry;
      }
    }
    return out;
  }

  function sanitizeScarletFisio(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
    const out = {
      origem: 'App Fisio (Scarlet)',
      atualizadoEm: typeof raw.atualizadoEm === 'string' ? raw.atualizadoEm.slice(0, 40) : '',
      ganhosPorMes: {},
      totalHistoricoRecebido: round2(raw.totalHistoricoRecebido),
      mesAtualTotal: round2(raw.mesAtualTotal),
      mesAtualPrevisto: round2(raw.mesAtualPrevisto),
      ganhoPossivelMes: round2(raw.ganhoPossivelMes),
      capacidadeMensalRecorrente: round2(raw.capacidadeMensalRecorrente),
      projecaoMensalRecorrente: round2(raw.projecaoMensalRecorrente),
      pacientesAtivos: Math.max(0, parseInt(raw.pacientesAtivos, 10) || 0),
      totalAtendimentosRegistrados: Math.max(0, parseInt(raw.totalAtendimentosRegistrados, 10) || 0)
    };
    if (raw.ganhosPorMes && typeof raw.ganhosPorMes === 'object' && !Array.isArray(raw.ganhosPorMes)) {
      for (const ym of Object.keys(raw.ganhosPorMes)) {
        const g = raw.ganhosPorMes[ym];
        if (!/^\d{4}-\d{2}$/.test(ym) || !g || typeof g !== 'object') continue;
        out.ganhosPorMes[ym] = {
          realizado: round2(g.realizado),
          aReceber: round2(g.aReceber),
          previsto: round2(g.previsto),
          sessoes: Math.max(0, parseInt(g.sessoes, 10) || 0),
          total: round2(g.total),
          ganhoPossivel: round2(g.ganhoPossivel)
        };
      }
    }
    return out;
  }

  function validateBackupPayload(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return { ok: false, error: 'Cole o texto do backup antes de restaurar.' };
    }
    if (rawText.length > MAX_BACKUP_BYTES) {
      return { ok: false, error: 'Arquivo de backup muito grande (máximo 2 MB).' };
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, error: 'Texto inválido: não é um JSON válido.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Estrutura de backup inválida.' };
    }

    const clean = stripProto(parsed);
    if (!Array.isArray(clean.transactions)) {
      return { ok: false, error: 'Backup inválido: lista de lançamentos ausente.' };
    }

    const customCategories = sanitizeCustomCategories(clean.customCategories);
    const customExpenseIds = customCategories.filter((c) => c.type === 'expense').map((c) => c.id);
    const customIncomeIds = customCategories.filter((c) => c.type === 'income').map((c) => c.id);
    const validExpenseIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id).concat(customExpenseIds));
    const validIncomeIds = new Set(INCOME_CATEGORIES.map((c) => c.id).concat(customIncomeIds));
    const validOwners = new Set(OWNERS.map((o) => o.id));
    const validMethods = new Set(PAYMENT_METHODS_TX.map((m) => m.id));
    const safeTransactions = [];

    for (const tx of clean.transactions) {
      if (!tx || typeof tx !== 'object') return { ok: false, error: 'Lançamento inválido no backup.' };
      if (tx.type !== 'income' && tx.type !== 'expense') {
        return { ok: false, error: 'Tipo de lançamento inválido no backup.' };
      }
      if (!Number.isInteger(tx.amountCents) || tx.amountCents <= 0 || tx.amountCents > MAX_AMOUNT_CENTS) {
        return { ok: false, error: 'Valor inválido encontrado no backup.' };
      }
      if (!isValidDateISO(tx.date)) {
        return { ok: false, error: 'Data inválida encontrada no backup.' };
      }
      const allowedCats = tx.type === 'income' ? validIncomeIds : validExpenseIds;
      const category = allowedCats.has(tx.category)
        ? tx.category
        : (tx.type === 'income' ? 'outras_rendas' : 'casa');
      const owner = validOwners.has(tx.owner) ? tx.owner : 'casal';
      const id = typeof tx.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(tx.id)
        ? tx.id
        : 'tx_' + Math.random().toString(36).slice(2, 10);

      const txObj = {
        id,
        type: tx.type,
        amountCents: tx.amountCents,
        category,
        owner,
        description: String(tx.description || '').slice(0, 120),
        date: tx.date,
        createdAt: Number.isFinite(tx.createdAt) ? tx.createdAt : Date.now()
      };
      if (typeof tx.billId === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(tx.billId)) {
        txObj.billId = tx.billId;
      }
      if (typeof tx.billMonth === 'string' && /^\d{4}-\d{2}$/.test(tx.billMonth)) {
        txObj.billMonth = tx.billMonth;
      }
      if (typeof tx.paymentMethod === 'string' && validMethods.has(tx.paymentMethod)) {
        txObj.paymentMethod = tx.paymentMethod;
      }
      if (typeof tx.spendCat === 'string' && tx.spendCat.trim()) {
        txObj.spendCat = tx.spendCat.trim().slice(0, 40);
      }
      safeTransactions.push(txObj);
    }

    const state = createEmptyState();
    state.transactions = safeTransactions;
    state.budgets = sanitizeBudgets(clean.budgets, customCategories);
    state.goals = sanitizeGoals(clean.goals);
    state.investments = sanitizeInvestments(clean.investments);
    state.investmentSimulations = sanitizeInvestmentSimulations(clean.investmentSimulations);
    state.bills = sanitizeBills(clean.bills, customCategories);
    state.billPayments = sanitizeBillPayments(clean.billPayments);
    state.monthClosing = sanitizeMonthClosing(clean.monthClosing);
    state.billAlerts = sanitizeBillAlerts(clean.billAlerts);
    state.purchases = sanitizePurchases(clean.purchases);
    state.benefits = sanitizeBenefits(clean.benefits);
    state.faturas = sanitizeFaturas(clean.faturas);
    state.scarletFisio = sanitizeScarletFisio(clean.scarletFisio);
    state.customCategories = customCategories;
    state.categoryEdits = sanitizeCategoryEdits(clean.categoryEdits);
    state.descriptionHistory = sanitizeDescriptionHistory(clean.descriptionHistory);
    const historyEmpty = !state.descriptionHistory.expense.length && !state.descriptionHistory.income.length && !state.descriptionHistory.fatura.length;
    if (historyEmpty) {
      const sortedTx = state.transactions.slice().sort((a, b) =>
        String(b.date || '').localeCompare(String(a.date || '')) || ((b.createdAt || 0) - (a.createdAt || 0)));
      const seenHistory = { expense: new Set(), income: new Set(), fatura: new Set() };
      const pushUnique = (type, text) => {
        const cleanText = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        if (!cleanText) return;
        const key = cleanText.toLowerCase();
        if (seenHistory[type].has(key)) return;
        if (state.descriptionHistory[type].length >= 80) return;
        seenHistory[type].add(key);
        state.descriptionHistory[type].push(cleanText);
      };
      for (const tx of sortedTx) pushUnique(tx.type, tx.description);
      if (state.faturas && Array.isArray(state.faturas.extraItems)) {
        for (const it of state.faturas.extraItems) pushUnique('fatura', it && it.desc);
      }
    }
    state.updatedAt = Number.isFinite(clean.updatedAt) && clean.updatedAt > 0 ? clean.updatedAt : 0;
    if (clean.deletedPurchaseIds && typeof clean.deletedPurchaseIds === 'object' && !Array.isArray(clean.deletedPurchaseIds)) {
      state.deletedPurchaseIds = clean.deletedPurchaseIds;
    }

    return { ok: true, state };
  }

  // Importa backup exportado do Maracaju 88 (comprasRegistros, settings.benefits e túmulos) sem apagar dados do Finanças
  function mergeMaracajuBackupPayload(currentState, rawTextOrObj) {
    let parsed = rawTextOrObj;
    if (typeof rawTextOrObj === 'string') {
      if (!rawTextOrObj.trim()) return { ok: false, error: 'Cole o JSON de backup do Maracaju.' };
      if (rawTextOrObj.length > MAX_BACKUP_BYTES * 2) return { ok: false, error: 'Backup excede tamanho máximo.' };
      try {
        parsed = JSON.parse(rawTextOrObj);
      } catch {
        return { ok: false, error: 'Texto inválido: não é um JSON válido.' };
      }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Estrutura de backup do Maracaju inválida.' };
    }
    const clean = stripProto(parsed);
    const incomingRaw = Array.isArray(clean.comprasRegistros)
      ? clean.comprasRegistros
      : (Array.isArray(clean.purchases) ? clean.purchases : null);
    const incomingBenefits = (clean.settings && clean.settings.benefits) || clean.benefits || null;

    if (!incomingRaw && !incomingBenefits) {
      return { ok: false, error: 'Nenhuma nota (comprasRegistros) ou configuração de VA/VR encontrada neste backup.' };
    }

    const next = JSON.parse(JSON.stringify(currentState || createEmptyState()));
    next.purchases = Array.isArray(next.purchases) ? next.purchases : [];
    next.deletedPurchaseIds = next.deletedPurchaseIds && typeof next.deletedPurchaseIds === 'object' ? next.deletedPurchaseIds : {};

    const maracajuDeleted = clean.deletedIds && clean.deletedIds.comprasRegistros;
    if (maracajuDeleted && typeof maracajuDeleted === 'object') {
      Object.assign(next.deletedPurchaseIds, maracajuDeleted);
    }

    const sanitizedIncoming = sanitizePurchases(incomingRaw || []);
    let addedCount = 0;
    for (const p of sanitizedIncoming) {
      if (next.deletedPurchaseIds[p.id]) continue;
      const exists = next.purchases.some((cur) =>
        cur.id === p.id || (p.nfeKey && cur.nfeKey === p.nfeKey) ||
        (cur.marketName.toLowerCase() === p.marketName.toLowerCase() && cur.date === p.date && Math.abs(cur.total - p.total) < 0.05)
      );
      if (!exists) {
        next.purchases.push(p);
        addedCount++;
      }
    }
    next.purchases.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    const safeBen = sanitizeBenefits(incomingBenefits);
    if (safeBen) {
      next.benefits = {
        ...(next.benefits || {}),
        ...safeBen,
        monthlyDays: { ...((next.benefits && next.benefits.monthlyDays) || {}), ...(safeBen.monthlyDays || {}) },
        monthlyVaAmounts: { ...((next.benefits && next.benefits.monthlyVaAmounts) || {}), ...(safeBen.monthlyVaAmounts || {}) },
        monthlyCreditDates: { ...((next.benefits && next.benefits.monthlyCreditDates) || {}), ...(safeBen.monthlyCreditDates || {}) },
        monthlyEndingBalances: { ...((next.benefits && next.benefits.monthlyEndingBalances) || {}), ...(safeBen.monthlyEndingBalances || {}) },
        monthlyRolloverOverrides: { ...((next.benefits && next.benefits.monthlyRolloverOverrides) || {}), ...(safeBen.monthlyRolloverOverrides || {}) }
      };
    }

    return { ok: true, state: next, addedCount, totalPurchases: next.purchases.length };
  }

  function normalizeAppsScriptUrl(raw) {
    const cleaned = String(raw || '').replace(/[\r\n\t\s]+/g, '').trim();
    if (!cleaned) return { ok: false, url: '', reason: 'empty', error: 'Informe a URL do Apps Script.' };
    if (/\/dev(?:[/?#]|$)/i.test(cleaned)) {
      return {
        ok: false,
        url: '',
        reason: 'dev',
        error: 'Essa URL termina em /dev (modo teste). Copie a URL implantada que termina em /exec.'
      };
    }
    const m = cleaned.match(/^https:\/\/script\.google\.com\/(?:a\/macros\/[a-zA-Z0-9.-]+\/|macros\/(?:u\/\d+\/)?)s\/([a-zA-Z0-9_-]+)\/exec(?:[/?#].*)?$/i);
    if (!m) {
      return {
        ok: false,
        url: '',
        reason: 'invalid',
        error: 'URL inválida. Use o link do Apps Script (https://script.google.com/.../exec).'
      };
    }
    const url = cleaned.replace(/[?#].*$/, '').replace(/\/+$/, '');
    return { ok: true, url, id: m[1] };
  }

  function calcPearsonCorrelation(xs, ys) {
    if (!Array.isArray(xs) || !Array.isArray(ys) || xs.length !== ys.length || xs.length < 3) return null;
    const n = xs.length;
    let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let i = 0; i < n; i++) {
      const x = Number(xs[i]) || 0;
      const y = Number(ys[i]) || 0;
      sx += x; sy += y;
      sxx += x * x; syy += y * y;
      sxy += x * y;
    }
    const den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
    if (!den || !Number.isFinite(den)) return null;
    return Math.max(-1, Math.min(1, (n * sxy - sx * sy) / den));
  }

  function getGreeting(hour) {
    const h = typeof hour === 'number' ? hour : new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  const api = {
    MONTHS,
    EXPENSE_CATEGORIES,
    INCOME_CATEGORIES,
    INVESTMENT_TYPES,
    VARIABLE_INCOME_TYPES,
    OWNERS,
    PAYMENT_METHODS_TX,
    BILL_PRESETS,
    createEmptyState,
    sanitizeCustomCategories,
    sanitizeCategoryEdits,
    sanitizeDescriptionHistory,
    sanitizeInvestments,
    sanitizeInvestmentSimulations,
    getCategories,
    setHideValues,
    isHidingValues,
    stripProto,
    escapeHtml,
    parseBRL,
    formatBRL,
    isValidDateISO,
    localDateISO,
    diffDaysISO,
    addDaysISO,
    formatDateBR,
    getCategoryInfo,
    mapFaturaCategoryToExpenseId,
    getInvestmentType,
    isVariableIncomeType,
    normalizeTicker,
    inferTickerFromInvestment,
    calcReturnPct,
    applyQuoteToInvestment,
    getMonthKey,
    filterTransactions,
    MONTH_CLOSING_MODES,
    sanitizeSingleMonthClosingRule,
    sanitizeMonthClosing,
    resolveClosingRule,
    formatClosingRuleLabel,
    getPeriodBoundsForMonth,
    getActivePeriodForDate,
    calcRemainingDays,
    calcGoalMonthNetCents,
    calcInvestedMonthDetails,
    calcMonthSummary,
    calcCategoryBreakdown,
    getEffectiveBudgetCents,
    setCategoryBudgetCents,
    calcBudgetStatusList,
    isExpenseItemUncategorized,
    getMonthUncategorizedItems,
    calcGoalMetrics,
    filterGoals,
    getInvestmentInstitutions,
    filterInvestments,
    calcInvestmentDistribution,
    calcGoalsOverview,
    calcPatrimonyEvolution,
    getNationalBankingHolidays,
    getNthBusinessDayOfMonth,
    resolveFixedDateAnticipateWeekend,
    resolveBillDueDate,
    resolveBillForMonth,
    getMonthBillsStatus,
    sanitizeBillAlerts,
    getBillAlertRecipients,
    getUpcomingBillAlerts,
    validateBackupPayload,
    mergeMaracajuBackupPayload,
    normalizeAppsScriptUrl,
    calcPearsonCorrelation,
    getGreeting
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
