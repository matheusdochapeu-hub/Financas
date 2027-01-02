(function (root) {
  'use strict';

  const C = root.FinancasCore || (typeof require === 'function' ? require('./core.js') : null);

  const PRODUCTS = [
    {
      id: 'tesouro-reserva',
      label: 'Tesouro Reserva',
      group: 'Tesouro Direto',
      icon: '🏦',
      rateKind: 'selic',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Rende 100% da Selic, com liquidez diária e aplicação mínima de R$ 1,00. IR regressivo e custódia B3.'
    },
    {
      id: 'tesouro-selic',
      label: 'Tesouro Selic',
      group: 'Tesouro Direto',
      icon: '🏛️',
      rateKind: 'selic',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Acompanha a Selic, com liquidez diária. IR regressivo e custódia B3.'
    },
    {
      id: 'tesouro-prefixado',
      label: 'Tesouro Prefixado',
      group: 'Tesouro Direto',
      icon: '📌',
      rateKind: 'fixed',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 14.07, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Taxa fixa definida na compra. IR regressivo e custódia B3.'
    },
    {
      id: 'tesouro-ipca',
      label: 'Tesouro IPCA+',
      group: 'Tesouro Direto',
      icon: '📈',
      rateKind: 'ipca',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 14.07, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'IPCA mais juros reais. IR regressivo e custódia B3.'
    },
    {
      id: 'tesouro-educa',
      label: 'Tesouro Educa+',
      group: 'Tesouro Direto',
      icon: '🎓',
      rateKind: 'ipca',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 60,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 14.07, realAnnual: 7, inflationAnnual: 4, variableAnnual: 10 },
      description: 'IPCA mais juros reais. Depois da conversão, paga 60 parcelas mensais.'
    },
    {
      id: 'tesouro-renda',
      label: 'Tesouro RendA+',
      group: 'Tesouro Direto',
      icon: '🛡️',
      rateKind: 'ipca',
      taxKind: 'regressive',
      feeAnnualPct: 0.2,
      incomeMonths: 240,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 14.07, realAnnual: 7, inflationAnnual: 4, variableAnnual: 10 },
      description: 'IPCA mais juros reais. Depois da conversão, paga 240 parcelas mensais.'
    },
    {
      id: 'cdb',
      label: 'CDB',
      group: 'Renda Fixa',
      icon: '🏦',
      rateKind: 'cdi',
      taxKind: 'regressive',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 120, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Percentual do CDI. IR regressivo por aporte.'
    },
    {
      id: 'lci',
      label: 'LCI',
      group: 'Renda Fixa',
      icon: '🌱',
      rateKind: 'cdi',
      taxKind: 'exempt',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 90, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Percentual do CDI, com isenção de IR.'
    },
    {
      id: 'lca',
      label: 'LCA',
      group: 'Renda Fixa',
      icon: '🌾',
      rateKind: 'cdi',
      taxKind: 'exempt',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 90, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Percentual do CDI, com isenção de IR.'
    },
    {
      id: 'acoes',
      label: 'Ações',
      group: 'Renda Variável',
      icon: '📈',
      rateKind: 'variable',
      taxKind: 'profit15',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: true,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 12 },
      description: 'Ações da B3. A cotação atual do ticker pode preencher o valor inicial; a rentabilidade futura é uma premissa editável.'
    },
    {
      id: 'fii',
      label: 'FIIs',
      group: 'Renda Variável',
      icon: '🏢',
      rateKind: 'variable',
      taxKind: 'profit20',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: true,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 9 },
      description: 'Fundos imobiliários. A cotação atual do ticker pode preencher o valor inicial; a rentabilidade futura é uma premissa editável.'
    },
    {
      id: 'fundo',
      label: 'Fundos',
      group: 'Renda Variável',
      icon: '🧺',
      rateKind: 'variable',
      taxKind: 'profit15',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: true,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Fundos de investimento e ETFs. IR estimado de 15% sobre o lucro.'
    },
    {
      id: 'cripto',
      label: 'Cripto',
      group: 'Renda Variável',
      icon: '₿',
      rateKind: 'variable',
      taxKind: 'profit15',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 15 },
      description: 'Criptoativos. IR estimado de 15% sobre o lucro.'
    },
    {
      id: 'poupanca',
      label: 'Poupança',
      group: 'Outros',
      icon: '🐷',
      rateKind: 'fixed',
      taxKind: 'exempt',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 6.17, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Rendimento da poupança, com isenção de IR.'
    },
    {
      id: 'outro',
      label: 'Outro',
      group: 'Outros',
      icon: '📌',
      rateKind: 'fixed',
      taxKind: 'regressive',
      feeAnnualPct: 0,
      incomeMonths: 0,
      supportsTicker: false,
      defaults: { selicAnnual: 13.75, cdiAnnual: 13.75, cdiPercent: 100, fixedAnnual: 10, realAnnual: 7.15, inflationAnnual: 4, variableAnnual: 10 },
      description: 'Produto personalizado, com taxa e tributação editáveis.'
    }
  ];

  const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.id, product]));
  const TAX_KINDS = [
    { id: 'regressive', label: 'IR regressivo' },
    { id: 'exempt', label: 'Isento' },
    { id: 'profit15', label: '15% sobre o lucro' },
    { id: 'profit20', label: '20% sobre o lucro' }
  ];
  const TAX_KIND_MAP = new Map(TAX_KINDS.map((tax) => [tax.id, tax]));

  function clampMoney(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(100000000000, Math.round(n));
  }

  function clampMonths(value) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(1200, n);
  }

  function getProduct(productId) {
    return PRODUCT_MAP.get(String(productId || '')) || PRODUCTS[0];
  }

  function getTaxKind(taxId) {
    return TAX_KIND_MAP.get(String(taxId || '')) || TAX_KINDS[0];
  }

  function defaultParams(productId) {
    const product = getProduct(productId);
    const d = product.defaults;
    return {
      productId: product.id,
      initialCents: 0,
      monthlyCents: 50000,
      months: 60,
      targetCents: 0,
      selicAnnual: d.selicAnnual,
      cdiAnnual: d.cdiAnnual,
      cdiPercent: d.cdiPercent,
      fixedAnnual: d.fixedAnnual,
      realAnnual: d.realAnnual,
      inflationAnnual: d.inflationAnnual,
      variableAnnual: d.variableAnnual,
      feeAnnual: product.feeAnnualPct,
      taxKind: product.taxKind,
      ticker: '',
      quantity: 0,
      earlyRedemption: false,
      redemptionDate: ''
    };
  }

  function monthlyRateFromAnnual(annualPct) {
    const annual = Number(annualPct);
    if (!Number.isFinite(annual)) return 0;
    return Math.pow(1 + annual / 100, 1 / 12) - 1;
  }

  function taxRateRegressive(days) {
    const d = Math.max(0, Math.round(Number(days) || 0));
    if (d <= 180) return 0.225;
    if (d <= 360) return 0.20;
    if (d <= 720) return 0.175;
    return 0.15;
  }

  function pickRate(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function resolveRate(product, params) {
    const d = product.defaults;
    let grossAnnualPct = 0;
    let realAnnualPct = null;
    let inflationAnnualPct = null;

    if (product.rateKind === 'selic') {
      grossAnnualPct = pickRate(params.selicAnnual, d.selicAnnual);
    } else if (product.rateKind === 'fixed') {
      grossAnnualPct = pickRate(params.fixedAnnual, d.fixedAnnual);
    } else if (product.rateKind === 'ipca') {
      realAnnualPct = pickRate(params.realAnnual, d.realAnnual);
      inflationAnnualPct = pickRate(params.inflationAnnual, d.inflationAnnual);
      grossAnnualPct = ((1 + realAnnualPct / 100) * (1 + inflationAnnualPct / 100) - 1) * 100;
    } else if (product.rateKind === 'cdi') {
      const cdi = pickRate(params.cdiAnnual, d.cdiAnnual);
      const percent = pickRate(params.cdiPercent, d.cdiPercent);
      grossAnnualPct = (cdi * percent) / 100;
    } else if (product.rateKind === 'variable') {
      grossAnnualPct = pickRate(params.variableAnnual, d.variableAnnual);
    }

    const feeAnnualPct = pickRate(params.feeAnnual, product.feeAnnualPct || 0);
    const netAnnualPct = Math.max(-99.9, grossAnnualPct - feeAnnualPct);
    return { grossAnnualPct, feeAnnualPct, netAnnualPct, realAnnualPct, inflationAnnualPct };
  }

  function simulate(params) {
    const product = getProduct(params && params.productId);
    const months = clampMonths(params && params.months);
    const initialCents = clampMoney(params && params.initialCents);
    const monthlyCents = clampMoney(params && params.monthlyCents);
    const targetCents = clampMoney(params && params.targetCents);
    const rates = resolveRate(product, params || {});
    const monthlyRate = monthlyRateFromAnnual(rates.netAnnualPct);
    const grossMonthlyRate = monthlyRateFromAnnual(rates.grossAnnualPct);
    const taxKind = TAX_KIND_MAP.has(String(params && params.taxKind))
      ? String(params.taxKind)
      : product.taxKind;
    const totalInvestedCents = initialCents + monthlyCents * months;
    let finalNoFeeCents = 0;
    let finalAfterFeeCents = 0;
    let regressiveTaxCents = 0;

    const applyContribution = (amountCents, holdingMonths) => {
      if (amountCents <= 0) return;
      const futureNoFee = amountCents * Math.pow(1 + grossMonthlyRate, holdingMonths);
      const future = amountCents * Math.pow(1 + monthlyRate, holdingMonths);
      finalNoFeeCents += futureNoFee;
      finalAfterFeeCents += future;
      if (taxKind === 'regressive') {
        const profit = future - amountCents;
        if (profit > 0) {
          const holdingDays = Math.max(1, Math.round(holdingMonths * 30.4375));
          regressiveTaxCents += profit * taxRateRegressive(holdingDays);
        }
      }
    };

    if (initialCents > 0) applyContribution(initialCents, months);
    if (monthlyCents > 0) {
      for (let monthIndex = 0; monthIndex < months; monthIndex++) {
        applyContribution(monthlyCents, months - monthIndex);
      }
    }

    let taxCents = 0;
    if (taxKind === 'regressive') taxCents = regressiveTaxCents;
    else if (taxKind === 'profit15') taxCents = Math.max(0, finalAfterFeeCents - totalInvestedCents) * 0.15;
    else if (taxKind === 'profit20') taxCents = Math.max(0, finalAfterFeeCents - totalInvestedCents) * 0.20;

    const netFinalCents = Math.max(0, finalAfterFeeCents - taxCents);
    const feeCostCents = Math.max(0, finalNoFeeCents - finalAfterFeeCents);
    const grossProfitCents = finalNoFeeCents - totalInvestedCents;
    const netProfitCents = netFinalCents - totalInvestedCents;
    const netReturnPct = totalInvestedCents > 0 ? (netProfitCents / totalInvestedCents) * 100 : 0;

    let income = null;
    if (product.incomeMonths > 0 && !(params && params.earlyRedemption)) {
      const realAnnualPct = rates.realAnnualPct === null ? 7 : rates.realAnnualPct;
      const inflationAnnualPct = rates.inflationAnnualPct === null ? 4 : rates.inflationAnnualPct;
      const realMonthlyRate = monthlyRateFromAnnual(realAnnualPct);
      const inflationFactor = Math.pow(1 + inflationAnnualPct / 100, months / 12);
      const realBalance = inflationFactor > 0 ? netFinalCents / inflationFactor : netFinalCents;
      const incomeMonths = product.incomeMonths;
      let incomeRealCents;
      if (Math.abs(realMonthlyRate) < 1e-12) {
        incomeRealCents = realBalance / incomeMonths;
      } else {
        incomeRealCents = realBalance * realMonthlyRate / (1 - Math.pow(1 + realMonthlyRate, -incomeMonths));
      }
      income = {
        months: incomeMonths,
        realCents: Math.max(0, Math.round(incomeRealCents)),
        firstCents: Math.max(0, Math.round(incomeRealCents * inflationFactor)),
        realAnnualPct,
        inflationAnnualPct
      };
    }

    return {
      productId: product.id,
      product,
      months,
      initialCents,
      monthlyCents,
      totalInvestedCents,
      finalNoFeeCents: Math.round(finalNoFeeCents),
      finalAfterFeeCents: Math.round(finalAfterFeeCents),
      feeCostCents: Math.round(feeCostCents),
      taxCents: Math.round(taxCents),
      netFinalCents: Math.round(netFinalCents),
      grossProfitCents: Math.round(grossProfitCents),
      netProfitCents: Math.round(netProfitCents),
      netReturnPct,
      monthlyRate,
      grossAnnualPct: rates.grossAnnualPct,
      feeAnnualPct: rates.feeAnnualPct,
      netAnnualPct: rates.netAnnualPct,
      taxKind,
      targetCents,
      targetReached: targetCents > 0 && netFinalCents >= targetCents,
      income
    };
  }

  function requiredMonthlyCents(params) {
    const targetCents = clampMoney(params && params.targetCents);
    if (targetCents <= 0) return 0;
    const months = clampMonths(params && params.months);
    const base = { ...(params || {}), monthlyCents: 0, targetCents };
    const baseResult = simulate(base);
    if (baseResult.netFinalCents >= targetCents) return 0;

    let high = Math.max(1, Math.ceil(targetCents / months));
    let highResult = simulate({ ...base, monthlyCents: high });
    while (highResult.netFinalCents < targetCents && high < 100000000000) {
      high *= 2;
      highResult = simulate({ ...base, monthlyCents: high });
    }
    if (highResult.netFinalCents < targetCents) return null;

    let low = 0;
    for (let i = 0; i < 60; i++) {
      const mid = Math.floor((low + high) / 2);
      const result = simulate({ ...base, monthlyCents: mid });
      if (result.netFinalCents >= targetCents) high = mid;
      else low = mid + 1;
    }
    return Math.max(0, Math.round(high));
  }

  function compare(params, options) {
    const source = params || {};
    const monthCount = clampMonths(source.months);
    const targetCents = clampMoney(source.targetCents);
    const selectedId = getProduct(source.productId).id;
    const products = options && Array.isArray(options.products) ? options.products : PRODUCTS;
    const rows = products.map((product) => {
      const selected = product.id === selectedId;
      const rowParams = selected
        ? { ...source, productId: product.id, months: monthCount, targetCents }
        : {
          ...defaultParams(product.id),
          productId: product.id,
          initialCents: clampMoney(source.initialCents),
          monthlyCents: clampMoney(source.monthlyCents),
          months: monthCount,
          targetCents
        };
      const result = simulate(rowParams);
      const monthlyRequiredCents = targetCents > 0 ? requiredMonthlyCents({ ...rowParams, targetCents }) : 0;
      return { product, result, requiredMonthlyCents: monthlyRequiredCents, isSelected: selected };
    });
    rows.sort((a, b) => b.result.netFinalCents - a.result.netFinalCents || a.product.label.localeCompare(b.product.label, 'pt-BR'));
    return rows;
  }

  function monthsBetweenDates(startISO, endISO) {
    if (!C || typeof C.isValidDateISO !== 'function' || typeof C.diffDaysISO !== 'function') return 0;
    if (!C.isValidDateISO(startISO) || !C.isValidDateISO(endISO)) return 0;
    const days = C.diffDaysISO(startISO, endISO);
    if (!Number.isFinite(days) || days <= 0) return 0;
    return Math.max(1, Math.round(days / 30.4375));
  }

  const api = {
    PRODUCTS,
    TAX_KINDS,
    getProduct,
    getTaxKind,
    defaultParams,
    monthlyRateFromAnnual,
    taxRateRegressive,
    resolveRate,
    simulate,
    requiredMonthlyCents,
    compare,
    monthsBetweenDates
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasInvest = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
