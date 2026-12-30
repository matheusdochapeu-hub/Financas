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

  function getNationalBankingHolidays(year) {
    const holidays = new Set();
    const add = (m, d) => holidays.add(`${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    add(1, 1); add(4, 21); add(5, 1); add(9, 7); add(10, 12);
    add(11, 2); add(11, 15); add(11, 20); add(12, 25);
    const easter = getEasterDate(year);
    [-47, -2, 60].forEach((off) => {
      const dt = new Date(easter.getTime());
      dt.setDate(dt.getDate() + off);
      holidays.add(localDateStr(dt));
    });
    return holidays;
  }

  function getHolidaysSaoCarlos(year) {
    const holidays = getNationalBankingHolidays(year);
    const add = (m, d) => holidays.add(`${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    add(7, 9);
    add(8, 15);
    add(11, 4);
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
    const merged = new Map();
    for (const h of [
      ...getNationalHolidaysDetailed(year),
      ...getStateHolidaysDetailed(year),
      ...getHolidaysRibeiraoPretoDetailed(year),
      ...getHolidaysSaoCarlosDetailed(year)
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
    return Array.from(merged.values()).sort((a, b) => a.date.localeCompare(b.date) || a.scope.localeCompare(b.scope));
  }

  function getHolidaysForMonth(year, monthIdx) {
    const prefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}-`;
    return getHolidaysDetailed(year).filter((h) => h.date.startsWith(prefix));
  }

  function getHolidaysByDate(year) {
    const map = {};
    for (const h of getHolidaysDetailed(year)) {
      if (!map[h.date]) map[h.date] = [];
      map[h.date].push(h);
    }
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
    return {
      vaFixedAmount: base.vaFixedAmount !== undefined ? Number(base.vaFixedAmount) : DEFAULT_BENEFITS_CONFIG.vaFixedAmount,
      vrDailyAmount: base.vrDailyAmount !== undefined ? Number(base.vrDailyAmount) : DEFAULT_BENEFITS_CONFIG.vrDailyAmount,
      creditBusinessDay: 4,
      city: base.city || DEFAULT_BENEFITS_CONFIG.city,
      monthlyDays: { ...DEFAULT_BENEFITS_CONFIG.monthlyDays, ...(base.monthlyDays || {}) },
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

  function getMonthlyBenefitDetails(state, targetCycleKey, refDate) {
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
    const vaDeposit = round2(vaBaseFixed);

    let vaRollover = 0;
    let vrRollover = 0;
    if (cfg.monthlyRolloverOverrides[cycleKey]) {
      const ov = cfg.monthlyRolloverOverrides[cycleKey];
      if (ov.vaRollover !== undefined) vaRollover = Number(ov.vaRollover);
      if (ov.vrRollover !== undefined) vrRollover = Number(ov.vrRollover);
    } else {
      const prev = new Date(year, month - 2, 1);
      const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
      const prevEnd = cfg.monthlyEndingBalances[prevKey];
      if (prevEnd) {
        if (prevEnd.vaEndingBalance !== undefined) vaRollover = Number(prevEnd.vaEndingBalance);
        if (prevEnd.vrEndingBalance !== undefined) vrRollover = Number(prevEnd.vrEndingBalance);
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
    if (updates.vaFixed !== undefined) cfg.vaFixedAmount = Number(updates.vaFixed);
    if (updates.vrDaily !== undefined) cfg.vrDailyAmount = Number(updates.vrDaily);
    if (updates.creditDate) cfg.monthlyCreditDates[monthKey] = updates.creditDate;
    if (updates.vaRollover !== undefined || updates.vrRollover !== undefined) {
      cfg.monthlyRolloverOverrides[monthKey] = {
        ...(cfg.monthlyRolloverOverrides[monthKey] || {}),
        ...(updates.vaRollover !== undefined ? { vaRollover: Number(updates.vaRollover) } : {}),
        ...(updates.vrRollover !== undefined ? { vrRollover: Number(updates.vrRollover) } : {})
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
      cfg.monthlyRolloverOverrides[nextCycleKey] = { vaRollover: vaFinal, vrRollover: vrFinal };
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
      const tm = htmlString.match(/totalNumb\s+txtMax[^>]*>([\d,.]+)</i);
      if (tm) totalAmount = parseCurrencyVal(tm[1]);
      else if (deduped.length) totalAmount = round2(deduped.reduce((s, it) => s + (it.totalPrice || 0), 0));
    }
    if (!marketName && cnpj) marketName = guessMarketNameFromCnpj(cnpj) || `Mercado (${cnpj})`;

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

  function parseNfceQrCodeText(rawText) {
    if (!rawText || typeof rawText !== 'string') throw new Error('QR Code vazio.');
    const text = rawText.trim();
    if (text.includes('<tr') || text.includes('txtTit') || text.includes('txtTopo')) {
      const parsed = parseNfceHtml(text);
      if (parsed && (parsed.items.length || parsed.total > 0)) return parsed;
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
    if (chNFe.length === 44) {
      const aa = chNFe.slice(2, 4);
      const mm = chNFe.slice(4, 6);
      cnpj = chNFe.slice(6, 20);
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

    if (chNFe) {
      const known = RECOVERABLE_PURCHASES.find((r) => r.nfeKey === chNFe);
      if (known) return JSON.parse(JSON.stringify({ ...known, success: true, rawUrl: text.startsWith('http') ? text : '' }));
    }

    const marketName = guessMarketNameFromCnpj(cnpj) || (cnpj ? `Supermercado (${formatCnpj(cnpj)})` : 'Supermercado');
    return {
      success: true,
      rawUrl: text.startsWith('http') ? text : '',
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

  async function fetchNfceDetailsOnline(url, options) {
    const opts = options || {};
    const baseInfo = url && url.startsWith('http') ? parseNfceQrCodeText(url) : {};
    if (!url || !isAllowedNfceFetchUrl(url)) return { ...baseInfo, success: false };

    const parseIfReceipt = (html, source) => {
      if (!html || !/txtTopo|txtTit|Item\s*\+\s*\d+|totalNumb|NFC-e|Nota Fiscal/i.test(html)) return null;
      const parsed = parseNfceHtml(html);
      if (!parsed || (!parsed.items.length && parsed.total <= 0)) return null;
      return { ...baseInfo, ...parsed, success: true, rawUrl: url, source };
    };

    const attempts = [];
    if (opts.sheetsUrl && /^https:\/\/script\.google\.com\/macros\/s\//.test(opts.sheetsUrl)) {
      attempts.push((async () => {
        const safeNfceUrl = String(url).replace(/\|/g, '%7C').replace(/ /g, '%20');
        const res = await fetch(opts.sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'fetchNfce', url: safeNfceUrl, token: opts.sheetsToken || '' })
        });
        const data = await res.json();
        const parsed = data && data.html ? parseIfReceipt(data.html, 'apps-script') : null;
        if (!parsed) throw new Error('Apps Script sem cupom');
        return parsed;
      })());
    }

    attempts.push((async () => {
      const safeUrl = String(url).replace(/\|/g, '%7C').replace(/ /g, '%20');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      try {
        const res = await fetch(`https://r.jina.ai/${safeUrl}`, {
          headers: { Accept: 'text/plain', 'X-Return-Format': 'html' },
          signal: ctrl.signal
        });
        const html = await res.text();
        const parsed = parseIfReceipt(html, 'r.jina.ai');
        if (!parsed) throw new Error('Jina sem cupom');
        return parsed;
      } finally { clearTimeout(timer); }
    })());

    try {
      return await Promise.any(attempts);
    } catch {
      return { ...baseInfo, success: true, needsManualPaste: true };
    }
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
    parseNfceQrCodeText,
    isAllowedNfceFetchUrl,
    fetchNfceDetailsOnline
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasBenefits = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
