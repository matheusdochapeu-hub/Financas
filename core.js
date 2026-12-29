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
    { id: 'casa', label: 'Casa', color: '#B5542E' },
    { id: 'carro', label: 'Carro', color: '#8C3B2B' },
    { id: 'pets', label: 'Pets', color: '#C98A2B' },
    { id: 'alimentacao', label: 'Alimentação', color: '#5E7B47' },
    { id: 'lazer', label: 'Lazer', color: '#D16B38' },
    { id: 'saude', label: 'Saúde', color: '#A63A3A' },
    { id: 'investimentos', label: 'Investimentos', color: '#6E4E37' }
  ];

  const INCOME_CATEGORIES = [
    { id: 'salario_matheus', label: 'Salário (Matheus)', color: '#2E6F40' },
    { id: 'fisio_scarlet', label: 'Atendimentos Fisio (Scarlet)', color: '#4B7F52' },
    { id: 'outras_rendas', label: 'Outras Rendas', color: '#789262' }
  ];

  const OWNERS = [
    { id: 'casal', label: 'Casal' },
    { id: 'matheus', label: 'Matheus' },
    { id: 'scarlet', label: 'Scarlet' }
  ];

  const BILL_PRESETS = [
    { id: 'aluguel', name: 'Aluguel', category: 'casa', variableAmount: false },
    { id: 'energia', name: 'Energia', category: 'casa', variableAmount: true },
    { id: 'agua', name: 'Água', category: 'casa', variableAmount: true },
    { id: 'internet', name: 'Internet', category: 'casa', variableAmount: false },
    { id: 'celular', name: 'Celular', category: 'casa', variableAmount: false },
    { id: 'mei', name: 'MEI', category: 'casa', variableAmount: false },
    { id: 'gas', name: 'Gás', category: 'casa', variableAmount: true },
    { id: 'academia', name: 'Academia', category: 'saude', variableAmount: false },
    { id: 'streaming', name: 'Streaming', category: 'lazer', variableAmount: false }
  ];

  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_AMOUNT_CENTS = 100000000000; // R$ 1 bilhão
  const MS_PER_DAY = 86400000;

  function createEmptyState() {
    return {
      version: 1,
      transactions: [],
      budgets: {},
      goals: [],
      bills: [],
      billPayments: {}
    };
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

  function getCategoryInfo(type, categoryId) {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return list.find((c) => c.id === categoryId) || list[0];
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

  function calcRemainingDays(year, month, refDate) {
    const now = refDate || new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    if (year < curY || (year === curY && month < curM)) return 0;
    if (year > curY || (year === curY && month > curM)) return daysInMonth;
    return Math.max(1, daysInMonth - now.getDate() + 1);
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

  function calcMonthSummary(state, year, month, ownerFilter, refDate) {
    const list = filterTransactions(state.transactions, year, month, ownerFilter);
    let entrouCents = 0;
    let saiuCents = 0;

    for (const tx of list) {
      if (tx.type === 'income') entrouCents += tx.amountCents;
      else if (tx.type === 'expense') saiuCents += tx.amountCents;
    }

    const prefix = getMonthKey(year, month);
    const guardadoCents = calcGoalMonthNetCents(state.goals, year, month, ownerFilter);

    const monthBills = getMonthBillsStatus(state, year, month, ownerFilter, refDate);
    let aPagarCents = 0;
    for (const b of monthBills) {
      if (b.status !== 'paid') aPagarCents += b.effectiveAmountCents;
    }

    const livreCents = entrouCents - saiuCents - guardadoCents - aPagarCents;
    const remainingDays = calcRemainingDays(year, month, refDate);
    const perDayCents = remainingDays > 0 ? Math.trunc(livreCents / remainingDays) : 0;

    return {
      list,
      entrouCents,
      saiuCents,
      guardadoCents,
      aPagarCents,
      livreCents,
      remainingDays,
      perDayCents,
      isNegative: livreCents < 0
    };
  }

  function calcCategoryBreakdown(transactions) {
    const totals = new Map();
    let grandTotal = 0;
    for (const tx of transactions || []) {
      if (tx.type !== 'expense') continue;
      grandTotal += tx.amountCents;
      totals.set(tx.category, (totals.get(tx.category) || 0) + tx.amountCents);
    }

    const items = [];
    for (const cat of EXPENSE_CATEGORIES) {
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

  function calcBudgetStatusList(state, year, month, ownerFilter) {
    const list = filterTransactions(state.transactions, year, month, ownerFilter);
    const spentByCat = new Map();
    for (const tx of list) {
      if (tx.type === 'expense') {
        spentByCat.set(tx.category, (spentByCat.get(tx.category) || 0) + tx.amountCents);
      }
    }

    return EXPENSE_CATEGORIES.map((cat) => {
      const spentCents = spentByCat.get(cat.id) || 0;
      const limitCents = getEffectiveBudgetCents(state.budgets, cat.id, year, month);
      if (limitCents <= 0) {
        return {
          ...cat,
          spentCents,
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
      return { ...cat, spentCents, limitCents, pct, status, statusLabel };
    });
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

  function getMonthBillsStatus(state, year, month, ownerFilter, refDate) {
    const monthKey = getMonthKey(year, month);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = localDateISO(refDate);
    const owner = ownerFilter || 'todos';
    const paidMap = (state.billPayments && state.billPayments[monthKey]) || {};
    const list = [];

    for (const b of state.bills || []) {
      if (!b || b.active === false) continue;
      if (b.startMonth && b.startMonth > monthKey) continue;
      if (owner !== 'todos' && (b.owner || 'casal') !== owner) continue;

      const effectiveDay = Math.max(1, Math.min(daysInMonth, Number(b.dueDay) || 1));
      const dueDateISO = `${monthKey}-${String(effectiveDay).padStart(2, '0')}`;
      const payment = paidMap[b.id] || null;
      let status = 'pending';
      let statusLabel = 'A pagar';
      if (payment) {
        status = 'paid';
        statusLabel = 'Pago';
      } else if (dueDateISO < todayISO) {
        status = 'overdue';
        statusLabel = 'Atrasado';
      }

      list.push({
        ...b,
        effectiveDay,
        dueDateISO,
        payment,
        effectiveAmountCents: payment ? payment.amountCents : (b.amountCents || 0),
        status,
        statusLabel
      });
    }

    list.sort((a, b) => a.effectiveDay - b.effectiveDay || a.name.localeCompare(b.name, 'pt-BR'));
    return list;
  }

  function sanitizeBills(rawBills) {
    if (!Array.isArray(rawBills)) return [];
    const validExpenseIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id));
    const validOwners = new Set(OWNERS.map((o) => o.id));
    const safe = [];
    for (const b of rawBills) {
      if (!b || typeof b !== 'object') continue;
      if (!Number.isInteger(b.amountCents) || b.amountCents <= 0 || b.amountCents > MAX_AMOUNT_CENTS) continue;
      const dueDay = Number(b.dueDay);
      if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) continue;
      safe.push({
        id: typeof b.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(b.id)
          ? b.id
          : 'bill_' + Math.random().toString(36).slice(2, 10),
        name: String(b.name || 'Conta').trim().slice(0, 80) || 'Conta',
        amountCents: b.amountCents,
        dueDay,
        category: validExpenseIds.has(b.category) ? b.category : 'casa',
        owner: validOwners.has(b.owner) ? b.owner : 'casal',
        variableAmount: Boolean(b.variableAmount),
        startMonth: typeof b.startMonth === 'string' && /^\d{4}-\d{2}$/.test(b.startMonth) ? b.startMonth : '',
        active: b.active !== false,
        createdAt: Number.isFinite(b.createdAt) ? b.createdAt : Date.now()
      });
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

  function sanitizeBudgets(rawBudgets) {
    const out = {};
    if (!rawBudgets || typeof rawBudgets !== 'object' || Array.isArray(rawBudgets)) return out;
    const validCatIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id));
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

    const validExpenseIds = new Set(EXPENSE_CATEGORIES.map((c) => c.id));
    const validIncomeIds = new Set(INCOME_CATEGORIES.map((c) => c.id));
    const validOwners = new Set(OWNERS.map((o) => o.id));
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
      safeTransactions.push(txObj);
    }

    const state = createEmptyState();
    state.transactions = safeTransactions;
    state.budgets = sanitizeBudgets(clean.budgets);
    state.goals = sanitizeGoals(clean.goals);
    state.bills = sanitizeBills(clean.bills);
    state.billPayments = sanitizeBillPayments(clean.billPayments);

    return { ok: true, state };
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
    OWNERS,
    BILL_PRESETS,
    createEmptyState,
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
    getMonthKey,
    filterTransactions,
    calcRemainingDays,
    calcGoalMonthNetCents,
    calcMonthSummary,
    calcCategoryBreakdown,
    getEffectiveBudgetCents,
    setCategoryBudgetCents,
    calcBudgetStatusList,
    calcGoalMetrics,
    getMonthBillsStatus,
    validateBackupPayload,
    getGreeting
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
