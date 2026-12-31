'use strict';

(function (root) {
  let hideValues = false;

  function setHideValues(hidden) {
    hideValues = Boolean(hidden);
  }

  const DEFAULT_BENEFITS_CONFIG = {
    vaFixedAmount: 2050.00,
    vrDailyAmount: 65.00,
    creditBusinessDay: 4,
    city: 'São Carlos - SP',
    monthlyDays: {
      '2026-10': 17,
      '2026-11': 17
    },
    monthlyVaAmounts: {
      '2026-12': 4100.00
    },
    monthlyCreditDates: {
      '2026-10': '2026-10-06',
      '2026-11': '2026-11-06'
    },
    monthlyEndingBalances: {
      '2026-10': { vaEndingBalance: 9.84 }
    },
    monthlyRolloverOverrides: {
      '2026-11': { vaRollover: 9.84, vrRollover: 0.16 }
    }
  };

  const PAYMENT_METHODS = [
    { id: 'va', label: 'VA', color: '#235F34', bg: '#ECF7EE' },
    { id: 'vr', label: 'VR', color: '#B85218', bg: '#FFF0E4' },
    { id: 'pix', label: 'PIX', color: '#2B5B84', bg: '#EAF3FA' },
    { id: 'credito', label: 'Crédito', color: '#6E4E37', bg: '#F4ECE5' },
    { id: 'debito', label: 'Débito', color: '#3F6B5E', bg: '#EAF5F1' },
    { id: 'dinheiro', label: 'Dinheiro', color: '#5E7B47', bg: '#F0F5EC' },
    { id: 'outro', label: 'Outro', color: '#766257', bg: '#F4EFEA' }
  ];

  const KNOWN_MARKETS = {
    '45543915': 'Carrefour',
    '47508411': 'Pão de Açúcar / Extra',
    '71676316': 'Assaí Atacadista',
    '61585865': 'Atacadão',
    '50190886': 'Dia Supermercados',
    '93209765': 'St. Marche',
    '06057223': 'Mambo Supermercados',
    '43214055': 'Sonda Supermercados',
    '03007331': 'Supermercados BH',
    '16694610': 'Supermercado Savegnago',
    '00360305': 'Hipermercado Muffato',
    '75315333': 'Supermercados Condor',
    '50489095': 'Padaria e Mercearia Irmãos Araújo'
  };

  const RECOVERABLE_PURCHASES = [
    {
      id: 'nfe_padaria_araujo_50504',
      marketName: 'Padaria e Mercearia Irmãos Araújo',
      date: '2026-11-07',
      time: '10:32:35',
      monthKey: '2026-11',
      total: 71.06,
      paymentMethod: 'credito',
      nfeKey: '35261150489095000127650010000505041101032350',
      cnpj: '50.489.095/0001-27',
      nfeNumber: '50504',
      nfeSeries: '1',
      notes: 'NFC-e nº 50504 - Padaria e Mercearia Irmãos Araújo',
      items: [
        { name: 'CAFE DA MANHA', quantity: 0.442, unit: 'KG', unitPrice: 59.90, totalPrice: 26.48 },
        { name: 'SUCO MIX JARRA', quantity: 1, unit: 'UN', unitPrice: 17.90, totalPrice: 17.90 },
        { name: 'CAPPUCCINO GELADO COM CHANTILY', quantity: 1, unit: 'UN', unitPrice: 13.50, totalPrice: 13.50 },
        { name: 'CAFE DA MANHA', quantity: 0.22, unit: 'KG', unitPrice: 59.90, totalPrice: 13.18 }
      ]
    },
    {
      id: 'nfe_carrefour_161500',
      marketName: 'Carrefour',
      date: '2026-11-03',
      time: '09:41:43',
      monthKey: '2026-11',
      total: 280.66,
      paymentMethod: 'va',
      nfeKey: '35261145543915028000650110001615001748865489',
      cnpj: '45.543.915/0280-00',
      nfeNumber: '161500',
      nfeSeries: '11',
      notes: 'NFC-e Carrefour Ribeirão Preto',
      items: [
        { name: 'Açúcar Refinado Caravelas', quantity: 1, unit: 'UN', unitPrice: 3.19, totalPrice: 3.19 },
        { name: 'Chá Matte Leão Limão', quantity: 1, unit: 'UN', unitPrice: 18.29, totalPrice: 18.29 },
        { name: 'Maionese Receita Caseira', quantity: 2, unit: 'UN', unitPrice: 12.29, totalPrice: 24.58 },
        { name: 'Mel Orgânico Carrefour Bio', quantity: 1, unit: 'UN', unitPrice: 21.59, totalPrice: 21.59 },
        { name: 'Tomate Grape Carrefour Mel', quantity: 1, unit: 'UN', unitPrice: 14.89, totalPrice: 14.89 },
        { name: 'Abacaxi Pérola Carrefour', quantity: 1, unit: 'UN', unitPrice: 8.99, totalPrice: 8.99 },
        { name: 'Chá Camomila Dr Oetker', quantity: 1, unit: 'UN', unitPrice: 10.99, totalPrice: 10.99 },
        { name: 'Bebida Láctea Zero Lactose Proforce', quantity: 4, unit: 'UN', unitPrice: 8.79, totalPrice: 35.16 },
        { name: 'Bebida Láctea Zero Lactose Proforce', quantity: 4, unit: 'UN', unitPrice: 8.79, totalPrice: 35.16 },
        { name: 'Ovo Grande Branco Bulnes', quantity: 1, unit: 'UN', unitPrice: 13.29, totalPrice: 13.29 },
        { name: 'Mamão Formosa Orgânico', quantity: 1.335, unit: 'KG', unitPrice: 8.99, totalPrice: 12.00 },
        { name: 'Banana Nanica Carrefour Kg', quantity: 0.865, unit: 'KG', unitPrice: 7.49, totalPrice: 6.48 },
        { name: 'Queijo Mussarela Interfolhado', quantity: 0.29, unit: 'KG', unitPrice: 66.99, totalPrice: 19.43 },
        { name: 'Queijo Mussarela Interfolhado', quantity: 0.308, unit: 'KG', unitPrice: 66.99, totalPrice: 20.63 },
        { name: 'Esponja de Aço Bombril', quantity: 1, unit: 'UN', unitPrice: 2.79, totalPrice: 2.79 },
        { name: 'Mix de Folhas La Vita', quantity: 1, unit: 'UN', unitPrice: 12.39, totalPrice: 12.39 },
        { name: 'Bebida Láctea Zero Lactose Proforce', quantity: 4, unit: 'UN', unitPrice: 8.79, totalPrice: 35.16 },
        { name: 'Requeijão Cremoso Light', quantity: 2, unit: 'UN', unitPrice: 8.89, totalPrice: 17.78 }
      ]
    }
  ];

  const MONTH_NAMES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function parseCurrencyVal(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? round2(val) : 0;
    if (typeof val !== 'string') return 0;
    let s = val.trim().replace(/R\$\s*/gi, '').replace(/\s+/g, '');
    if (!s) return 0;
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    const n = parseFloat(s);
    return Number.isFinite(n) ? round2(n) : 0;
  }

  function formatCurrencyBRL(val) {
    if (hideValues) return 'R$ ••••';
    const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
    const sign = safe < 0 ? '-' : '';
    return sign + 'R$ ' + Math.abs(safe).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function localDateStr(d) {
    const dt = d || new Date();
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function getPurchasePayments(purchase) {
    if (!purchase) return [];
    const total = parseCurrencyVal(purchase.total || 0);
    const sp = purchase.splitPayment;
    if (sp && sp.enabled && sp.method2 && parseCurrencyVal(sp.amount2) > 0) {
      return [
        { method: String(sp.method1 || purchase.paymentMethod || 'va').toLowerCase(), amount: parseCurrencyVal(sp.amount1) },
        { method: String(sp.method2 || 'credito').toLowerCase(), amount: parseCurrencyVal(sp.amount2) }
      ];
    }
    if (Array.isArray(purchase.payments) && purchase.payments.length > 1) {
      return purchase.payments.map((x) => ({
        method: String(x.method || 'va').toLowerCase(),
        amount: parseCurrencyVal(x.amount)
      }));
    }
    return [{ method: String(purchase.paymentMethod || 'va').toLowerCase(), amount: total }];
  }

  function getPaymentMethodInfo(methodId) {
    const id = String(methodId || 'va').toLowerCase();
    return PAYMENT_METHODS.find((m) => m.id === id) || PAYMENT_METHODS[PAYMENT_METHODS.length - 1];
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

  const _benNatHolCache = new Map();
  const _benScHolCache = new Map();
  const _benDetailedHolCache = new Map();
  const _benByDateHolCache = new Map();

  function getNationalBankingHolidays(year) {
    const y = Number(year);
    if (_benNatHolCache.has(y)) return _benNatHolCache.get(y);
    const holidays = new Set();
    const add = (m, d) => holidays.add(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    add(1, 1); add(4, 21); add(5, 1); add(9, 7); add(10, 12);
    add(11, 2); add(11, 15); add(11, 20); add(12, 25);
    const easter = getEasterDate(y);
    [-47, -2, 60].forEach((off) => {
      const dt = new Date(easter.getTime());
      dt.setDate(dt.getDate() + off);
      holidays.add(localDateStr(dt));
    });
    _benNatHolCache.set(y, holidays);
    return holidays;
  }

  function getHolidaysSaoCarlos(year) {
    const y = Number(year);
    if (_benScHolCache.has(y)) return _benScHolCache.get(y);
    const holidays = new Set(getNationalBankingHolidays(y));
    const add = (m, d) => holidays.add(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    add(7, 9);
    add(8, 15);
    add(11, 4);
    _benScHolCache.set(y, holidays);
    return holidays;
  }

  // Feriados por cidade: nacionais, estaduais de SP e municipais de Ribeirão Preto e São Carlos.
  function getNationalHolidaysDetailed(year) {
    const pad = (n) => String(n).padStart(2, '0');
    const mk = (m, d) => `${year}-${pad(m)}-${pad(d)}`;
    const easter = getEasterDate(year);
    const move = (days) => localDateStr(new Date(easter.getTime() + days * 86400000));
    const list = [
      { date: mk(1, 1), name: 'Confraternização Universal', scope: 'Nacional' },
      { date: move(-48), name: 'Carnaval', scope: 'Ponto facultativo nacional' },
      { date: move(-47), name: 'Carnaval', scope: 'Ponto facultativo nacional' },
      { date: mk(4, 21), name: 'Tiradentes', scope: 'Nacional' },
      { date: mk(5, 1), name: 'Dia do Trabalho', scope: 'Nacional' },
      { date: mk(9, 7), name: 'Independência do Brasil', scope: 'Nacional' },
      { date: mk(10, 12), name: 'Nossa Senhora Aparecida', scope: 'Nacional' },
      { date: mk(11, 2), name: 'Finados', scope: 'Nacional' },
      { date: mk(11, 15), name: 'Proclamação da República', scope: 'Nacional' },
      { date: mk(11, 20), name: 'Consciência Negra', scope: 'Nacional' },
      { date: mk(12, 25), name: 'Natal', scope: 'Nacional' },
      { date: move(-2), name: 'Paixão de Cristo', scope: 'Nacional' },
      { date: move(60), name: 'Corpus Christi', scope: 'Ponto facultativo nacional' }
    ];
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }

  function getStateHolidaysDetailed(year) {
    return [{ date: `${year}-07-09`, name: 'Revolução Constitucionalista', scope: 'São Paulo' }];
  }

  function getHolidaysRibeiraoPretoDetailed(year) {
    const easter = getEasterDate(year);
    const corpus = new Date(easter.getTime() + 60 * 86400000);
    return [
      { date: `${year}-01-20`, name: 'São Sebastião', scope: 'Ribeirão Preto' },
      { date: localDateStr(corpus), name: 'Corpus Christi', scope: 'Ribeirão Preto' },
      { date: `${year}-06-19`, name: 'Aniversário de Ribeirão Preto', scope: 'Ribeirão Preto' }
    ].sort((a, b) => a.date.localeCompare(b.date));
  }

  function getHolidaysSaoCarlosDetailed(year) {
    const easter = getEasterDate(year);
    const corpus = new Date(easter.getTime() + 60 * 86400000);
    return [
      { date: localDateStr(corpus), name: 'Corpus Christi', scope: 'São Carlos' },
      { date: `${year}-08-15`, name: 'Nossa Senhora da Babilônia', scope: 'São Carlos' },
      { date: `${year}-11-04`, name: 'Aniversário de São Carlos', scope: 'São Carlos' }
    ].sort((a, b) => a.date.localeCompare(b.date));
  }

  function getHolidaysDetailed(year) {
    const y = Number(year);
    if (_benDetailedHolCache.has(y)) return _benDetailedHolCache.get(y);
    const merged = new Map();
    for (const h of [
      ...getNationalHolidaysDetailed(y),
      ...getStateHolidaysDetailed(y),
      ...getHolidaysRibeiraoPretoDetailed(y),
      ...getHolidaysSaoCarlosDetailed(y)
    ]) {
      const key = `${h.date}|${h.name}`;
      const existing = merged.get(key);
      if (!existing) {
        merged.set(key, { ...h });
      } else {
        const scopes = existing.scope.split(', ').map((s) => s.trim());
        const parts = h.scope.split(', ').map((s) => s.trim());
        for (const part of parts) {
          if (!scopes.includes(part)) scopes.push(part);
        }
        existing.scope = scopes.join(', ');
      }
    }
    const list = Array.from(merged.values()).sort((a, b) => a.date.localeCompare(b.date) || a.scope.localeCompare(b.scope));
    _benDetailedHolCache.set(y, list);
    return list;
  }

  function getHolidaysForMonth(year, monthIdx) {
    const prefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}-`;
    return getHolidaysDetailed(year).filter((h) => h.date.startsWith(prefix));
  }

  function getHolidaysByDate(year) {
    const y = Number(year);
    if (_benByDateHolCache.has(y)) return _benByDateHolCache.get(y);
    const map = {};
    for (const h of getHolidaysDetailed(y)) {
      if (!map[h.date]) map[h.date] = [];
      map[h.date].push(h);
    }
    _benByDateHolCache.set(y, map);
    return map;
  }

  function isBusinessDay(date, holidaysSet) {
    const dow = date.getDay();
    if (dow === 0 || dow === 6) return false;
    return !holidaysSet.has(localDateStr(date));
  }

  function getFourthBankingDay(year, month) {
    const holidays = getNationalBankingHolidays(year);
    let count = 0;
    for (let d = 1; d <= 31; d++) {
      const dt = new Date(year, month - 1, d);
      if (dt.getMonth() !== month - 1) break;
      if (isBusinessDay(dt, holidays)) {
        count++;
        if (count === 4) {
          const pad = (n) => String(n).padStart(2, '0');
          return { day: d, date: dt, dateString: `${year}-${pad(month)}-${pad(d)}`, formatted: `${pad(d)}/${pad(month)}/${year}` };
        }
      }
    }
    return null;
  }

  function getWorkingDaysInMonth(year, month) {
    const holidays = getHolidaysSaoCarlos(year);
    let count = 0;
    for (let d = 1; d <= 31; d++) {
      const dt = new Date(year, month - 1, d);
      if (dt.getMonth() !== month - 1) break;
      if (isBusinessDay(dt, holidays)) count++;
    }
    return count;
  }

  function getBenefitsConfig(state) {
    const base = state && state.benefits ? state.benefits : {};
    const monthlyVaAmounts = { ...DEFAULT_BENEFITS_CONFIG.monthlyVaAmounts, ...(base.monthlyVaAmounts || {}) };
    let vaFixedAmount = base.vaFixedAmount !== undefined ? Number(base.vaFixedAmount) : DEFAULT_BENEFITS_CONFIG.vaFixedAmount;
    // Se dezembro tinha sido salvo no campo global antigo (4100), preserva 4100 apenas em 2026-12 e restaura 2050 como padrão mensal.
    if (vaFixedAmount === 4100 && (!base.monthlyVaAmounts || base.monthlyVaAmounts['2026-12'] === undefined)) {
      monthlyVaAmounts['2026-12'] = 4100;
      vaFixedAmount = DEFAULT_BENEFITS_CONFIG.vaFixedAmount;
    }
    return {
      vaFixedAmount,
      vrDailyAmount: base.vrDailyAmount !== undefined ? Number(base.vrDailyAmount) : DEFAULT_BENEFITS_CONFIG.vrDailyAmount,
      creditBusinessDay: 4,
      city: base.city || DEFAULT_BENEFITS_CONFIG.city,
      monthlyDays: { ...DEFAULT_BENEFITS_CONFIG.monthlyDays, ...(base.monthlyDays || {}) },
      monthlyVaAmounts,
      monthlyCreditDates: { ...DEFAULT_BENEFITS_CONFIG.monthlyCreditDates, ...(base.monthlyCreditDates || {}) },
      monthlyEndingBalances: { ...DEFAULT_BENEFITS_CONFIG.monthlyEndingBalances, ...(base.monthlyEndingBalances || {}) },
      monthlyRolloverOverrides: { ...DEFAULT_BENEFITS_CONFIG.monthlyRolloverOverrides, ...(base.monthlyRolloverOverrides || {}) }
    };
  }

  function getBenefitCreditDate(year, month, state) {
    const cfg = getBenefitsConfig(state);
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const custom = cfg.monthlyCreditDates[key];
    if (custom && /^\d{4}-\d{2}-\d{2}$/.test(custom)) {
      const [y, m, d] = custom.split('-').map(Number);
      return { day: d, date: new Date(y, m - 1, d), dateString: custom, formatted: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}` };
    }
    return getFourthBankingDay(year, month);
  }

  function getBenefitCycleKey(dateStr, state, refDate) {
    if (!dateStr) return getCurrentBenefitCycleKey(state, refDate);
    const clean = String(dateStr).slice(0, 10);
    const [yStr, mStr] = clean.split('-');
    const year = parseInt(yStr, 10);
    const month = parseInt(mStr, 10);
    if (!year || !month) return getCurrentBenefitCycleKey(state, refDate);
    const credit = getBenefitCreditDate(year, month, state);
    if (credit && clean < credit.dateString) {
      const prev = new Date(year, month - 2, 1);
      return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
    }
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function getCurrentBenefitCycleKey(state, refDate) {
    return getBenefitCycleKey(localDateStr(refDate || new Date()), state, refDate);
  }

  function getBenefitCycleRange(cycleKey, state, refDate) {
    const [year, month] = cycleKey.split('-').map(Number);
    const startCredit = getBenefitCreditDate(year, month, state);
    const nextMonth = new Date(year, month, 1);
    const nextCredit = getBenefitCreditDate(nextMonth.getFullYear(), nextMonth.getMonth() + 1, state);
    const endDate = new Date(nextCredit.date.getTime() - 86400000);
    const endIso = localDateStr(endDate);
    const endFormatted = endIso.split('-').reverse().join('/');
    const todayStr = localDateStr(refDate || new Date());
    const monthName = MONTH_NAMES[(month - 1) % 12] || '';
    return {
      cycleKey,
      year,
      month,
      monthName,
      label: `Ciclo ${monthName}/${year}`,
      startIso: startCredit.dateString,
      startFormatted: startCredit.formatted,
      endIso,
      endFormatted,
      rangeFormatted: `${startCredit.formatted} a ${endFormatted}`,
      isCurrent: todayStr >= startCredit.dateString && todayStr <= endIso,
      isUpcoming: todayStr < startCredit.dateString,
      isPast: todayStr > endIso,
      nextCreditFormatted: nextCredit.formatted
    };
  }

  function getMonthlyBenefitDetails(state, targetCycleKey, refDate, _visited) {
    const cycleKey = targetCycleKey && targetCycleKey !== 'todos' ? targetCycleKey : getCurrentBenefitCycleKey(state, refDate);
    const [year, month] = cycleKey.split('-').map(Number);
    const cfg = getBenefitsConfig(state);
    const vaBaseFixed = Number(cfg.vaFixedAmount) || 2050;
    const vrDaily = Number(cfg.vrDailyAmount) || 65;

    let vrDays = 17;
    if (cfg.monthlyDays[cycleKey] !== undefined) {
      vrDays = Number(cfg.monthlyDays[cycleKey]);
    } else {
      const prev = new Date(year, month - 2, 1);
      const wd = getWorkingDaysInMonth(prev.getFullYear(), prev.getMonth() + 1);
      vrDays = wd > 0 ? wd : 17;
    }

    const vrDeposit = round2(vrDays * vrDaily);
    const hasCustomMonthVa = cfg.monthlyVaAmounts && cfg.monthlyVaAmounts[cycleKey] !== undefined;
    const vaDeposit = hasCustomMonthVa ? round2(Number(cfg.monthlyVaAmounts[cycleKey])) : round2(vaBaseFixed);

    let vaRollover = 0;
    let vrRollover = 0;
    let hasManualRollover = false;
    const ov = cfg.monthlyRolloverOverrides[cycleKey];
    if (ov && (cycleKey <= '2026-11' || ov.manual)) {
      hasManualRollover = true;
      if (ov.vaRollover !== undefined) vaRollover = Number(ov.vaRollover);
      if (ov.vrRollover !== undefined) vrRollover = Number(ov.vrRollover);
    } else {
      const prev = new Date(year, month - 2, 1);
      const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
      if (prevKey >= '2026-10') {
        const visited = _visited instanceof Set ? _visited : new Set();
        if (!visited.has(cycleKey) && !visited.has(prevKey) && visited.size < 36) {
          const nextVisited = new Set(visited);
          nextVisited.add(cycleKey);
          const prevDetails = getMonthlyBenefitDetails(state, prevKey, refDate, nextVisited);
          vaRollover = Math.max(0, round2(prevDetails.vaBalance));
          vrRollover = Math.max(0, round2(prevDetails.vrBalance));
        }
      }
    }

    const vaTotal = round2(vaDeposit + vaRollover);
    const vrTotal = round2(vrDeposit + vrRollover);
    const totalBenefit = round2(vaTotal + vrTotal);
    const range = getBenefitCycleRange(cycleKey, state, refDate);

    const purchases = (state && Array.isArray(state.purchases) ? state.purchases : [])
      .filter((p) => p && getBenefitCycleKey(p.date || p.createdAt, state, refDate) === cycleKey)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    const paymentBreakdown = { va: 0, vr: 0, pix: 0, credito: 0, debito: 0, dinheiro: 0, outro: 0 };
    purchases.forEach((p) => {
      getPurchasePayments(p).forEach((s) => {
        if (paymentBreakdown[s.method] !== undefined) paymentBreakdown[s.method] += s.amount;
        else paymentBreakdown.outro += s.amount;
      });
    });
    Object.keys(paymentBreakdown).forEach((k) => { paymentBreakdown[k] = round2(paymentBreakdown[k]); });

    let vaSpent = paymentBreakdown.va;
    let vrSpent = paymentBreakdown.vr;
    const fixedEnding = range.isPast ? cfg.monthlyEndingBalances[cycleKey] : null;

    let vaBalance = round2(vaTotal - vaSpent);
    if (fixedEnding && fixedEnding.vaEndingBalance !== undefined) {
      const fixedVa = round2(fixedEnding.vaEndingBalance);
      if (fixedVa <= vaBalance) {
        vaBalance = fixedVa;
        vaSpent = Math.max(vaSpent, round2(vaTotal - vaBalance));
      }
    }

    let vrBalance = round2(vrTotal - vrSpent);
    if (fixedEnding && fixedEnding.vrEndingBalance !== undefined) {
      const fixedVr = round2(fixedEnding.vrEndingBalance);
      if (fixedVr <= vrBalance) {
        vrBalance = fixedVr;
        vrSpent = Math.max(vrSpent, round2(vrTotal - vrBalance));
      }
    }

    const totalFoodSpent = round2(vaSpent + vrSpent);
    const totalFoodBalance = round2(vaBalance + vrBalance);

    return {
      cycleKey,
      cycleLabel: range.label,
      cycleRange: range.rangeFormatted,
      year,
      month,
      monthName: range.monthName,
      isCurrentCycle: range.isCurrent,
      isUpcomingCycle: range.isUpcoming,
      isPastCycle: range.isPast,
      creditDateFormatted: range.startFormatted,
      nextCreditDateFormatted: range.nextCreditFormatted,
      vaBaseFixed,
      vaDeposit,
      hasCustomMonthVa,
      hasManualRollover,
      vaRollover,
      vaTotal,
      vaSpent,
      vaBalance,
      vaUsagePercent: vaTotal > 0 ? Math.min(100, Math.round((vaSpent / vaTotal) * 100)) : 0,
      vrDaily,
      vrDays,
      vrDeposit,
      vrRollover,
      vrTotal,
      vrSpent,
      vrBalance,
      vrUsagePercent: vrTotal > 0 ? Math.min(100, Math.round((vrSpent / vrTotal) * 100)) : 0,
      totalBenefit,
      totalFoodSpent,
      totalFoodBalance,
      paymentBreakdown,
      purchases,
      city: cfg.city
    };
  }

  function getBenefitsHistory(state, refDate) {
    const currentKey = getCurrentBenefitCycleKey(state, refDate);
    const [curY, curM] = currentKey.split('-').map(Number);
    const nextD = new Date(curY, curM, 1);
    const prevD = new Date(curY, curM - 2, 1);
    const keys = new Set([
      '2026-10',
      '2026-11',
      currentKey,
      `${nextD.getFullYear()}-${String(nextD.getMonth() + 1).padStart(2, '0')}`,
      `${prevD.getFullYear()}-${String(prevD.getMonth() + 1).padStart(2, '0')}`
    ]);
    (state.purchases || []).forEach((p) => { if (p && p.date) keys.add(getBenefitCycleKey(p.date, state, refDate)); });
    const cfg = getBenefitsConfig(state);
    Object.keys(cfg.monthlyDays || {}).forEach((k) => keys.add(k));
    return Array.from(keys).sort().reverse().map((k) => getMonthlyBenefitDetails(state, k, refDate));
  }

  function updateMonthlyBenefitsConfig(state, monthKey, updates) {
    const cfg = getBenefitsConfig(state);
    if (updates.vrDays !== undefined) cfg.monthlyDays[monthKey] = Number(updates.vrDays);
    if (updates.vaFixed !== undefined) {
      if (updates.vaMonthOnly) {
        cfg.monthlyVaAmounts[monthKey] = Number(updates.vaFixed);
      } else {
        cfg.vaFixedAmount = Number(updates.vaFixed);
        delete cfg.monthlyVaAmounts[monthKey];
      }
    }
    if (updates.vrDaily !== undefined) cfg.vrDailyAmount = Number(updates.vrDaily);
    if (updates.creditDate) cfg.monthlyCreditDates[monthKey] = updates.creditDate;
    if (updates.autoRollover) {
      delete cfg.monthlyRolloverOverrides[monthKey];
    } else if (updates.vaRollover !== undefined || updates.vrRollover !== undefined) {
      cfg.monthlyRolloverOverrides[monthKey] = {
        ...(cfg.monthlyRolloverOverrides[monthKey] || {}),
        ...(updates.vaRollover !== undefined ? { vaRollover: Number(updates.vaRollover) } : {}),
        ...(updates.vrRollover !== undefined ? { vrRollover: Number(updates.vrRollover) } : {}),
        manual: true
      };
    }
    state.benefits = cfg;
    return getMonthlyBenefitDetails(state, monthKey);
  }

  function closeBenefitCycleEarly(state, fromCycleKey, effectiveNewDateStr, refDate) {
    const cfg = getBenefitsConfig(state);
    const fromDetails = getMonthlyBenefitDetails(state, fromCycleKey, refDate);
    const vaFinal = Math.max(0, round2(fromDetails.vaBalance));
    const vrFinal = Math.max(0, round2(fromDetails.vrBalance));
    const cleanDate = String(effectiveNewDateStr || localDateStr(refDate)).slice(0, 10);
    const nextCycleKey = cleanDate.slice(0, 7);

    if (fromCycleKey !== nextCycleKey) {
      cfg.monthlyEndingBalances[fromCycleKey] = { vaEndingBalance: vaFinal, vrEndingBalance: vrFinal };
      delete cfg.monthlyRolloverOverrides[nextCycleKey];
    }
    delete cfg.monthlyEndingBalances[nextCycleKey];
    cfg.monthlyCreditDates[nextCycleKey] = cleanDate;
    state.benefits = cfg;
    return { fromCycleKey, nextCycleKey, creditDate: cleanDate, vaRollover: vaFinal, vrRollover: vrFinal };
  }

  function ensureRecoveredPurchases(state, restoreDeleted) {
    if (!state) return state;
    if (!Array.isArray(state.purchases)) state.purchases = [];
    if (!state.deletedPurchaseIds || typeof state.deletedPurchaseIds !== 'object') state.deletedPurchaseIds = {};

    let changed = false;
    for (const rec of RECOVERABLE_PURCHASES) {
      if (restoreDeleted) delete state.deletedPurchaseIds[rec.id];
      if (state.deletedPurchaseIds[rec.id]) continue;
      const exists = state.purchases.some((p) =>
        p && ((rec.nfeKey && p.nfeKey === rec.nfeKey) || p.id === rec.id ||
          (p.marketName && p.marketName.trim().toLowerCase() === rec.marketName.toLowerCase() && p.date === rec.date && Math.abs(parseCurrencyVal(p.total) - rec.total) < 0.05))
      );
      if (!exists) {
        state.purchases.push(JSON.parse(JSON.stringify(rec)));
        changed = true;
      }
    }
    if (changed) state.purchases.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    return changed;
  }

  // ---- NFC-e / QR Code ----
  function formatCnpj(digits) {
    const d = String(digits || '').replace(/\D/g, '').padStart(14, '0').slice(-14);
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`;
  }

  function guessMarketNameFromCnpj(digits) {
    return KNOWN_MARKETS[String(digits || '').replace(/\D/g, '').slice(0, 8)] || '';
  }

  function mapPaymentMethodToApp(raw) {
    if (!raw || typeof raw !== 'string') return 'va';
    const norm = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm.includes('credit') || norm.includes('credito')) return 'credito';
    if (norm.includes('debit') || norm.includes('debito')) return 'debito';
    if (norm.includes('dinheiro') || norm.includes('especie')) return 'dinheiro';
    if (norm.includes('pix') || norm.includes('instantaneo')) return 'pix';
    if (norm.includes('alimentac') || norm.includes('vale alimentacao')) return 'va';
    if (norm.includes('refeic') || norm.includes('vale refeicao')) return 'vr';
    return 'va';
  }

  function dedupeRepeatedItemBlocks(items) {
    if (!Array.isArray(items) || items.length < 4 || items.length % 2 !== 0) return items || [];
    const half = items.length / 2;
    const keyOf = (it) => [it.code || '', it.name || '', it.quantity, it.unitPrice, it.totalPrice].join('|');
    const repeated = items.slice(0, half).every((it, idx) => keyOf(it) === keyOf(items[half + idx]));
    return repeated ? items.slice(0, half) : items;
  }

  function parseNfceHtml(htmlString) {
    if (!htmlString || typeof htmlString !== 'string') return null;
    let marketName = '';
    let cnpj = '';
    let date = '';
    let time = '';
    let accessKey = '';
    let totalAmount = 0;
    let paymentMethod = 'va';
    const items = [];

    if (typeof DOMParser !== 'undefined') {
      try {
        const doc = new DOMParser().parseFromString(htmlString, 'text/html');
        const titleEl = doc.querySelector('.txtTopo') || doc.querySelector('#u20');
        if (titleEl) marketName = titleEl.textContent.trim();
        for (const el of doc.querySelectorAll('.text, div, span, p')) {
          const m = (el.textContent || '').match(/CNPJ:\s*([\d./-]+)/i);
          if (m) { cnpj = formatCnpj(m[1]); break; }
        }
        const infoTxt = (doc.querySelector('#blocoEmitente') || doc.body || {}).textContent || '';
        const emi = infoTxt.match(/Emiss[ãa]o:\s*(\d{2}\/\d{2}\/\d{4})(?:\s+(\d{2}:\d{2}:\d{2}))?/i);
        if (emi) {
          const [d, m, y] = emi[1].split('/');
          date = `${y}-${m}-${d}`;
          time = emi[2] || '';
        }
        const keyTxt = (doc.querySelector('.chave') || doc.body || {}).textContent || htmlString;
        const km = keyTxt.replace(/\s+/g, '').match(/(\d{44})/);
        if (km) accessKey = km[1];

        doc.querySelectorAll('#tabResult tr[id^="Item"], tr.linhaItem, tr[id^="Item"]').forEach((row) => {
          const nameEl = row.querySelector('.txtTit, .txtTit2, .desc');
          const name = nameEl ? nameEl.textContent.trim() : '';
          if (!name) return;
          const qtdMatch = ((row.querySelector('.Rqtd') || {}).textContent || '').match(/([\d,.]+)/);
          const qty = qtdMatch ? parseFloat(qtdMatch[1].replace(',', '.')) || 1 : 1;
          const unitMatch = ((row.querySelector('.RUN') || {}).textContent || '').match(/([A-Za-z]+)/);
          const unit = unitMatch ? unitMatch[1].toUpperCase() : 'UN';
          const unitPrice = parseCurrencyVal((row.querySelector('.RvlUnit') || {}).textContent || '');
          const totEl = row.querySelector('.valor, .total');
          const totalPrice = totEl ? parseCurrencyVal(totEl.textContent) : round2(qty * unitPrice);
          items.push({ name, quantity: qty, unit, unitPrice, totalPrice });
        });

        const totalEl = doc.querySelector('#totalNota .txtMax, .totalNumb.txtMax, .totalNFe');
        if (totalEl) totalAmount = parseCurrencyVal(totalEl.textContent);
        const payEl = doc.querySelector('#linhaTotal label.tx, .formaPagamento');
        if (payEl) paymentMethod = mapPaymentMethodToApp(payEl.textContent);
      } catch (_) {}
    }

    if (!marketName) {
      const m = htmlString.match(/<div[^>]*class=["'][^"']*txtTopo[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      if (m) marketName = m[1].replace(/<[^>]+>/g, '').trim();
    }
    if (!cnpj) {
      const m = htmlString.match(/CNPJ:\s*([\d./-]+)/i);
      if (m) cnpj = formatCnpj(m[1]);
    }
    if (!date) {
      const m = htmlString.match(/Emiss[ãa]o:[\s\S]*?(\d{2}\/\d{2}\/\d{4})/i);
      if (m) { const [d, mo, y] = m[1].split('/'); date = `${y}-${mo}-${d}`; }
    }
    if (!accessKey) {
      const m = htmlString.replace(/\s+/g, '').match(/(\d{44})/);
      if (m) accessKey = m[1];
    }
    if (!items.length) {
      const rowRegex = /<tr[^>]*id=["']Item\s*\+\s*\d+["'][^>]*>([\s\S]*?)<\/tr>/gi;
      let match;
      while ((match = rowRegex.exec(htmlString)) !== null) {
        const rh = match[1];
        const nm = rh.match(/<span[^>]*class=["']txtTit["'][^>]*>([\s\S]*?)<\/span>/i);
        const name = nm ? nm[1].replace(/<[^>]+>/g, '').trim() : '';
        if (!name) continue;
        const qm = rh.match(/Qtde\.:\s*<\/strong>\s*([\d,.]+)/i);
        const qty = qm ? parseFloat(qm[1].replace(',', '.')) || 1 : 1;
        const um = rh.match(/UN:\s*<\/strong>\s*([A-Za-z]+)/i);
        const unit = um ? um[1].toUpperCase() : 'UN';
        const pm = rh.match(/Vl\.\s*Unit\.:\s*<\/strong>(?:&nbsp;|&#160;|\s)*([\d,.]+)/i);
        const unitPrice = pm ? parseCurrencyVal(pm[1]) : 0;
        const vm = rh.match(/<span[^>]*class=["']valor["'][^>]*>([\d,.]+)<\/span>/i);
        const totalPrice = vm ? parseCurrencyVal(vm[1]) : round2(qty * unitPrice);
        items.push({ name, quantity: qty, unit, unitPrice, totalPrice });
      }
    }

    const deduped = dedupeRepeatedItemBlocks(items);
    if (totalAmount <= 0) {
      const tm = htmlString.match(/totalNumb\s+txtMax[^>]*>([\d,.]+)</i)
        || htmlString.match(/Valor\s+a\s+pagar[\s\S]{0,160}?([\d.]*,\d{2})/i)
        || htmlString.match(/Valor\s+total\s+R\$[\s\S]{0,120}?([\d.]*,\d{2})/i);
      if (tm) totalAmount = parseCurrencyVal(tm[1]);
      else if (deduped.length) totalAmount = round2(deduped.reduce((s, it) => s + (it.totalPrice || 0), 0));
    }
    if (!marketName && cnpj) marketName = guessMarketNameFromCnpj(cnpj) || `Mercado (${cnpj})`;

    // Fallback: se o HTML veio em outro layout da SEFAZ e não capturou itens/total via seletores, extrai texto limpo e aplica parseNfceDanfeText
    if (!deduped.length && totalAmount <= 0) {
      const stripped = htmlString
        .replace(/<script[\s\S]*?<\/script>/gi, '\n')
        .replace(/<style[\s\S]*?<\/style>/gi, '\n')
        .replace(/<\/(?:tr|div|p|li|h[1-6]|br|table|section)>/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|&#160;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/[ \t]+/g, ' ');
      const fromText = parseNfceDanfeText(stripped);
      if (fromText && (fromText.items.length || fromText.total > 0)) {
        return {
          ...fromText,
          marketName: marketName || fromText.marketName || 'Supermercado',
          cnpj: cnpj || fromText.cnpj,
          date: date || fromText.date,
          time: time || fromText.time,
          nfeKey: accessKey || fromText.nfeKey
        };
      }
    }

    return {
      success: true,
      marketName: marketName || 'Supermercado',
      cnpj,
      date: date || localDateStr(),
      time,
      nfeKey: accessKey,
      total: totalAmount,
      paymentMethod,
      items: deduped
    };
  }

  function makeCopiedTextItem(rawName, code, quantityText, unitText, unitPrice, totalPrice) {
    const qty = parseFloat(String(quantityText == null ? '1' : quantityText).replace(',', '.')) || 1;
    const unit = String(unitText || 'UN').replace(/[0-9]/g, '').trim().toUpperCase() || 'UN';
    const unitVal = Number(unitPrice) || 0;
    const totalVal = Number(totalPrice) > 0 ? Number(totalPrice) : round2(qty * unitVal);
    return {
      name: String(rawName || 'Produto').replace(/\s+/g, ' ').trim().slice(0, 120),
      code: String(code || ''),
      quantity: qty,
      unit,
      unitPrice: round2(unitVal),
      totalPrice: round2(totalVal)
    };
  }

  // Interpreta o texto copiado da página da SEFAZ, de um cupom ou de um PDF.
  function parseNfceDanfeText(rawText) {
    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      return { success: false, marketName: 'Supermercado', cnpj: '', date: localDateStr(), time: '', nfeKey: '', total: 0, paymentMethod: 'va', items: [] };
    }
    const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const fullText = lines.join(' ');
    let marketName = '';
    let cnpj = '';
    let dateStr = '';
    let timeStr = '';
    let nfeKey = '';
    let total = 0;
    let paymentMethod = 'va';
    const items = [];

    const payMatch = fullText.match(/(?:FORMA\s+PAGAMENTO|Forma\s+de\s+Pagamento|PAGAMENTO|FORM[AS]\s+PAG[A-Z]+)[\s\S]*?(Cart[aãe]o\s+de\s+Cr[eé]dit[o]?|Cr[eé]dit[o]?|Cart[aãe]o\s+de\s+D[eé]bit[o]?|D[eé]bit[o]?|Dinheiro|Pix|Alimenta[cç][aã]o|Refei[cç][aã]o)/i) ||
      fullText.match(/\b(Cart[aãe]o\s+de\s+Cr[eé]dit[o]?|Cr[eé]dito?|Cart[aãe]o\s+de\s+D[eé]bit[o]?|D[eé]bito?|Dinheiro|Pix|Alimenta[cç][aã]o|Refei[cç][aã]o)\b/i);
    if (payMatch) paymentMethod = mapPaymentMethodToApp(payMatch[1]);

    const keyLine = lines.find((l) => /^\d(?:[\s.\-]*\d){43}$/.test(l));
    if (keyLine) {
      nfeKey = keyLine.replace(/\D/g, '');
    } else {
      const keyAfter = fullText.match(/(?:Chave\s+de\s+acesso|CHAVE\s+DE\s+ACESSO)[\s\S]{0,120}?(\d(?:[\s.\-]*\d){43})/i);
      if (keyAfter) nfeKey = keyAfter[1].replace(/\D/g, '');
    }

    const cnpjMatch = fullText.match(/CNPJ:\s*([0-9\.\/\-]+)/i);
    if (cnpjMatch) cnpj = cnpjMatch[1].trim();

    const explicitTimeMatch = fullText.match(/\d{2}[\/\-\.]\d{2}[\/\-\.]\d{2,4}\s+([012]\d:[0-5]\d(?::[0-5]\d)?)/) ||
      fullText.match(/(?:Emiss\s*[aã]\s*o|Data\/Hora|Data|Hora)[\s\S]*?([012]\d:[0-5]\d(?::[0-5]\d)?)/i) ||
      fullText.match(/\b([012]\d:[0-5]\d(?::[0-5]\d)?)\b/);
    if (explicitTimeMatch) timeStr = explicitTimeMatch[1].trim();

    const dateMatch = fullText.match(/(?:Emiss\s*[aã]\s*o|Data\/Hora|Data):\s*(\d{2})[\/\-\.](\d{2})[\/\-\.](\d{2,4})/i) ||
      fullText.match(/(\d{2})[\/\-\.](\d{2})[\/\-\.](\d{2,4})/);
    if (dateMatch) {
      const day = dateMatch[1];
      const month = dateMatch[2];
      let year = dateMatch[3];
      if (year.length === 2) year = `20${year}`;
      dateStr = `${year}-${month}-${day}`;
    }

    if (cnpj) marketName = guessMarketNameFromCnpj(cnpj);
    if (!marketName) {
      for (let i = 0; i < lines.length; i++) {
        if (/CNPJ:/i.test(lines[i])) {
          for (let k = i - 1; k >= Math.max(0, i - 3); k--) {
            const candidate = lines[k].trim();
            if (candidate.length > 2 && !/^(?:COMPROVANTE|DOCUMENTO|EXTRATO|DANFE|NFC-E|CUPOM|NOTA)/i.test(candidate)) {
              if (/CARREFOUR/i.test(candidate)) marketName = 'Carrefour';
              else if (/PAO DE ACUCAR|EXTRA/i.test(candidate)) marketName = 'Pão de Açúcar';
              else if (/ASSAI/i.test(candidate)) marketName = 'Assaí Atacadista';
              else if (/ATACADAO/i.test(candidate)) marketName = 'Atacadão';
              else if (/\bDIA\b/i.test(candidate)) marketName = 'Supermercado Dia';
              else marketName = candidate;
              break;
            }
          }
          if (!marketName && lines[i + 1] && lines[i + 1].length > 2 && !/^(?:RUA|AV|AVENIDA|EMISSAO|DATA)/i.test(lines[i + 1])) {
            marketName = lines[i + 1].trim();
          }
          break;
        }
      }
    }
    if (!marketName) marketName = 'Supermercado';

    const totalMatch = fullText.match(/(?:V[ae]lor\s+(?:[ae@]\s+)?pagar|Tot[ae]l\s+(?:[ae@]\s+)?pagar|Valor\s+a\s+pagar|Total\s+a\s+pagar)\s*(?:R\$\s*|RS\s*|KS\s*|\$)?\s*:?\s*(?:R\$\s*|RS\s*|KS\s*|\$)?\s*([\d\.,]+)/i) ||
      fullText.match(/(?:V[ae]lor\s+Tot[ae]l(?:\s+bruto|\s+l[ií]quido)?|Valor\s+total(?:\s+bruto|\s+l[ií]quido)?|Total\s+Geral|Total\s+L[ií]quido|Vlr\.?\s*Total|VALOR\s+PAGO)\s*(?:R\$\s*|RS\s*|KS\s*|\$)?\s*:?\s*(?:R\$\s*|RS\s*|KS\s*|\$)?\s*([\d\.,]+)/i) ||
      fullText.match(/\b(?:TOTAL|TOTEL)\s*(?:R\$\s*|RS\s*|KS\s*|\$)\s*:?\s*([\d\.,]+)/i) ||
      rawText.match(/^\s*(?:TOTAL|TOTEL)\s*(?::\s*)?(?:R\$\s*|RS\s*|\$)?\s*([\d\.,]+)\s*$/im);
    if (totalMatch) total = parseCurrencyVal(totalMatch[1]);

    // Estratégia 1: blocos no padrão da página da SEFAZ/NFC-e.
    const blockPattern = /([A-Za-z0-9\u00C0-\u00FF][^\n\r(]*?)\s*\(\s*C\s*[oó]?\s*d(?:igo)?\.?:?\s*([A-Za-z0-9_-]+)\s*\)[\s\S]*?(?:Qtde|Qtd|Quant)\.?:?\s*([\d\.,]+)(?:[\s\S]*?UN\.?:?\s*([A-Za-z0-9]+))?[\s\S]*?(?:Vl\.?\s*Unit\.?:?\s*([\d\.,]+))[\s\S]*?(?:Vl\.?\s*Total\s*([\d\.,]+)|(?=[\w\s\u00C0-\u00FF]+\(\s*C\s*[oó]?\s*d|Qtd\. total|Valor total|$))/gi;
    let blockMatch;
    while ((blockMatch = blockPattern.exec(rawText)) !== null) {
      const rawName = blockMatch[1].trim().replace(/\s+/g, ' ');
      const code = blockMatch[2].trim();
      const qty = blockMatch[3].trim();
      const unit = blockMatch[4] ? blockMatch[4].trim().toLowerCase().replace(/[0-9]/g, '') : 'un';
      const unitPrice = parseCurrencyVal(blockMatch[5]);
      const totalPrice = blockMatch[6] ? parseCurrencyVal(blockMatch[6]) : round2(unitPrice * (parseFloat(qty.replace(',', '.')) || 1));
      if (rawName && (unitPrice > 0 || totalPrice > 0)) {
        items.push(makeCopiedTextItem(rawName, code, qty, unit, unitPrice, totalPrice));
      }
    }

    // Estratégia 2: linha por linha com cabeçalho de código e linhas de valores.
    if (!items.length) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const codeMatch = line.match(/^(.*?)\s*\(\s*C\s*[oó]?\s*d(?:igo)?\.?:?\s*([A-Za-z0-9_-]+)\s*\)/i);
        if (!codeMatch) continue;
        const rawName = codeMatch[1].trim();
        const code = codeMatch[2].trim();
        let qty = '1';
        let unit = 'un';
        let unitPrice = 0;
        let totalPrice = 0;
        const sameLineQty = line.match(/(?:Qtde|Qtd|Quant)\.?:?\s*([\d\.,]+)\s*(?:UN\.?:?\s*([A-Za-z0-9]+))?\s*(?:Vl\.?\s*Unit\.?:?\s*([\d\.,]+))?(?:\s+([\d\.,]+))?/i);
        if (sameLineQty) {
          qty = sameLineQty[1].trim();
          if (sameLineQty[2]) unit = sameLineQty[2].trim().toLowerCase().replace(/[0-9]/g, '');
          if (sameLineQty[3]) unitPrice = parseCurrencyVal(sameLineQty[3]);
          if (sameLineQty[4]) totalPrice = parseCurrencyVal(sameLineQty[4]);
        }
        if (unitPrice === 0 && totalPrice === 0) {
          for (let j = i + 1; j < Math.min(i + 6, lines.length); j++) {
            const nextLine = lines[j];
            if (/\(\s*C\s*[oó]?\s*d(?:igo)?\.?:?/i.test(nextLine)) break;
            const qtyMatch = nextLine.match(/(?:Qtde|Qtd|Quant)\.?:?\s*([\d\.,]+)\s*(?:UN\.?:?\s*([A-Za-z0-9]+))?\s*(?:Vl\.?\s*Unit\.?:?\s*([\d\.,]+))?(?:\s+([\d\.,]+))?/i);
            if (qtyMatch) {
              qty = qtyMatch[1].trim();
              if (qtyMatch[2]) unit = qtyMatch[2].trim().toLowerCase().replace(/[0-9]/g, '');
              if (qtyMatch[3]) unitPrice = parseCurrencyVal(qtyMatch[3]);
              if (qtyMatch[4]) totalPrice = parseCurrencyVal(qtyMatch[4]);
              break;
            }
            if (/^Vl\.\s*Total$/i.test(nextLine) && lines[j + 1]) {
              const candidateVal = parseCurrencyVal(lines[j + 1]);
              if (candidateVal > 0) totalPrice = candidateVal;
            } else {
              const totalInline = nextLine.match(/^Vl\.\s*Total\s*([\d\.,]+)$/i);
              if (totalInline) totalPrice = parseCurrencyVal(totalInline[1]);
            }
          }
        }
        if (totalPrice === 0 && unitPrice > 0) {
          totalPrice = round2((parseFloat(qty.replace(',', '.')) || 1) * unitPrice);
        }
        if (rawName && (unitPrice > 0 || totalPrice > 0)) {
          items.push(makeCopiedTextItem(rawName, code, qty, unit, unitPrice, totalPrice));
        }
      }
    }

    // Fallback 1: produtos sem código, mas com a linha Qtde / Vl. Unit.
    if (!items.length) {
      for (let i = 0; i < lines.length; i++) {
        const qtyMatch = lines[i].match(/(?:Qtde|Qtd|Quant)\.?:?\s*([\d\.,]+)\s*(?:UN\.?:?\s*([A-Za-z0-9]+))?\s*(?:Vl\.?\s*Unit\.?:?\s*([\d\.,]+))?(?:\s+([\d\.,]+))?/i);
        if (qtyMatch && i > 0 && qtyMatch[3]) {
          const rawName = lines[i - 1].replace(/^\d+\s+/, '').trim();
          if (!/CNPJ|Total|Emissão|Chave|Consumidor|Danfe|NFC-e|Rua|Avenida/i.test(rawName) && rawName.length > 2) {
            const qty = qtyMatch[1].trim();
            const unit = qtyMatch[2] ? qtyMatch[2].trim().toLowerCase().replace(/[0-9]/g, '') : 'un';
            const unitPrice = parseCurrencyVal(qtyMatch[3]);
            const totalPrice = qtyMatch[4] ? parseCurrencyVal(qtyMatch[4]) : round2((parseFloat(qty.replace(',', '.')) || 1) * unitPrice);
            if (unitPrice > 0) items.push(makeCopiedTextItem(rawName, '', qty, unit, unitPrice, totalPrice));
          }
        }
      }
    }

    // Fallback 2: formato de cupom térmico, com quantidade, unitário e total na mesma linha.
    if (!items.length) {
      for (const line of lines) {
        if (/DOCUMENTO|FISCAL|CONSUMIDOR|CHAVE|ACESSO|FAZENDA|SEFAZ|CNPJ|VALOR|PAGAMENTO|TOTAL|TOTEL|TRIBUTO|SERIE|PROTOCOLO|OBRIGADO|VOLTE|SIFAT|EMISS|DATA|HORA|IE:|IM:/i.test(line)) continue;
        const thermalMatch = line.match(/^(?:(?:\d+|OCT|OUa|[A-Z]{1,3})\s+)?(?:(?:S?\d{3,6})\s+)?([A-Za-z\u00C0-\u00FF][A-Za-z0-9\s\.\,\-\/\%\(\)]+?)\s+([O0-9][\d\.,]*)\s*(?:[A-Za-z0-9]{1,3}\s*)?(?:[xX\*]\s*)?([0-9][\d\.,]*)\s+([0-9][\d\.,]*)$/);
        if (!thermalMatch) continue;
        const rawName = thermalMatch[1].replace(/^\d+\s+/, '').trim();
        const num1 = parseFloat(thermalMatch[2].replace(/[Oo]/g, '0').replace(',', '.')) || 0;
        const num2 = parseCurrencyVal(thermalMatch[3]);
        const num3 = parseCurrencyVal(thermalMatch[4]);
        let qty = 1;
        let unit = 'un';
        let unitPrice = 0;
        let totalPrice = 0;
        if (num1 > 0 && num2 > 0 && num3 > 0) {
          if (Math.abs(num1 * num2 - num3) < 0.25 * num3) {
            qty = num1; unitPrice = num2; totalPrice = num3; unit = qty < 1 ? 'kg' : 'un';
          } else if (Math.abs(num2 - num3) < 0.15 * num3) {
            qty = 1; unitPrice = num3; totalPrice = num3;
          } else {
            totalPrice = num3; unitPrice = num2; qty = num1;
          }
        } else if (num3 > 0) {
          totalPrice = num3; unitPrice = num2 || num3; qty = num1 || 1;
        }
        if (rawName.length >= 2 && totalPrice > 0 && !/Valor|Pagar|Total|Subtotal|Troco|Desconto|Tributo|Chave|Cartao|Credit/i.test(rawName)) {
          items.push(makeCopiedTextItem(rawName, '', qty, unit, unitPrice, totalPrice));
        }
      }
    }

    // Fallback 3: linhas compactas, como "PRODUTO 2 UN 12,50" ou "PRODUTO 12,50".
    if (!items.length) {
      const beforePriceInvalidName = /Extrato|Cupom|Fiscal|SAT|CF-e|NFC-e|DANFE|Consumidor|CPF|CNPJ|Inscri[çc]|Valor|Pagar|Total|Subtotal|Troco|Desconto|Tributo|Chave|Cartao|Cartão|Credit|Debito|Débito|Dinheiro|Pix|Forma|Serie|Série|Numero|Número|Protocolo|Emiss|Rua|\bR\b|\bR\.\b|Avenida|\bAv\b|Rodovia|Bairro|Vila|Cep|Telefone|Tel|Data|Hora|Atendente|Caixa|Operador|Obrigado|Volte\s+Sempre|Item|C[oó]d|Descri/i;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const sameLine = line.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s+(UN|KG|LT|CX|PC|G|ML|FD|BD)\s*(?:[xX*]\s*)?([\d.,]+)$/i);
        if (sameLine) {
          const rawName = sameLine[1].replace(/^\d{3,14}\s+/, '').trim();
          const qty = sameLine[2];
          const unit = sameLine[3].toLowerCase();
          const unitPrice = parseCurrencyVal(sameLine[4]);
          if (rawName.length > 2 && unitPrice > 0 && !beforePriceInvalidName.test(rawName)) {
            items.push(makeCopiedTextItem(rawName, '', qty, unit, unitPrice, round2((parseFloat(qty.replace(',', '.')) || 1) * unitPrice)));
          }
          continue;
        }
        const xMatch = line.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*[xX*]\s*([\d.,]+)$/);
        if (xMatch) {
          const rawName = xMatch[1].replace(/^\d{3,14}\s+/, '').trim();
          const qty = xMatch[2];
          const unitPrice = parseCurrencyVal(xMatch[3]);
          if (rawName.length > 2 && unitPrice > 0 && !beforePriceInvalidName.test(rawName)) {
            items.push(makeCopiedTextItem(rawName, '', qty, 'un', unitPrice, round2((parseFloat(qty.replace(',', '.')) || 1) * unitPrice)));
          }
          continue;
        }
        const altQtyMatch = line.match(/^(\d+(?:[.,]\d+)?)\s+(UN|KG|LT|CX|PC|G|ML|FD|BD)\s*(?:[xX*]\s*)?([\d.,]+)$/i);
        if (altQtyMatch && i > 0) {
          const rawName = lines[i - 1].replace(/^\d+\s+/, '').trim();
          const qty = altQtyMatch[1];
          const unit = altQtyMatch[2].toLowerCase();
          const unitPrice = parseCurrencyVal(altQtyMatch[3]);
          if (rawName.length > 2 && unitPrice > 0 && !/Valor|Pagar|Total|Subtotal|Troco|Desconto/i.test(rawName)) {
            items.push(makeCopiedTextItem(rawName, '', qty, unit, unitPrice, round2((parseFloat(qty.replace(',', '.')) || 1) * unitPrice)));
          }
          continue;
        }
        if (!/CNPJ|Total|Emissão|Chave|Consumidor|Danfe|NFC-e|Tributos|Protocolo|Ambiente|Via|IE:|IM:|IE\b|Cartao|Cartão|Crédito|Credito|Débito|Debito|Dinheiro|Pix|Pagamento|Forma/i.test(line)) {
          const directPriceMatch = line.match(/^(?:(?:\d+\s+)+)?([A-Za-z\u00C0-\u00FF][A-Za-z0-9\s\.\,\-\/\%\(\)]+?)\s+(?:R\$\s*)?(\d+[\.,]\d{2})$/);
          if (directPriceMatch) {
            const rawName = directPriceMatch[1].trim();
            const price = parseCurrencyVal(directPriceMatch[2]);
            if (rawName.length > 2 && price > 0 && !/Valor|Pagar|Total|Subtotal|Troco|Desconto|Tributo|Data|Emiss|Cartao|Credit|Debito|Pix|Forma/i.test(rawName)) {
              items.push(makeCopiedTextItem(rawName, '', 1, 'un', price, price));
            }
          }
        }
      }
    }

    const deduped = dedupeRepeatedItemBlocks(items);
    if (deduped.length !== items.length) {
      items.length = 0;
      items.push(...deduped);
    }
    if (total <= 0 && items.length) total = round2(items.reduce((sum, it) => sum + (it.totalPrice || 0), 0));
    if (!items.length && total > 0) {
      items.push(makeCopiedTextItem(`Compra no ${marketName || 'Mercado'}`, 'ITEM_TOTAL', '1', 'UN', total, total));
    }

    return {
      success: true,
      marketName: marketName || 'Supermercado',
      cnpj: cnpj ? formatCnpj(cnpj) : '',
      date: dateStr || localDateStr(),
      time: timeStr,
      nfeKey,
      total: round2(total),
      paymentMethod,
      items
    };
  }

  function parseNfceQrCodeText(rawText) {
    if (!rawText || typeof rawText !== 'string') throw new Error('QR Code vazio.');
    const text = rawText.replace(/&amp;/gi, '&').trim();
    if (text.includes('<tr') || text.includes('txtTit') || text.includes('txtTopo')) {
      const parsed = parseNfceHtml(text);
      if (parsed && (parsed.items.length || parsed.total > 0)) return parsed;
    }
    if (!/^https?:\/\//i.test(text) && !/<html|<table|<tr|txtTit|txtTopo|class=/i.test(text) && /(?:CNPJ\s*:|NFC-?e|Cupom|Nota\s+Fiscal|Chave\s+de\s+acesso|Qtde|Valor\s+a\s+pagar|Forma\s+de\s+pagamento|TOTAL)/i.test(text)) {
      const fromText = parseNfceDanfeText(text);
      if (fromText && (fromText.items.length || fromText.total > 0)) return fromText;
    }

    let chNFe = '';
    const pParam = text.match(/[?&](?:p|chaveConsulta|chNFe)=([0-9]{44})/i);
    if (pParam) chNFe = pParam[1];
    else {
      const km = text.replace(/[\s.-]/g, '').match(/(\d{44})/);
      if (km) chNFe = km[1];
    }

    let dateStr = '';
    let cnpj = '';
    let total = 0;
    let docModel = '';
    let ufCode = '';
    if (chNFe.length === 44) {
      ufCode = chNFe.slice(0, 2);
      const aa = chNFe.slice(2, 4);
      const mm = chNFe.slice(4, 6);
      cnpj = chNFe.slice(6, 20);
      docModel = chNFe.slice(20, 22); // '65' = NFC-e, '59' = SAT CF-e (SP)
      if (Number(mm) >= 1 && Number(mm) <= 12) {
        const now = new Date();
        dateStr = (`20${aa}` === String(now.getFullYear()) && mm === String(now.getMonth() + 1).padStart(2, '0'))
          ? localDateStr(now)
          : `20${aa}-${mm}-01`;
      }
    }

    const vMatch = text.match(/[?&](?:vNF|vProd|total|valor)=([0-9]+(?:\.[0-9]+)?)/i);
    if (vMatch) total = parseFloat(vMatch[1]) || 0;
    else {
      const parts = text.split('|');
      if (parts.length >= 3 && /^\d{14}$/.test(parts[1])) {
        const dh = parts[1];
        dateStr = `${dh.slice(0, 4)}-${dh.slice(4, 6)}-${dh.slice(6, 8)}`;
        total = parseFloat(parts[2].replace(',', '.')) || 0;
      } else {
        for (let i = 2; i < Math.min(parts.length, 8); i++) {
          const p = parts[i].trim();
          if (/^[0-9a-fA-F]{20,}$/.test(p)) continue;
          const cand = p.replace(',', '.');
          if (/^\d+\.\d{2}$/.test(cand)) { total = parseFloat(cand); break; }
        }
      }
    }

    const cleanRawUrl = /^https?:\/\//i.test(text) ? text.replace(/[\r\n\t]+/g, '').trim() : '';
    const isSatCfe = !cleanRawUrl && (docModel === '59' || (/^\d{44}\|\d{14}\|/.test(text)));
    const portalUrl = cleanRawUrl || (ufCode === '35' && docModel === '65'
      ? 'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx'
      : (ufCode === '35' && docModel === '59'
        ? 'https://satsp.fazenda.sp.gov.br/COMSAT/Public/ConsultaPublica/ConsultaPublicaCfe.aspx'
        : ''));

    if (chNFe) {
      const known = RECOVERABLE_PURCHASES.find((r) => r.nfeKey === chNFe);
      if (known) return JSON.parse(JSON.stringify({ ...known, success: true, rawUrl: cleanRawUrl, portalUrl }));
    }

    const marketName = guessMarketNameFromCnpj(cnpj) || (cnpj ? `Supermercado (${formatCnpj(cnpj)})` : 'Supermercado');
    return {
      success: true,
      rawUrl: cleanRawUrl,
      portalUrl,
      isSatCfe,
      docModel,
      nfeKey: chNFe,
      cnpj: cnpj ? formatCnpj(cnpj) : '',
      marketName,
      date: dateStr || localDateStr(),
      total: round2(total),
      paymentMethod: 'va',
      items: []
    };
  }

  function isAllowedNfceFetchUrl(rawUrl) {
    try {
      const u = new URL(String(rawUrl || '').trim());
      if (u.protocol === 'https:') return true;
      return u.protocol === 'http:' && /(^|\.)gov\.br$/i.test(u.hostname);
    } catch {
      return false;
    }
  }

  function isValidAppsScriptBridgeUrl(rawUrl) {
    return /^https:\/\/script\.google\.com\/(?:a\/macros\/[a-zA-Z0-9.-]+\/|macros\/(?:u\/\d+\/)?)s\/[a-zA-Z0-9_-]+\/exec(?:[/?#].*)?$/i.test(String(rawUrl || '').trim());
  }

  function looksLikeCaptchaPage(text) {
    const s = String(text || '');
    if (!s) return false;
    if (/txtTit|Item\s*\+\s*\d+|tabResult|totalNumb\s+txtMax/i.test(s)) return false;
    return /g-recaptcha|h-captcha|cf-turnstile|recaptcha\/api|challenges\.cloudflare|n[ãa]o\s+sou\s+um\s+rob[ôo]|digite\s+os\s+caracteres\s+da\s+imagem/i.test(s);
  }

  async function fetchNfceDetailsOnline(url, options) {
    const opts = options || {};
    const cleanUrl = String(url || '').replace(/[\r\n\t]+/g, '').replace(/&amp;/gi, '&').trim();
    const baseInfo = cleanUrl && /^https?:\/\//i.test(cleanUrl) ? parseNfceQrCodeText(cleanUrl) : {};
    if (!cleanUrl || !isAllowedNfceFetchUrl(cleanUrl)) return { ...baseInfo, success: false };

    const safeNfceUrl = cleanUrl.replace(/\|/g, '%7C').replace(/ /g, '%20');
    const fetchErrors = [];
    let errorCode = '';
    let captchaRequired = false;
    let consultationFinished = false;

    const withTimeout = (promise, ms, label) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${label}: tempo esgotado`)), ms);
      promise.then(
        (value) => { clearTimeout(timer); resolve(value); },
        (err) => { clearTimeout(timer); reject(err); }
      );
    });

    const parseIfReceipt = (payloadText, source) => {
      if (!payloadText || typeof payloadText !== 'string') return null;
      if (looksLikeCaptchaPage(payloadText)) {
        captchaRequired = true;
        if (!errorCode) errorCode = 'SEFAZ_CAPTCHA';
        return null;
      }
      const looksHtml = /<html|<table|<tr|txtTopo|txtTit|Item\s*\+\s*\d+|totalNumb/i.test(payloadText);
      if (looksHtml) {
        const parsed = parseNfceHtml(payloadText);
        if (parsed && (parsed.items.length || parsed.total > 0)) {
          return { ...baseInfo, ...parsed, success: true, rawUrl: cleanUrl, source, fetchedAutomatically: true };
        }
      }
      if (/(?:CNPJ\s*:|Qtde|Vl\.?\s*Unit|Valor\s+a\s+pagar|Valor\s+total|NFC-?e|Nota\s+Fiscal)/i.test(payloadText)) {
        const parsedText = parseNfceDanfeText(payloadText);
        if (parsedText && (parsedText.items.length || parsedText.total > 0)) {
          return { ...baseInfo, ...parsedText, success: true, rawUrl: cleanUrl, source, fetchedAutomatically: true };
        }
      }
      return null;
    };

    async function tryAppsScript(method) {
      if (!opts.sheetsUrl) throw new Error('Apps Script não configurado.');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      try {
        let res;
        if (method === 'GET') {
          const target = new URL(opts.sheetsUrl);
          target.searchParams.set('action', 'fetchNfce');
          target.searchParams.set('token', opts.sheetsToken || '');
          target.searchParams.set('url', safeNfceUrl);
          res = await fetch(target.toString(), { method: 'GET', redirect: 'follow', signal: ctrl.signal });
        } else {
          res = await fetch(opts.sheetsUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'fetchNfce', url: safeNfceUrl, token: opts.sheetsToken || '' }),
            redirect: 'follow',
            signal: ctrl.signal
          });
        }
        if (!res.ok) throw new Error(`Apps Script: HTTP ${res.status}`);
        const data = await res.json();
        if (!data || data.ok === false || !data.html) {
          const msg = (data && data.error) || 'Apps Script respondeu sem o cupom.';
          const err = new Error(msg);
          if (data && data.code) err.code = String(data.code);
          else if (/Ação desconhecida|Acao desconhecida|Use POST com token/i.test(msg)) err.code = 'BRIDGE_OUTDATED';
          else if (/autorizarNfce|permiss/i.test(msg)) err.code = 'SEFAZ_AUTH_REQUIRED';
          else if (/CAPTCHA|rob[ôo]/i.test(msg)) err.code = 'SEFAZ_CAPTCHA';
          throw err;
        }
        const parsed = parseIfReceipt(data.html, 'apps-script');
        if (!parsed) {
          if (captchaRequired) {
            const cErr = new Error('A SEFAZ pediu verificação humana (CAPTCHA).');
            cErr.code = 'SEFAZ_CAPTCHA';
            throw cErr;
          }
          throw new Error('Apps Script respondeu, mas sem os dados do cupom.');
        }
        return parsed;
      } catch (err) {
        if (err && err.name === 'AbortError') throw new Error('Apps Script: tempo esgotado.');
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }

    async function tryAppsScriptSmart() {
      let lastError = null;
      // Tenta POST primeiro (com 1 retry rápido em erro transitório), evitando rajada simultânea na SEFAZ
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          return await tryAppsScript('POST');
        } catch (err) {
          lastError = err;
          if (err && err.code) {
            errorCode = err.code;
            if (err.code === 'SEFAZ_CAPTCHA') { captchaRequired = true; throw err; }
            if (err.code === 'SEFAZ_AUTH_REQUIRED') throw err;
            if (err.code === 'BRIDGE_OUTDATED') break; // Tenta GET abaixo (pode ser versão antiga com doGet)
          }
          if (attempt === 0 && !consultationFinished) {
            await new Promise((resolve) => setTimeout(resolve, 450));
          }
        }
      }
      // Fallback para GET (compatibilidade com implantações que só atendem GET ou erro de redirect no POST)
      if (!consultationFinished) {
        try {
          return await tryAppsScript('GET');
        } catch (getErr) {
          if (getErr && getErr.code && !errorCode) errorCode = getErr.code;
          if (getErr && getErr.code === 'SEFAZ_CAPTCHA') captchaRequired = true;
          lastError = getErr;
        }
      }
      throw lastError || new Error('Apps Script sem cupom.');
    }

    async function tryJinaReader() {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 11000);
      try {
        // Requisição CORS simples (sem headers customizados que disparam preflight OPTIONS)
        const res = await fetch(`https://r.jina.ai/${safeNfceUrl}`, {
          method: 'GET',
          signal: ctrl.signal
        });
        if (!res.ok) throw new Error(`Leitor automático: HTTP ${res.status}`);
        const text = await res.text();
        const parsed = parseIfReceipt(text, 'leitor-automatico');
        if (!parsed) {
          if (captchaRequired) {
            const cErr = new Error('A SEFAZ pediu verificação humana (CAPTCHA).');
            cErr.code = 'SEFAZ_CAPTCHA';
            throw cErr;
          }
          throw new Error('O leitor automático não reconheceu o cupom.');
        }
        return parsed;
      } catch (err) {
        if (err && err.name === 'AbortError') throw new Error('Leitor automático: tempo esgotado.');
        throw err;
      } finally { clearTimeout(timer); }
    }

    const attempts = [];
    if (isValidAppsScriptBridgeUrl(opts.sheetsUrl)) {
      attempts.push(tryAppsScriptSmart());
    }
    attempts.push(tryJinaReader());

    try {
      const winner = await withTimeout(
        Promise.any(attempts.map((p) => p.catch((err) => {
          if (err && err.code && !errorCode) errorCode = err.code;
          if (err && err.code === 'SEFAZ_CAPTCHA') captchaRequired = true;
          fetchErrors.push(err && err.message ? err.message : String(err));
          throw err;
        }))).then((result) => {
          consultationFinished = true;
          return result;
        }),
        20000,
        'Consulta automática'
      );
      if (winner) return winner;
    } catch (err) {
      consultationFinished = true;
      if (err && err.message && !/All promises were rejected/i.test(err.message)) {
        fetchErrors.push(err.message);
      }
    }

    return {
      ...baseInfo,
      success: true,
      needsManualPaste: true,
      captchaRequired,
      errorCode,
      fetchErrors
    };
  }

  const api = {
    DEFAULT_BENEFITS_CONFIG,
    setHideValues,
    PAYMENT_METHODS,
    KNOWN_MARKETS,
    RECOVERABLE_PURCHASES,
    parseCurrencyVal,
    formatCurrencyBRL,
    getPurchasePayments,
    getPaymentMethodInfo,
    getFourthBankingDay,
    getWorkingDaysInMonth,
    getNationalHolidaysDetailed,
    getStateHolidaysDetailed,
    getHolidaysRibeiraoPretoDetailed,
    getHolidaysSaoCarlosDetailed,
    getHolidaysDetailed,
    getHolidaysForMonth,
    getHolidaysByDate,
    getBenefitsConfig,
    getBenefitCreditDate,
    getBenefitCycleKey,
    getCurrentBenefitCycleKey,
    getBenefitCycleRange,
    getMonthlyBenefitDetails,
    getBenefitsHistory,
    updateMonthlyBenefitsConfig,
    closeBenefitCycleEarly,
    ensureRecoveredPurchases,
    formatCnpj,
    guessMarketNameFromCnpj,
    mapPaymentMethodToApp,
    dedupeRepeatedItemBlocks,
    parseNfceHtml,
    parseNfceDanfeText,
    parseNfceQrCodeText,
    isAllowedNfceFetchUrl,
    isValidAppsScriptBridgeUrl,
    looksLikeCaptchaPage,
    fetchNfceDetailsOnline
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasBenefits = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
