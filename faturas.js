'use strict';

(function (root) {
  const MNS_ANCHOR_YEAR = 2026;
  const MNS_ANCHOR_MONTH = 9; // Set/2026 = 0; Out/2026 = 1
  const MONTH_NAMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const DEFAULT_FATURA_PROFILE = {
    meta: 3000,
    selic: 13.75,
    cambio: 5.55,
    milhas: 2.2,
    milhaVal: 0.03
  };

  // Dados históricos canônicos do Faturas (Out/2026 a Out/2027)
  const BASE_ITEMS = [
    { d: 'Casa Almeida 5/5', v: 101.88, de: 1, ate: 1, tag: 'parc' },
    { d: 'Maravilhas do Lar 2/2', v: 57.47, de: 1, ate: 1, tag: 'parc' },
    { d: 'Black Creek 3/4', v: 64.48, de: 1, ate: 1, tag: 'parc' },
    { d: 'S V Comercio 2/2', v: 97.46, de: 1, ate: 1, tag: 'parc' },
    { d: 'Globoplay 8/12', v: 22.90, de: 1, ate: 1, tag: 'parc' },
    { d: 'Estratégia 3/12', v: 48.93, de: 1, ate: 1, tag: 'parc' },
    { d: 'Amazon 3/3', v: 73.30, de: 1, ate: 1, tag: 'parc' },
    { d: 'Petlove Clube 10/12', v: 9.99, de: 1, ate: 1, tag: 'parc' },
    { d: 'Tennis One 4/5', v: 79.99, de: 1, ate: 1, tag: 'parc' },
    { d: 'Black Creek 3/4 (2)', v: 94.97, de: 1, ate: 1, tag: 'parc' },
    { d: 'Petlove NuPay 2/2', v: 206.40, de: 1, ate: 1, tag: 'parc' },
    { d: 'Studio Rocha 4/6', v: 350.00, de: 1, ate: 1, tag: 'parc' },
    { d: 'Quiosque Ribeirão 2/2', v: 57.49, de: 1, ate: 1, tag: 'parc' },
    { d: 'Maravilhas do Lar 2/2 (2)', v: 93.43, de: 1, ate: 1, tag: 'parc' },
    { d: 'Casas Bahia 10/10', v: 203.95, de: 1, ate: 1, tag: 'parc' },
    { d: 'Tennis One 3/4', v: 49.99, de: 1, ate: 1, tag: 'parc' },
    { d: 'Le Sac 4/4', v: 62.99, de: 1, ate: 1, tag: 'parc' },
    { d: 'Converse Dom Pedro 5/6', v: 124.96, de: 1, ate: 1, tag: 'parc' },
    { d: 'Gelatto Borelli', v: 66.00, de: 1, ate: 1, tag: 'var' },
    { d: 'Estacionamento', v: 17.50, de: 1, ate: 1, tag: 'var' },
    { d: 'Rd Saude Online (1)', v: 88.28, de: 1, ate: 1, tag: 'var' },
    { d: 'Mercadolivre', v: 67.64, de: 1, ate: 1, tag: 'var' },
    { d: 'Rd Saude Online (2)', v: 116.94, de: 1, ate: 1, tag: 'var' },
    { d: 'Claro Flex', v: 44.99, de: 1, ate: 1, tag: 'var' },
    { d: 'Shopping Ribeirão', v: 39.80, de: 1, ate: 1, tag: 'var' },
    { d: 'Bagaggio 1/2', v: 62.43, de: 1, ate: 1, tag: 'parc' },
    { d: 'Pernambucanas 1/3', v: 113.31, de: 1, ate: 1, tag: 'parc' },
    { d: 'Tennis One 1/10', v: 157.07, de: 1, ate: 1, tag: 'parc' },
    { d: 'Tramontina', v: 25.90, de: 1, ate: 1, tag: 'var' },
    { d: 'Divai Utilidades', v: 161.94, de: 1, ate: 1, tag: 'var' },
    { d: 'Caedu', v: 19.99, de: 1, ate: 1, tag: 'var' },
    { d: 'Estac Shopping (2)', v: 26.50, de: 1, ate: 1, tag: 'var' },
    { d: 'Inovathi 1/3', v: 60.01, de: 1, ate: 1, tag: 'parc' },
    { d: 'Pernambucanas (avulso)', v: 59.99, de: 1, ate: 1, tag: 'var' },
    { d: 'Lupofranquia 1/3', v: 262.88, de: 1, ate: 1, tag: 'parc' },
    { d: 'Sigapay', v: 3.00, de: 1, ate: 1, tag: 'var' },
    { d: 'Cotton On 1/3', v: 69.97, de: 1, ate: 1, tag: 'parc' },
    { d: 'Borelli (1)', v: 46.00, de: 1, ate: 1, tag: 'var' },
    { d: 'Borelli (2)', v: 28.00, de: 1, ate: 1, tag: 'var' },
    { d: 'Corrida Sampa 1/3', v: 79.31, de: 1, ate: 1, tag: 'parc' },
    { d: 'Tennis One 4/4', v: 49.99, de: 2, ate: 2, tag: 'parc' },
    { d: 'Cotton On 2/3', v: 69.97, de: 2, ate: 2, tag: 'parc' },
    { d: 'Converse Dom Pedro 6/6', v: 124.96, de: 2, ate: 2, tag: 'parc' },
    { d: 'Pernambucanas 2/3', v: 113.31, de: 2, ate: 2, tag: 'parc' },
    { d: 'Bagaggio 2/2', v: 62.42, de: 2, ate: 2, tag: 'parc' },
    { d: 'Tennis One 2/10', v: 156.99, de: 2, ate: 2, tag: 'parc' },
    { d: 'Inovathi 2/3', v: 59.99, de: 2, ate: 2, tag: 'parc' },
    { d: 'Lupofranquia 2/3', v: 262.86, de: 2, ate: 2, tag: 'parc' },
    { d: 'Tennis One 5/5', v: 79.99, de: 2, ate: 2, tag: 'parc' },
    { d: 'Black Creek 4/4', v: 94.97, de: 2, ate: 2, tag: 'parc' },
    { d: 'Studio Rocha 5/6', v: 350.00, de: 2, ate: 2, tag: 'parc' },
    { d: 'Black Creek 4/4 (2)', v: 64.48, de: 2, ate: 2, tag: 'parc' },
    { d: 'Globoplay 9/12', v: 22.90, de: 2, ate: 2, tag: 'parc' },
    { d: 'Estratégia 4/12', v: 48.93, de: 2, ate: 2, tag: 'parc' },
    { d: 'Petlove Clube 11/12', v: 9.99, de: 2, ate: 2, tag: 'parc' },
    { d: 'Corrida Sampa 2/3', v: 79.31, de: 2, ate: 2, tag: 'parc' },
    { d: 'Pernambucanas 3/3', v: 113.31, de: 3, ate: 3, tag: 'parc' },
    { d: 'Cotton On 3/3', v: 69.97, de: 3, ate: 3, tag: 'parc' },
    { d: 'Tennis One 3/10', v: 156.99, de: 3, ate: 3, tag: 'parc' },
    { d: 'Inovathi 3/3', v: 59.99, de: 3, ate: 3, tag: 'parc' },
    { d: 'Lupofranquia 3/3', v: 262.86, de: 3, ate: 3, tag: 'parc' },
    { d: 'Studio Rocha 6/6', v: 350.00, de: 3, ate: 3, tag: 'parc' },
    { d: 'Globoplay 10/12', v: 22.90, de: 3, ate: 3, tag: 'parc' },
    { d: 'Estratégia 5/12', v: 48.93, de: 3, ate: 3, tag: 'parc' },
    { d: 'Petlove Clube 12/12', v: 9.99, de: 3, ate: 3, tag: 'parc' },
    { d: 'Corrida Sampa 3/3', v: 79.31, de: 3, ate: 3, tag: 'parc' },
    { d: 'Studio Rocha 1/6 (nova)', v: 350.00, de: 4, ate: 4, tag: 'parc' },
    { d: 'Globoplay 11/12', v: 22.90, de: 4, ate: 4, tag: 'parc' },
    { d: 'Petlove Clube 1/12 (nova)', v: 9.99, de: 4, ate: 4, tag: 'parc' },
    { d: 'Tennis One 4/10', v: 156.99, de: 4, ate: 4, tag: 'parc' },
    { d: 'Tennis One 5/10', v: 156.99, de: 5, ate: 5, tag: 'parc' },
    { d: 'Tennis One 6/10', v: 156.99, de: 6, ate: 6, tag: 'parc' },
    { d: 'Tennis One 7/10', v: 156.99, de: 7, ate: 7, tag: 'parc' },
    { d: 'Tennis One 8/10', v: 156.99, de: 8, ate: 8, tag: 'parc' },
    { d: 'Tennis One 9/10', v: 156.99, de: 9, ate: 9, tag: 'parc' },
    { d: 'Tennis One 10/10', v: 156.99, de: 10, ate: 10, tag: 'parc' },
    { d: 'Estratégia 6/12', v: 48.93, de: 4, ate: 4, tag: 'parc' },
    { d: 'Estratégia 7/12', v: 48.93, de: 5, ate: 5, tag: 'parc' },
    { d: 'Estratégia 8/12', v: 48.93, de: 6, ate: 6, tag: 'parc' },
    { d: 'Estratégia 9/12', v: 48.93, de: 7, ate: 7, tag: 'parc' },
    { d: 'Estratégia 10/12', v: 48.93, de: 8, ate: 8, tag: 'parc' },
    { d: 'Estratégia 11/12', v: 48.93, de: 9, ate: 9, tag: 'parc' },
    { d: 'Estratégia 12/12', v: 48.93, de: 10, ate: 10, tag: 'parc' },
    { d: 'Studio Rocha 2/6 (nova)', v: 350.00, de: 5, ate: 5, tag: 'parc' },
    { d: 'Studio Rocha 3/6 (nova)', v: 350.00, de: 6, ate: 6, tag: 'parc' },
    { d: 'Studio Rocha 4/6 (nova)', v: 350.00, de: 7, ate: 7, tag: 'parc' },
    { d: 'Studio Rocha 5/6 (nova)', v: 350.00, de: 8, ate: 8, tag: 'parc' },
    { d: 'Studio Rocha 6/6 (nova)', v: 350.00, de: 9, ate: 9, tag: 'parc' },
    { d: 'Globoplay 12/12', v: 22.90, de: 5, ate: 5, tag: 'parc' },
    { d: 'Petlove Clube 2/12', v: 9.99, de: 5, ate: 12, tag: 'parc' }
  ];

  // Categorias herdadas do Faturas + mapeamento para categorização geral (cartão, débito, pix, dinheiro, etc.)
  const DEFAULT_CATEGORIES = [
    { id: 'alim', name: 'Alimentação & Gastronomia', label: 'Alimentação & Gastronomia', emoji: '🍽️', color: '#2E7D32', coreCat: 'alimentacao' },
    { id: 'moda', name: 'Vestuário & Moda', label: 'Vestuário & Moda', emoji: '👕', color: '#C2185B', coreCat: 'lazer' },
    { id: 'saude', name: 'Saúde, Fitness & Cuidados', label: 'Saúde, Fitness & Cuidados', emoji: '🩺', color: '#C62828', coreCat: 'saude' },
    { id: 'casa', name: 'Casa & Utilidades', label: 'Casa & Utilidades', emoji: '🏠', color: '#B5542E', coreCat: 'casa' },
    { id: 'servicos', name: 'Serviços & Assinaturas', label: 'Serviços & Assinaturas', emoji: '🧾', color: '#6A1B9A', coreCat: 'casa' },
    { id: 'pets', name: 'Pets & Animais', label: 'Pets & Animais', emoji: '🐾', color: '#D84315', coreCat: 'pets' },
    { id: 'transp', name: 'Transporte & Viagem', label: 'Transporte & Viagem', emoji: '🚗', color: '#1565C0', coreCat: 'carro' },
    { id: 'compras', name: 'Compras & Variados', label: 'Compras & Variados', emoji: '🛍️', color: '#EF6C00', coreCat: 'lazer' },
    { id: 'invest', name: 'Investimentos & Reserva', label: 'Investimentos & Reserva', emoji: '📈', color: '#00695C', coreCat: 'investimentos' },
    { id: 'outros', name: 'Outros', label: 'Outros', emoji: '📌', color: '#455A64', coreCat: 'casa' }
  ];

  const DEFAULT_CAT_RULES = [
    { match: 'mercadolivre', cat: 'compras' }, { match: 'mercado livre', cat: 'compras' },
    { match: 'amazon', cat: 'compras' }, { match: 'shopee', cat: 'compras' },
    { match: 'aliexpress', cat: 'compras' }, { match: 'shopping', cat: 'compras' },
    { match: 'kabum', cat: 'compras' }, { match: 'magalu', cat: 'compras' },
    { match: 'borelli', cat: 'alim' }, { match: 'gelatto', cat: 'alim' },
    { match: 'quiosque', cat: 'alim' }, { match: 'ifood', cat: 'alim' },
    { match: 'restaurante', cat: 'alim' }, { match: 'burger', cat: 'alim' },
    { match: 'padaria', cat: 'alim' }, { match: 'supermercado', cat: 'alim' },
    { match: 'mercado', cat: 'alim' }, { match: 'savegnago', cat: 'alim' },
    { match: 'carrefour', cat: 'alim' }, { match: 'atacadao', cat: 'alim' },
    { match: 'tenda', cat: 'alim' }, { match: 'hortifruti', cat: 'alim' },
    { match: 'cafe', cat: 'alim' },
    { match: 'café', cat: 'alim' }, { match: 'outback', cat: 'alim' },
    { match: 'tennis one', cat: 'moda' }, { match: 'converse', cat: 'moda' },
    { match: 'cotton on', cat: 'moda' }, { match: 'pernambucanas', cat: 'moda' },
    { match: 'lupo', cat: 'moda' }, { match: 'caedu', cat: 'moda' },
    { match: 'black creek', cat: 'moda' }, { match: 'bagaggio', cat: 'moda' },
    { match: 'inovathi', cat: 'moda' }, { match: 'le sac', cat: 'moda' },
    { match: 'zara', cat: 'moda' }, { match: 'nike', cat: 'moda' }, { match: 'adidas', cat: 'moda' },
    { match: 'studio rocha', cat: 'saude' }, { match: 'rd saude', cat: 'saude' },
    { match: 'raia', cat: 'saude' }, { match: 'drogasil', cat: 'saude' },
    { match: 'drogaria', cat: 'saude' }, { match: 'farmacia', cat: 'saude' },
    { match: 'farmácia', cat: 'saude' }, { match: 'corrida', cat: 'saude' },
    { match: 'academia', cat: 'saude' }, { match: 'smart fit', cat: 'saude' },
    { match: 'consulta', cat: 'saude' }, { match: 'dentista', cat: 'saude' },
    { match: 'casa almeida', cat: 'casa' }, { match: 'maravilhas do lar', cat: 'casa' },
    { match: 'tramontina', cat: 'casa' }, { match: 'divai', cat: 'casa' },
    { match: 'cobertura', cat: 'casa' }, { match: 'casas bahia', cat: 'casa' },
    { match: 's v comercio', cat: 'casa' }, { match: 'leroy', cat: 'casa' },
    { match: 'aluguel', cat: 'casa' }, { match: 'energia', cat: 'casa' },
    { match: 'agua', cat: 'casa' }, { match: 'internet', cat: 'casa' },
    { match: 'petlove', cat: 'pets' }, { match: 'cobasi', cat: 'pets' },
    { match: 'petz', cat: 'pets' }, { match: 'veterinar', cat: 'pets' },
    { match: 'racao', cat: 'pets' }, { match: 'ração', cat: 'pets' },
    { match: 'claro', cat: 'servicos' }, { match: 'vivo', cat: 'servicos' },
    { match: 'tim', cat: 'servicos' }, { match: 'globoplay', cat: 'servicos' },
    { match: 'estrategia', cat: 'servicos' }, { match: 'estratégia', cat: 'servicos' },
    { match: 'netflix', cat: 'servicos' }, { match: 'spotify', cat: 'servicos' },
    { match: 'youtube', cat: 'servicos' }, { match: 'apple', cat: 'servicos' },
    { match: 'google', cat: 'servicos' }, { match: 'chatgpt', cat: 'servicos' },
    { match: 'estacionamento', cat: 'transp' }, { match: 'estac', cat: 'transp' },
    { match: 'sigapay', cat: 'transp' }, { match: 'uber', cat: 'transp' },
    { match: '99app', cat: 'transp' }, { match: 'posto', cat: 'transp' },
    { match: 'gasolina', cat: 'transp' }, { match: 'combustivel', cat: 'transp' },
    { match: 'sem parar', cat: 'transp' }, { match: 'pedagio', cat: 'transp' },
    { match: 'carona', cat: 'transp' },
    { match: 'tesouro', cat: 'invest' }, { match: 'cdb', cat: 'invest' },
    { match: 'previdencia', cat: 'invest' }, { match: 'reserva', cat: 'invest' }
  ];

  const CORE_TO_FATURAS_CAT = {
    casa: 'casa',
    carro: 'transp',
    pets: 'pets',
    alimentacao: 'alim',
    lazer: 'compras',
    saude: 'saude',
    investimentos: 'invest'
  };

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function createEmptyFaturasData() {
    return {
      profile: { ...DEFAULT_FATURA_PROFILE },
      useMiles: true,
      useBudget: true,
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
  }

  function ensureFaturasState(state) {
    if (!state.faturas || typeof state.faturas !== 'object') {
      state.faturas = createEmptyFaturasData();
    } else {
      const d = createEmptyFaturasData();
      state.faturas = {
        ...d,
        ...state.faturas,
        profile: { ...d.profile, ...(state.faturas.profile || {}) },
        extraItems: Array.isArray(state.faturas.extraItems) ? state.faturas.extraItems : [],
        simItems: Array.isArray(state.faturas.simItems) ? state.faturas.simItems : [],
        deletedSimKeys: state.faturas.deletedSimKeys && typeof state.faturas.deletedSimKeys === 'object' && !Array.isArray(state.faturas.deletedSimKeys) ? state.faturas.deletedSimKeys : {},
        deletedExtraKeys: state.faturas.deletedExtraKeys && typeof state.faturas.deletedExtraKeys === 'object' && !Array.isArray(state.faturas.deletedExtraKeys) ? state.faturas.deletedExtraKeys : {},
        overrides: state.faturas.overrides && typeof state.faturas.overrides === 'object' ? state.faturas.overrides : {},
        monthStatus: state.faturas.monthStatus && typeof state.faturas.monthStatus === 'object' ? state.faturas.monthStatus : {},
        purchHist: Array.isArray(state.faturas.purchHist) ? state.faturas.purchHist : [],
        userCategories: Array.isArray(state.faturas.userCategories) ? state.faturas.userCategories : [],
        userCatRules: Array.isArray(state.faturas.userCatRules) ? state.faturas.userCatRules : [],
        itemCatMap: state.faturas.itemCatMap && typeof state.faturas.itemCatMap === 'object' ? state.faturas.itemCatMap : {},
        itemNotes: state.faturas.itemNotes && typeof state.faturas.itemNotes === 'object' ? state.faturas.itemNotes : {},
        categoryEdits: state.faturas.categoryEdits && typeof state.faturas.categoryEdits === 'object' && !Array.isArray(state.faturas.categoryEdits) ? state.faturas.categoryEdits : {}
      };
    }
    dedupeSimItems(state.faturas);
    return state.faturas;
  }

  function getMonthName(mIdx) {
    const totalMonths = (MNS_ANCHOR_MONTH - 1) + mIdx;
    const year = MNS_ANCHOR_YEAR + Math.floor(totalMonths / 12);
    let monthIdx = totalMonths % 12;
    if (monthIdx < 0) { monthIdx += 12; }
    return `${MONTH_NAMES[monthIdx]}/${year}`;
  }

  function mIdxToMonthKey(mIdx) {
    const totalMonths = (MNS_ANCHOR_MONTH - 1) + mIdx;
    const year = MNS_ANCHOR_YEAR + Math.floor(totalMonths / 12);
    let monthIdx = totalMonths % 12;
    if (monthIdx < 0) monthIdx += 12;
    return `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  }

  function monthKeyToMIdx(monthKey) {
    const [y, m] = String(monthKey || '').split('-').map(Number);
    if (!y || !m) return 1;
    return (y - MNS_ANCHOR_YEAR) * 12 + (m - MNS_ANCHOR_MONTH);
  }

  // Competência dos gastos no cartão: compras feitas em monthKey (ex.: 2026-12) vencem na fatura do mês seguinte (Jan/2027 = 4).
  function spendMonthKeyToInvoiceMIdx(monthKey) {
    return monthKeyToMIdx(monthKey) + 1;
  }

  // Fatura mIdx (ex.: Jan/2027 = 4) agrupa gastos feitos no mês anterior (2026-12).
  function invoiceMIdxToSpendMonthKey(mIdx) {
    return mIdxToMonthKey((Number(mIdx) || 1) - 1);
  }

  function getCurrentMonthIndex(refDate) {
    const now = refDate || new Date();
    const idx = (now.getFullYear() - MNS_ANCHOR_YEAR) * 12 + (now.getMonth() + 1 - MNS_ANCHOR_MONTH);
    return idx < 1 ? 1 : idx;
  }

  function getFirstOpenMonth(faturas, refDate) {
    const cur = getCurrentMonthIndex(refDate);
    const ms = (faturas && faturas.monthStatus) || {};
    for (let m = 1; m <= cur + 24; m++) {
      const st = ms[m];
      if (st !== 'paga' && st !== 'fechada' && m >= cur) return m;
    }
    return cur;
  }

  function getDefaultInvoiceMonth(faturas, refDate) {
    const now = refDate || new Date();
    let idx = getCurrentMonthIndex(now);
    if (now.getDate() >= 10) idx += 1;
    const first = getFirstOpenMonth(faturas, now);
    return idx < first ? first : idx;
  }

  function getMaxActiveMonth(faturas, refDate) {
    const curM = getCurrentMonthIndex(refDate);
    let maxM = Math.max(curM + 11, 12);
    BASE_ITEMS.forEach((it) => { if (it.ate > maxM) maxM = it.ate; });
    (faturas.extraItems || []).forEach((it) => { if (it.ate > maxM) maxM = it.ate; });
    (faturas.simItems || []).forEach((it) => { if (it.ate > maxM) maxM = it.ate; });
    return maxM;
  }

  function overKey(desc, mIdx) {
    return `${desc}__${mIdx}`;
  }

  function getMonthItems(faturas, mIdx) {
    const f = faturas || createEmptyFaturasData();
    const overrides = f.overrides || {};
    const result = [];
    for (let i = 0; i < BASE_ITEMS.length; i++) {
      const it = BASE_ITEMS[i];
      if (mIdx >= it.de && mIdx <= it.ate) {
        const key = overKey(it.d, mIdx);
        const val = Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : it.v;
        if (val < 0) continue;
        result.push({ desc: it.d, val, tag: it.tag, isBase: true, key, origVal: it.v, baseIdx: i, de: it.de, ate: it.ate });
      }
    }
    (f.extraItems || []).forEach((it, i) => {
      if (mIdx >= it.de && mIdx <= it.ate) {
        result.push({ desc: it.desc, val: it.val, tag: 'extra', isExtra: true, extraIdx: i, de: it.de, ate: it.ate });
      }
    });
    (f.simItems || []).forEach((it) => {
      if (mIdx >= it.de && mIdx <= it.ate) {
        result.push({ desc: it.d, val: it.v, tag: 'sim', isSimul: true, group: it.group, de: it.de, ate: it.ate });
      }
    });
    return result;
  }

  function getMonthTotal(faturas, mIdx) {
    return round2(getMonthItems(faturas, mIdx).reduce((s, it) => s + (Number(it.val) || 0), 0));
  }

  function simItemKey(it) {
    if (!it || typeof it !== 'object') return '';
    const nd = normalizeDesc(it.d != null ? it.d : it.desc);
    const val = round2(it.v != null ? it.v : it.val);
    const de = Number(it.de) || 1;
    const ate = Number(it.ate) || de;
    return `${nd}|${val}|${de}|${ate}`;
  }

  function simItemLooseKey(it) {
    if (!it || typeof it !== 'object') return '';
    const nd = normalizeDesc(it.d != null ? it.d : it.desc);
    const val = round2(it.v != null ? it.v : it.val);
    return `${nd}|${val}`;
  }

  function simGroupKey(grp) {
    const ng = normalizeDesc(grp);
    return ng ? `grp:${ng}` : '';
  }

  function extraItemKey(it) {
    if (!it || typeof it !== 'object') return '';
    const nd = normalizeDesc(it.desc != null ? it.desc : it.d);
    const val = round2(it.val != null ? it.val : it.v);
    const de = Number(it.de) || 1;
    const ate = Number(it.ate) || de;
    return `${nd}|${val}|${de}|${ate}`;
  }

  function isSimDeleted(faturas, it) {
    const del = faturas && faturas.deletedSimKeys;
    if (!del || typeof del !== 'object' || !it) return false;
    const exact = simItemKey(it);
    const loose = simItemLooseKey(it);
    const grp = simGroupKey(it.group || it.d || it.desc);
    if (exact && del[exact]) return true;
    if (loose && del[loose]) return true;
    if (grp && del[grp]) return true;
    const de = Number(it.de) || 1;
    const ate = Number(it.ate) || de;
    if (de === ate) {
      const nd = normalizeDesc(it.d != null ? it.d : it.desc);
      const val = round2(it.v != null ? it.v : it.val);
      if (del[`${nd}|${val}|${de}|${de}`]) return true;
    }
    return false;
  }

  function isSimCoveredByExtra(faturas, it) {
    const extras = (faturas && Array.isArray(faturas.extraItems)) ? faturas.extraItems : [];
    if (!extras.length || !it) return false;
    const nd = normalizeDesc(it.d != null ? it.d : it.desc);
    const val = round2(it.v != null ? it.v : it.val);
    const de = Number(it.de) || 1;
    const ate = Number(it.ate) || de;
    if (ate < de || ate - de > 48) return false;
    for (let m = de; m <= ate; m++) {
      const covered = extras.some((ex) => {
        if (!ex) return false;
        const exDe = Number(ex.de) || 1;
        const exAte = Number(ex.ate) || exDe;
        return m >= exDe && m <= exAte && normalizeDesc(ex.desc) === nd && Math.abs(round2(ex.val) - val) < 0.01;
      });
      if (!covered) return false;
    }
    return true;
  }

  // Remove simulados já excluídos (lápides), já confirmados em extraItems ou duplicados.
  function dedupeSimItems(faturas) {
    if (!faturas || !Array.isArray(faturas.simItems) || !faturas.simItems.length) return 0;
    const before = faturas.simItems.length;
    const out = [];
    const seenExact = new Set();
    for (const s of faturas.simItems) {
      if (!s || !s.d) continue;
      if (isSimDeleted(faturas, s)) continue;
      if (isSimCoveredByExtra(faturas, s)) continue;
      const de = Number(s.de) || 1;
      const ate = Number(s.ate) || de;
      const exact = simItemKey(s);
      if (seenExact.has(exact)) continue;
      // Evita duplicata quando já existe simulado idêntico (mesmo nome normalizado e valor) cobrindo o mesmo intervalo
      const nd = normalizeDesc(s.d);
      const val = round2(s.v);
      const coveredByExisting = out.some((ex) => {
        const exDe = Number(ex.de) || 1;
        const exAte = Number(ex.ate) || exDe;
        return normalizeDesc(ex.d) === nd && Math.abs(round2(ex.v) - val) < 0.01 && exDe <= de && exAte >= ate;
      });
      if (coveredByExisting) continue;
      seenExact.add(exact);
      out.push(s);
    }
    faturas.simItems = out;
    return before - out.length;
  }

  // Exclui todas as ocorrências equivalentes de um simulado e grava lápides para impedir reaparecimento.
  function deleteSimItems(faturas, simGroup, targetDesc, targetVal) {
    if (!faturas || !Array.isArray(faturas.simItems)) return { removed: [], addedKeys: [] };
    if (!faturas.deletedSimKeys || typeof faturas.deletedSimKeys !== 'object') faturas.deletedSimKeys = {};
    const normGrp = normalizeDesc(simGroup);
    const normDesc = normalizeDesc(targetDesc);
    const hasVal = targetVal !== undefined && targetVal !== null && targetVal !== '' && Number.isFinite(Number(targetVal));
    const valNum = hasVal ? round2(targetVal) : null;

    const removed = [];
    const kept = [];
    for (const s of faturas.simItems) {
      if (!s) continue;
      const sGrp = s.group || s.d || '';
      const sameGrp = Boolean(simGroup) && (sGrp === simGroup || (normGrp && normalizeDesc(sGrp) === normGrp));
      const sameItem = Boolean(normDesc) && normalizeDesc(s.d) === normDesc && (!hasVal || Math.abs(round2(s.v) - valNum) < 0.01);
      if (sameGrp || sameItem) removed.push(s);
      else kept.push(s);
    }
    faturas.simItems = kept;

    const now = Date.now();
    const addedKeys = [];
    const mark = (k) => {
      if (!k || faturas.deletedSimKeys[k]) return;
      faturas.deletedSimKeys[k] = now;
      addedKeys.push(k);
    };
    if (simGroup) mark(simGroupKey(simGroup));
    removed.forEach((s) => {
      mark(simItemKey(s));
      mark(simItemLooseKey(s));
      mark(simGroupKey(s.group || s.d));
    });
    return { removed, addedKeys };
  }

  // Converte itens simulados de um mês específico em lançamentos reais (extraItems).
  function confirmSimItems(faturas, mIdx, targetDesc, targetGroup) {
    if (!faturas || !Array.isArray(faturas.simItems) || !faturas.simItems.length) return 0;
    if (!Array.isArray(faturas.extraItems)) faturas.extraItems = [];
    if (!faturas.deletedSimKeys || typeof faturas.deletedSimKeys !== 'object') faturas.deletedSimKeys = {};
    const nextSim = [];
    let moved = 0;
    let stopSingle = false;
    for (const s of faturas.simItems) {
      if (!s) continue;
      const de = Number(s.de) || mIdx;
      const ate = Number(s.ate) || mIdx;
      const inMonth = mIdx >= de && mIdx <= ate;
      const grp = s.group || s.d || '';
      const matchDesc = targetDesc == null || s.d === targetDesc;
      const matchGroup = targetGroup == null || grp === targetGroup;
      if (!stopSingle && inMonth && matchDesc && matchGroup) {
        const descStr = String(s.d || 'Item confirmado').slice(0, 120);
        const valNum = round2(s.v);
        const dupExtra = faturas.extraItems.some((ex) =>
          ex && normalizeDesc(ex.desc) === normalizeDesc(descStr) &&
          Math.abs(round2(ex.val) - valNum) < 0.01 &&
          Number(ex.de) === mIdx && Number(ex.ate) === mIdx
        );
        if (!dupExtra) {
          faturas.extraItems.push({
            desc: descStr,
            val: valNum,
            de: mIdx,
            ate: mIdx,
            tag: 'extra',
            isExtra: true
          });
        }
        const monthKey = `${normalizeDesc(descStr)}|${valNum}|${mIdx}|${mIdx}`;
        faturas.deletedSimKeys[monthKey] = Date.now();
        if (de === mIdx && ate === mIdx) {
          faturas.deletedSimKeys[simItemKey(s)] = Date.now();
        }
        if (de < mIdx) nextSim.push({ ...s, de, ate: mIdx - 1 });
        if (ate > mIdx) nextSim.push({ ...s, de: mIdx + 1, ate });
        moved++;
        if (targetDesc != null) stopSingle = true;
      } else {
        nextSim.push(s);
      }
    }
    faturas.simItems = nextSim;
    return moved;
  }

  function normalizeDesc(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractInstallmentInfo(desc) {
    const s = String(desc || '').trim();
    const m = s.match(/(?:^|\s)(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})(?:\s|$|\()/i);
    if (m) {
      const cur = parseInt(m[1], 10);
      const tot = parseInt(m[2], 10);
      if (tot > 1 && cur >= 1 && cur <= tot) {
        const cleanDesc = s.replace(m[0], ' ').replace(/\s+/g, ' ').trim();
        return { isInstallment: true, current: cur, total: tot, cleanDesc };
      }
    }
    return { isInstallment: false, current: 1, total: 1, cleanDesc: s };
  }

  function buildNextInstallmentDesc(desc, nextCur, tot) {
    const s = String(desc || '').trim();
    if (/(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i.test(s)) {
      return s.replace(/(\d{1,2})(\s*(?:\/|de)\s*)(\d{1,2})/i, `${nextCur}$2${tot}`);
    }
    return `${s} ${nextCur}/${tot}`;
  }

  function getItemInstallmentProgress(item, mIdx) {
    if (!item) return { hasProgress: false };
    const desc = item.desc || item.d || '';
    const info = extractInstallmentInfo(desc);
    const hasRange = mIdx != null && item.de != null && item.ate != null && item.de < item.ate && mIdx >= item.de && mIdx <= item.ate;
    if (info.isInstallment && info.total > 1) {
      let cur = info.current;
      if (hasRange) {
        const adv = info.current + (mIdx - item.de);
        if (adv <= info.total) cur = adv;
      }
      return { hasProgress: true, current: cur, total: info.total, label: `${cur}/${info.total}`, isFinal: cur >= info.total };
    }
    if (hasRange) {
      const tot = item.ate - item.de + 1;
      const cur = mIdx - item.de + 1;
      return { hasProgress: true, current: cur, total: tot, label: `${cur}/${tot}`, isFinal: mIdx === item.ate };
    }
    return { hasProgress: false };
  }

  function isItemFinishing(item, mIdx) {
    const prog = getItemInstallmentProgress(item, mIdx);
    return { finishing: Boolean(prog.hasProgress && prog.isFinal), label: prog.label || '' };
  }

  // ---- Categorização Universal (4 níveis de precedência) ----
  function getAllCategories(faturas) {
    const map = new Map();
    const edits = faturas && faturas.categoryEdits && typeof faturas.categoryEdits === 'object' && !Array.isArray(faturas.categoryEdits)
      ? faturas.categoryEdits
      : {};
    DEFAULT_CATEGORIES.forEach((c) => {
      const e = edits[c.id] || {};
      const label = e.label ? String(e.label).slice(0, 80) : c.label;
      map.set(c.id, {
        ...c,
        name: label,
        label,
        emoji: e.emoji ? String(e.emoji).slice(0, 8) : c.emoji,
        color: e.color && /^#[0-9a-fA-F]{3,8}$/.test(String(e.color)) ? e.color : c.color,
        isDefault: true
      });
    });
    ((faturas && faturas.userCategories) || []).forEach((uc) => {
      if (uc && uc.id) {
        const lbl = String(uc.label || uc.name || 'Categoria').slice(0, 80);
        map.set(uc.id, {
          id: uc.id,
          name: lbl,
          label: lbl,
          emoji: String(uc.emoji || '🏷️').slice(0, 8),
          color: /^#[0-9a-fA-F]{3,8}$/.test(uc.color || '') ? uc.color : '#B5542E',
          coreCat: uc.coreCat || 'casa',
          isDefault: false
        });
      }
    });
    return Array.from(map.values());
  }

  function getCategoryById(faturas, id) {
    const list = getAllCategories(faturas);
    return list.find((c) => c.id === id)
      || list.find((c) => c.coreCat === id)
      || DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
  }

  function getItemCategory(faturas, desc, scopeKey, fallbackCoreCat) {
    const f = faturas || {};
    const sDesc = String(desc || '').trim();
    const map = f.itemCatMap || {};

    if (sDesc) {
      // 1. Sobrescrita específica do mês/escopo
      if (scopeKey != null && map[`${scopeKey}::${sDesc}`]) {
        return getCategoryById(f, map[`${scopeKey}::${sDesc}`]);
      }
      // 2. Sobrescrita global pelo nome
      if (map[sDesc]) {
        return getCategoryById(f, map[sDesc]);
      }
      // 3. Regras customizadas
      const low = sDesc.toLowerCase();
      for (const r of f.userCatRules || []) {
        if (r && r.match && low.includes(String(r.match).toLowerCase().trim())) {
          return getCategoryById(f, r.cat);
        }
      }
      // 4. Regras padrão automáticas
      for (const dr of DEFAULT_CAT_RULES) {
        if (low.includes(dr.match)) {
          return getCategoryById(f, dr.cat);
        }
      }
    }
    if (fallbackCoreCat && CORE_TO_FATURAS_CAT[fallbackCoreCat]) {
      return getCategoryById(f, CORE_TO_FATURAS_CAT[fallbackCoreCat]);
    }
    return getCategoryById(f, 'outros');
  }

  function reclassifyItem(faturas, desc, scopeKey, newCatId, applyToAll) {
    if (!desc || !newCatId) return;
    const sDesc = String(desc).trim();
    faturas.itemCatMap = faturas.itemCatMap || {};
    if (applyToAll) {
      faturas.itemCatMap[sDesc] = newCatId;
      const suffix = `::${sDesc}`;
      for (const k of Object.keys(faturas.itemCatMap)) {
        if (k !== sDesc && k.endsWith(suffix)) delete faturas.itemCatMap[k];
      }
    } else {
      faturas.itemCatMap[`${scopeKey}::${sDesc}`] = newCatId;
    }
  }

  function getNoteSeriesKey(desc, val) {
    const info = extractInstallmentInfo(desc || '');
    const base = (info.isInstallment ? info.cleanDesc : String(desc || '').trim()).replace(/\s*[-–—]\s*$/, '').trim();
    const v = Number(val);
    return `series::${base.toLowerCase()}::${(!isNaN(v) && v > 0) ? v.toFixed(2) : '0.00'}`;
  }

  function getItemNote(faturas, desc, mIdx, val) {
    const notes = (faturas && faturas.itemNotes) || {};
    const sDesc = String(desc || '').trim();
    if (!sDesc) return '';
    if (mIdx != null && notes[`${mIdx}::${sDesc}`]) return String(notes[`${mIdx}::${sDesc}`]).trim();
    const sk = getNoteSeriesKey(sDesc, val);
    if (notes[sk]) return String(notes[sk]).trim();
    if (notes[sDesc]) return String(notes[sDesc]).trim();
    return '';
  }

  function setItemNote(faturas, desc, mIdx, val, text, applyToSeries) {
    const sDesc = String(desc || '').trim();
    if (!sDesc) return;
    faturas.itemNotes = faturas.itemNotes || {};
    const clean = String(text || '').trim();
    const mk = mIdx != null ? `${mIdx}::${sDesc}` : '';
    const sk = getNoteSeriesKey(sDesc, val);
    if (!clean) {
      if (mk) delete faturas.itemNotes[mk];
      if (applyToSeries) { delete faturas.itemNotes[sk]; delete faturas.itemNotes[sDesc]; }
    } else if (applyToSeries) {
      faturas.itemNotes[sk] = clean;
      if (mk) delete faturas.itemNotes[mk];
    } else if (mk) {
      faturas.itemNotes[mk] = clean;
    } else {
      faturas.itemNotes[sk] = clean;
    }
  }

  // ---- Calculadora Financeira (VPL, Selic, Milhas, Entrada + Boletos, Compra Combinada) ----
  function npv(base, total, n, ar) {
    const mr = Math.pow(1 + ar, 1 / 12) - 1;
    const per = total / n;
    let pv = 0;
    for (let i = 1; i <= n; i++) pv += per / Math.pow(1 + mr, i);
    return { pv, gain: base - pv, per };
  }

  function entradaPV(entrada, n, per, intervalDays, mr) {
    const step = intervalDays / 30;
    let pv = entrada;
    for (let i = 1; i <= n; i++) pv += per / Math.pow(1 + mr, i * step);
    return pv;
  }

  function miles(brl, profile) {
    return (brl / (profile.cambio || 5.55)) * (profile.milhas || 2.2);
  }

  function milesVal(m, profile) {
    return m * (profile.milhaVal != null ? profile.milhaVal : 0.03);
  }

  function calculateComparison(faturas, params) {
    const prof = (faturas && faturas.profile) || DEFAULT_FATURA_PROFILE;
    const cashRaw = Number(params.cashRaw) || 0;
    const discPct = Number(params.discPct) || 0;
    const cashPrice = cashRaw * (1 - discPct / 100);
    const instTotal = (Number(params.instRaw) > 0) ? Number(params.instRaw) : cashRaw;
    const maxN = Math.max(1, Math.min(24, parseInt(params.maxN, 10) || 1));
    const mOff = parseInt(params.mOff, 10) || 1;
    const ar = Number(params.ar) || 0;
    const mr = Math.pow(1 + ar, 1 / 12) - 1;
    const cashMethod = params.cashMethod || 'cartao';
    const useMiles = params.useMiles !== false;
    const useBudget = params.useBudget !== false;

    const committed = getMonthTotal(faturas, mOff);
    const avail = (prof.meta || 3000) - committed;

    let cPv = cashPrice;
    let cMi = 0;
    let cMiV = 0;
    let entradaPer = 0;

    if (cashMethod === 'entrada') {
      const entrada = Number(params.entrada) || 0;
      const boletos = Math.max(1, Math.min(24, parseInt(params.boletos, 10) || 1));
      const interval = Math.max(1, parseInt(params.boletoInterval, 10) || 30);
      entradaPer = (cashPrice - entrada) / boletos;
      cPv = entradaPV(entrada, boletos, entradaPer, interval, mr);
    } else if (cashMethod === 'cartao') {
      if (ar > 0) cPv = cashPrice / (1 + mr);
      cMi = miles(cashPrice, prof);
      cMiV = useMiles ? milesVal(cMi, prof) : 0;
    }
    const cNet = cPv - cMiV;

    const opts = [];
    let best = null;
    let bestScore = Infinity;
    for (let n = 1; n <= maxN; n++) {
      const r = npv(cashPrice, instTotal, n, ar);
      const iMi = miles(instTotal, prof);
      const iMiV = useMiles ? milesVal(iMi, prof) : 0;
      const net = r.pv - iMiV;
      const canAff = r.per <= avail;
      const opt = { n, per: r.per, gain: r.gain, iMi, iMiV, net, canAff };
      opts.push(opt);
      const penalty = (useBudget && !canAff) ? (r.per - avail) * 20 : 0;
      const score = net + penalty;
      if (score < bestScore) { bestScore = score; best = opt; }
    }

    const bestNet = best ? best.net : Infinity;
    const vistaWins = cNet <= bestNet;
    return {
      name: params.name || 'Produto',
      cashRaw,
      cashPrice,
      discPct,
      discSave: cashRaw - cashPrice,
      cashMethod,
      entrada: Number(params.entrada) || 0,
      boletos: parseInt(params.boletos, 10) || 0,
      boletoInterval: parseInt(params.boletoInterval, 10) || 30,
      entradaPer,
      instTotal,
      ar,
      mOff,
      cPv,
      cMi,
      cMiV,
      cNet,
      opts,
      best,
      bestNet,
      vistaWins,
      savings: Math.abs(cNet - bestNet),
      avail,
      committed
    };
  }

  function buildComboPlan(items, nMap, firstOpen, startOverride) {
    const ovStart = (startOverride && startOverride >= 1) ? startOverride : null;
    const products = (items || []).map((it, idx) => {
      const n = Math.max(1, Math.min(24, parseInt((nMap && nMap[idx]) || it.winN || it.maxN || 1, 10)));
      const total = it.instTotal || it.cashPrice || 0;
      const start = ovStart || Math.max(firstOpen || 1, it.mOff || 1);
      return { name: it.name || 'Produto', total, n, per: round2(total / n), start, end: start + n - 1 };
    });
    let minM = Infinity;
    let maxM = 0;
    products.forEach((p) => {
      if (p.start < minM) minM = p.start;
      if (p.end > maxM) maxM = p.end;
    });
    const months = [];
    let peakVal = 0;
    let peakMonth = minM;
    for (let m = minM; m <= maxM; m++) {
      let sum = 0;
      const parts = [];
      products.forEach((p) => {
        if (m >= p.start && m <= p.end) {
          sum += p.per;
          parts.push({ name: p.name, inst: `${m - p.start + 1}/${p.n}`, per: p.per });
        }
      });
      sum = round2(sum);
      if (sum > peakVal) { peakVal = sum; peakMonth = m; }
      months.push({ mIdx: m, sum, parts });
    }
    return { products, months, peakVal, peakMonth, grandTotal: round2(products.reduce((s, p) => s + p.total, 0)) };
  }

  // ---- Importação CSV / OFX e Detecção de Duplicatas ----
  function parseTransactionDate(raw) {
    const s = String(raw || '').trim();
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return { y: +m[1], mo: +m[2], d: +m[3] };
    m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return { y: +m[3], mo: +m[2], d: +m[1] };
    return null;
  }

  function inferTargetMonthFromItems(items, faturas) {
    if (!items || !items.length) return getFirstOpenMonth(faturas);
    const votes = {};
    let best = null;
    let bestCount = 0;
    for (const it of items) {
      const dt = parseTransactionDate(it.date);
      if (!dt || dt.mo < 1 || dt.mo > 12 || dt.d < 1 || dt.d > 31) continue;
      const idx = (dt.y - MNS_ANCHOR_YEAR) * 12 + (dt.mo - MNS_ANCHOR_MONTH) + (dt.d >= 10 ? 1 : 0);
      votes[idx] = (votes[idx] || 0) + 1;
      if (votes[idx] > bestCount) { bestCount = votes[idx]; best = idx; }
    }
    if (best === null || best < 1) return getFirstOpenMonth(faturas);
    return best;
  }

  function parseFaturaData(content) {
    const str = String(content || '').trim();
    if (!str) return [];
    if (str.includes('<OFX>') || str.includes('<STMTTRN>')) {
      const items = [];
      const re = /<STMTTRN>([\s\S]*?)<\/STMTTRN>/gi;
      let m;
      while ((m = re.exec(str)) !== null) {
        const blk = m[1];
        const memo = (blk.match(/<(?:MEMO|NAME)>(.*)/i) || [])[1] || 'Compra';
        const amt = (blk.match(/<TRNAMT>([^\r\n<]+)/i) || [])[1] || '0';
        const dt = (blk.match(/<DTPOSTED>([0-9]{8})/i) || [])[1] || '';
        const val = parseFloat(amt.replace(',', '.'));
        const normD = normalizeDesc(memo);
        const inst = extractInstallmentInfo(memo.trim());
        items.push({
          date: dt.length === 8 ? `${dt.slice(6, 8)}/${dt.slice(4, 6)}/${dt.slice(0, 4)}` : '',
          desc: memo.trim(),
          val: Math.abs(val) || 0,
          isPayment: val > 0 || normD.includes('pagamento') || normD.includes('estorno'),
          current: inst.current,
          totalInstallments: inst.total,
          isInstallment: inst.isInstallment
        });
      }
      return items;
    }

    const lines = str.split(/\r?\n/).filter((l) => l.trim());
    if (!lines.length) return [];
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
    const splitRow = (row) => {
      const res = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '"') { inQ = !inQ; continue; }
        if (ch === sep && !inQ) { res.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      res.push(cur.trim());
      return res;
    };

    const header = splitRow(lines[0]).map(normalizeDesc);
    let dateCol = header.findIndex((h) => ['data', 'date', 'dt', 'dia'].includes(h));
    let descCol = header.findIndex((h) => ['titulo', 'title', 'descricao', 'estabelecimento', 'historico', 'memo'].includes(h));
    let valCol = header.findIndex((h) => ['valor', 'amount', 'val', 'quantia'].includes(h));
    if (dateCol === -1) dateCol = 0;
    if (descCol === -1) descCol = 1;
    if (valCol === -1) valCol = 2;

    const startIdx = (/^\d{4}-\d{2}-\d{2}/.test(lines[0]) || /^\d{2}\/\d{2}\/\d{2,4}/.test(lines[0])) ? 0 : 1;
    const items = [];
    for (let i = startIdx; i < lines.length; i++) {
      const cols = splitRow(lines[i]);
      if (cols.length < 2) continue;
      let rawVal = String(cols[valCol] || '0').replace(/R\$\s*/i, '').replace(/\s+/g, '');
      const isNeg = rawVal.includes('-');
      rawVal = rawVal.replace('-', '');
      if (rawVal.includes(',') && rawVal.includes('.')) {
        rawVal = rawVal.lastIndexOf(',') > rawVal.lastIndexOf('.') ? rawVal.replace(/\./g, '').replace(',', '.') : rawVal.replace(/,/g, '');
      } else if (rawVal.includes(',')) rawVal = rawVal.replace(',', '.');
      const val = parseFloat(rawVal);
      if (isNaN(val)) continue;
      const desc = cols[descCol] || 'Compra';
      const normD = normalizeDesc(desc);
      const inst = extractInstallmentInfo(desc);
      items.push({
        date: cols[dateCol] || '',
        desc,
        val,
        isPayment: isNeg || normD.includes('pagamento') || normD.includes('estorno'),
        current: inst.current,
        totalInstallments: inst.total,
        isInstallment: inst.isInstallment
      });
    }
    return items;
  }

  function detectItemMatch(candidate, existingItems) {
    if (!candidate || !existingItems || !existingItems.length) return { type: 'none', matchedItem: null, reason: '' };
    const cVal = Number(candidate.val) || 0;
    const cNorm = normalizeDesc(candidate.desc);
    for (const ex of existingItems) {
      if (Math.abs(cVal - (Number(ex.val) || 0)) <= 0.05) {
        const exNorm = normalizeDesc(ex.desc);
        if (cNorm === exNorm || (cNorm.length >= 3 && exNorm.includes(cNorm)) || (exNorm.length >= 3 && cNorm.includes(exNorm))) {
          return { type: 'exact', matchedItem: ex, reason: `Igual a "${ex.desc}"` };
        }
        return { type: 'similar_val', matchedItem: ex, reason: `Mesmo valor de "${ex.desc}"` };
      }
    }
    return { type: 'none', matchedItem: null, reason: '' };
  }

  // ---- Importador de Backup do App Faturas (Sheets ou JSON exportado) ----
  function mergeFaturasBackupPayload(currentState, rawTextOrObj) {
    let parsed = rawTextOrObj;
    if (typeof rawTextOrObj === 'string') {
      if (!rawTextOrObj.trim()) return { ok: false, error: 'Cole o JSON do Faturas antes de importar.' };
      try { parsed = JSON.parse(rawTextOrObj); } catch { return { ok: false, error: 'JSON inválido.' }; }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Estrutura de backup do Faturas inválida.' };
    }

    const next = JSON.parse(JSON.stringify(currentState || {}));
    const f = ensureFaturasState(next);

    if (parsed.profile && typeof parsed.profile === 'object') {
      ['meta', 'selic', 'cambio', 'milhas', 'milhaVal'].forEach((k) => {
        if (Number.isFinite(Number(parsed.profile[k]))) f.profile[k] = Number(parsed.profile[k]);
      });
    }
    if (parsed.deletedSimKeys && typeof parsed.deletedSimKeys === 'object' && !Array.isArray(parsed.deletedSimKeys)) {
      Object.assign(f.deletedSimKeys, parsed.deletedSimKeys);
    }
    if (parsed.deletedExtraKeys && typeof parsed.deletedExtraKeys === 'object' && !Array.isArray(parsed.deletedExtraKeys)) {
      Object.assign(f.deletedExtraKeys, parsed.deletedExtraKeys);
    }
    if (Array.isArray(parsed.extraItems)) {
      parsed.extraItems.forEach((it) => {
        if (!it || !it.desc) return;
        const cand = { desc: String(it.desc).slice(0, 120), val: round2(it.val), de: Number(it.de) || 1, ate: Number(it.ate) || 1, tag: it.tag || 'extra', isExtra: true };
        if (f.deletedExtraKeys[extraItemKey(cand)]) return;
        const dup = f.extraItems.some((c) => normalizeDesc(c.desc) === normalizeDesc(cand.desc) && Number(c.de) === cand.de && Number(c.ate) === cand.ate && Math.abs(round2(c.val) - cand.val) < 0.01);
        if (!dup) f.extraItems.push(cand);
      });
    }
    if (Array.isArray(parsed.simItems)) {
      parsed.simItems.forEach((it) => {
        if (!it || !it.d) return;
        const cand = { d: String(it.d).slice(0, 120), v: round2(it.v), de: Number(it.de) || 1, ate: Number(it.ate) || 1, group: it.group || '', tag: 'sim' };
        if (isSimDeleted(f, cand)) return;
        if (isSimCoveredByExtra(f, cand)) return;
        const dup = f.simItems.some((c) => normalizeDesc(c.d) === normalizeDesc(cand.d) && Number(c.de) === cand.de && Number(c.ate) === cand.ate && Math.abs(round2(c.v) - cand.v) < 0.01);
        if (!dup) f.simItems.push(cand);
      });
    }
    dedupeSimItems(f);
    if (parsed.overrides && typeof parsed.overrides === 'object') {
      Object.assign(f.overrides, parsed.overrides);
    }
    if (parsed.monthStatus && typeof parsed.monthStatus === 'object') {
      Object.assign(f.monthStatus, parsed.monthStatus);
    }
    const histIn = parsed.purchHist || parsed.history;
    if (Array.isArray(histIn)) {
      histIn.forEach((h) => {
        if (!h || !h.name) return;
        const dup = f.purchHist.some((c) => c.name === h.name && c.date === h.date && Math.abs((c.cashPrice || 0) - (h.cashPrice || 0)) < 0.01);
        if (!dup) f.purchHist.push(h);
      });
    }
    if (Array.isArray(parsed.userCategories)) {
      parsed.userCategories.forEach((uc) => {
        if (uc && uc.id && !f.userCategories.some((c) => c.id === uc.id)) f.userCategories.push(uc);
      });
    }
    if (Array.isArray(parsed.userCatRules)) {
      parsed.userCatRules.forEach((r) => {
        if (r && r.match && !f.userCatRules.some((c) => c.match === r.match)) f.userCatRules.push(r);
      });
    }
    const catMapIn = parsed.itemCatMap || parsed.catOverrides;
    if (catMapIn && typeof catMapIn === 'object') Object.assign(f.itemCatMap, catMapIn);
    if (parsed.itemNotes && typeof parsed.itemNotes === 'object') Object.assign(f.itemNotes, parsed.itemNotes);
    if (parsed.categoryEdits && typeof parsed.categoryEdits === 'object' && !Array.isArray(parsed.categoryEdits)) {
      f.categoryEdits = f.categoryEdits && typeof f.categoryEdits === 'object' ? f.categoryEdits : {};
      Object.keys(parsed.categoryEdits).forEach((id) => {
        const e = parsed.categoryEdits[id];
        if (e && typeof e === 'object') f.categoryEdits[id] = { ...f.categoryEdits[id], ...e };
      });
    }

    return {
      ok: true,
      state: next,
      extraCount: f.extraItems.length,
      histCount: f.purchHist.length
    };
  }

  const api = {
    MNS_ANCHOR_YEAR,
    MNS_ANCHOR_MONTH,
    DEFAULT_FATURA_PROFILE,
    BASE_ITEMS,
    DEFAULT_CATEGORIES,
    DEFAULT_CAT_RULES,
    createEmptyFaturasData,
    ensureFaturasState,
    getMonthName,
    mIdxToMonthKey,
    monthKeyToMIdx,
    spendMonthKeyToInvoiceMIdx,
    invoiceMIdxToSpendMonthKey,
    getCurrentMonthIndex,
    getFirstOpenMonth,
    getDefaultInvoiceMonth,
    getMaxActiveMonth,
    overKey,
    getMonthItems,
    getMonthTotal,
    simItemKey,
    simItemLooseKey,
    extraItemKey,
    dedupeSimItems,
    deleteSimItems,
    confirmSimItems,
    normalizeDesc,
    extractInstallmentInfo,
    buildNextInstallmentDesc,
    getItemInstallmentProgress,
    isItemFinishing,
    getAllCategories,
    getCategoryById,
    getItemCategory,
    reclassifyItem,
    getItemNote,
    setItemNote,
    npv,
    entradaPV,
    miles,
    milesVal,
    calculateComparison,
    buildComboPlan,
    inferTargetMonthFromItems,
    parseFaturaData,
    detectItemMatch,
    mergeFaturasBackupPayload
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasFaturas = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
