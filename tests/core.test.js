'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const B = require('../benefits.js');
const F = require('../faturas.js');
const S = require('../fisio.js');
const Sim = require('../invest-sim.js');

test('parseBRL aceita formatos brasileiros, decimais e rejeita inválidos', () => {
  assert.equal(C.parseBRL('1.234,56'), 123456);
  assert.equal(C.parseBRL('R$ 1.234,56'), 123456);
  assert.equal(C.parseBRL('1234,56'), 123456);
  assert.equal(C.parseBRL('1234.56'), 123456);
  assert.equal(C.parseBRL('1.234'), 123400);
  assert.equal(C.parseBRL('50'), 5000);
  assert.equal(C.parseBRL('0'), null);
  assert.equal(C.parseBRL('-10,00'), null);
  assert.equal(C.parseBRL('abc'), null);
});

test('formatBRL formata centavos em reais', () => {
  assert.equal(C.formatBRL(123456), 'R$ 1.234,56');
  assert.equal(C.formatBRL(-5000), '-R$ 50,00');
  assert.equal(C.formatBRL(0), 'R$ 0,00');
});

test('calcRemainingDays conta hoje no mês atual e trata passado/futuro', () => {
  const ref = new Date(2026, 11, 29); // 29/12/2026 (31 dias -> faltam 29,30,31 = 3)
  assert.equal(C.calcRemainingDays(2026, 11, ref), 3);
  assert.equal(C.calcRemainingDays(2026, 10, ref), 0); // mês passado
  assert.equal(C.calcRemainingDays(2027, 0, ref), 31); // mês futuro
});

test('calcMonthSummary calcula livre, por dia, negativo e filtro por titular', () => {
  const state = C.createEmptyState();
  state.transactions = [
    { id: 't1', type: 'income', amountCents: 600000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-12-04', createdAt: 1 },
    { id: 't2', type: 'income', amountCents: 300000, category: 'fisio_scarlet', owner: 'scarlet', description: 'Atendimentos', date: '2026-12-10', createdAt: 2 },
    { id: 't3', type: 'expense', amountCents: 150000, category: 'casa', owner: 'casal', description: 'Aluguel', date: '2026-12-05', createdAt: 3 },
    { id: 't4', type: 'expense', amountCents: 60000, category: 'alimentacao', owner: 'matheus', description: 'Mercado', date: '2026-12-20', createdAt: 4 }
  ];

  const ref = new Date(2026, 11, 29); // 3 dias restantes
  const all = C.calcMonthSummary(state, 2026, 11, 'todos', ref);
  assert.equal(all.entrouCents, 900000);
  assert.equal(all.saiuCents, 210000);
  assert.equal(all.livreCents, 690000);
  assert.equal(all.perDayCents, 230000);
  assert.equal(all.isNegative, false);

  const matheusOnly = C.calcMonthSummary(state, 2026, 11, 'matheus', ref);
  assert.equal(matheusOnly.entrouCents, 600000);
  assert.equal(matheusOnly.saiuCents, 60000);
  assert.equal(matheusOnly.livreCents, 540000);

  // Cenário negativo
  state.transactions.push({ id: 't5', type: 'expense', amountCents: 800000, category: 'carro', owner: 'casal', description: 'Oficina', date: '2026-12-28', createdAt: 5 });
  const neg = C.calcMonthSummary(state, 2026, 11, 'todos', ref);
  assert.equal(neg.livreCents, -110000);
  assert.equal(neg.isNegative, true);
});

test('calcCategoryBreakdown agrupa despesas por categoria para o gráfico SVG', () => {
  const txs = [
    { type: 'expense', amountCents: 7500, category: 'casa' },
    { type: 'expense', amountCents: 2500, category: 'pets' },
    { type: 'income', amountCents: 50000, category: 'salario_matheus' }
  ];
  const res = C.calcCategoryBreakdown(txs);
  assert.equal(res.totalCents, 10000);
  assert.equal(res.items.length, 2);
  assert.equal(res.items[0].id, 'casa');
  assert.equal(res.items[0].pct, 75);
});

test('validateBackupPayload rejeita JSON inválido, prototype pollution e mantém dados válidos intactos', () => {
  assert.equal(C.validateBackupPayload('').ok, false);
  assert.equal(C.validateBackupPayload('{invalido').ok, false);
  assert.equal(C.validateBackupPayload('{"transactions":[{"type":"expense","amountCents":-5,"date":"2026-12-01"}]}').ok, false);

  const rawWithProto = '{"version":1,"__proto__":{"polluted":true},"transactions":[{"id":"tx123","type":"income","amountCents":15000,"category":"salario_matheus","owner":"matheus","description":"Salário","date":"2026-12-04"}]}';
  const res = C.validateBackupPayload(rawWithProto);
  assert.equal(res.ok, true);
  assert.equal(({}).polluted, undefined);
  assert.equal(res.state.transactions.length, 1);
  assert.equal(res.state.transactions[0].amountCents, 15000);
});

test('orçamento propaga para meses seguintes e sinaliza 85% e acima de 100%', () => {
  const state = C.createEmptyState();
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'alimentacao', 2026, 11, 100000); // R$ 1.000 em Dez/2026
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'alimentacao', 2027, 1, 120000);  // R$ 1.200 em Fev/2027

  // Nov/2026 ainda não tinha limite
  assert.equal(C.getEffectiveBudgetCents(state.budgets, 'alimentacao', 2026, 10), 0);
  // Dez/2026 e Jan/2027 usam R$ 1.000
  assert.equal(C.getEffectiveBudgetCents(state.budgets, 'alimentacao', 2026, 11), 100000);
  assert.equal(C.getEffectiveBudgetCents(state.budgets, 'alimentacao', 2027, 0), 100000);
  // Fev/2027 e Mar/2027 usam R$ 1.200
  assert.equal(C.getEffectiveBudgetCents(state.budgets, 'alimentacao', 2027, 1), 120000);
  assert.equal(C.getEffectiveBudgetCents(state.budgets, 'alimentacao', 2027, 2), 120000);

  state.transactions.push({ id: 'b1', type: 'expense', amountCents: 85000, category: 'alimentacao', owner: 'casal', description: 'Mercado', date: '2026-12-10' });
  let list = C.calcBudgetStatusList(state, 2026, 11, 'todos');
  let alim = list.find((x) => x.id === 'alimentacao');
  assert.equal(alim.status, 'warn'); // 85%

  state.transactions.push({ id: 'b2', type: 'expense', amountCents: 20000, category: 'alimentacao', owner: 'casal', description: 'Extra', date: '2026-12-15' });
  list = C.calcBudgetStatusList(state, 2026, 11, 'todos');
  alim = list.find((x) => x.id === 'alimentacao');
  assert.equal(alim.status, 'over'); // 105%
});

test('metas calculam plano até a data, ritmo excluindo valor inicial e abatem do livre no mês', () => {
  const ref = new Date(2026, 11, 29); // 2026-12-29
  const goal = {
    id: 'g1',
    name: 'Reserva',
    targetCents: 1000000,  // R$ 10.000
    initialCents: 200000,  // R$ 2.000 já tinha antes (não conta no ritmo nem no mês)
    targetDate: '2027-04-08', // 100 dias após 2026-12-29
    owner: 'casal',
    history: [
      { id: 'h1', type: 'deposit', amountCents: 300000, date: '2026-12-20' } // R$ 3.000 guardados em Dez/2026
    ]
  };

  const m = C.calcGoalMetrics(goal, ref);
  assert.equal(m.savedCents, 500000);
  assert.equal(m.remainingCents, 500000);
  assert.equal(m.pct, 50);
  // Faltam 5.000 em 100 dias = 50/dia, 350/semana, 1522/mês (50 * 30.44)
  assert.equal(m.plan.perDayCents, 5000);
  assert.equal(m.plan.perWeekCents, 35000);
  assert.equal(m.plan.perMonthCents, 152200);
  // Ritmo: 3.000 em 10 dias -> mínimo 30 dias -> 100/dia -> 3.044/mês -> conclui em 50 dias
  assert.equal(m.pace.monthlyCents, 304400);
  assert.equal(m.pace.projectedDate, '2027-02-17');
  assert.equal(m.pace.diffDays, -50); // 50 dias antes do prazo

  // Livre para gastar no mês desconta os R$ 3.000 guardados no mês, sem descontar os R$ 2.000 iniciais
  const state = C.createEmptyState();
  state.transactions.push({ id: 'inc1', type: 'income', amountCents: 500000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-12-05' });
  state.goals.push(goal);
  const summary = C.calcMonthSummary(state, 2026, 11, 'todos', ref);
  assert.equal(summary.guardadoCents, 300000);
  assert.equal(summary.livreCents, 200000);
});

test('persistência em texto/localStorage preserva lançamentos, orçamentos e metas ao reabrir', () => {
  const state = C.createEmptyState();
  state.transactions.push({
    id: 'tx_persist_1',
    type: 'expense',
    amountCents: 123456,
    category: 'casa',
    owner: 'casal',
    description: 'Teste persistência',
    date: '2026-12-29',
    createdAt: 1700000000000
  });
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'casa', 2026, 11, 250000);
  state.goals.push({
    id: 'g_persist',
    name: 'Viagem',
    targetCents: 500000,
    initialCents: 100000,
    targetDate: '2027-12-01',
    owner: 'casal',
    history: [{ id: 'gh1', type: 'deposit', amountCents: 50000, date: '2026-12-29', createdAt: 1700000000001 }],
    createdAt: 1700000000000
  });
  const serialized = JSON.stringify(state);
  const reloaded = C.validateBackupPayload(serialized);
  assert.equal(reloaded.ok, true);
  assert.equal(C.getEffectiveBudgetCents(reloaded.state.budgets, 'casa', 2027, 0), 250000);
  assert.equal(reloaded.state.goals.length, 1);
  const summary = C.calcMonthSummary(reloaded.state, 2026, 11, 'todos', new Date(2026, 11, 29));
  assert.equal(summary.saiuCents, 123456);
  assert.equal(summary.guardadoCents, 50000);
  assert.equal(summary.livreCents, -173456);
});

test('contas fixas recorrem todo mês, ajustam dia 31 em fevereiro e marcam atrasado/pago/a pagar', () => {
  const ref = new Date(2026, 11, 29); // 2026-12-29
  const state = C.createEmptyState();
  state.transactions.push({ id: 'inc1', type: 'income', amountCents: 500000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-12-05' });
  state.bills = [
    { id: 'b_aluguel', name: 'Aluguel', amountCents: 180000, dueDay: 10, category: 'casa', owner: 'casal', variableAmount: false, startMonth: '2026-12', active: true },
    { id: 'b_energia', name: 'Energia', amountCents: 25000, dueDay: 31, category: 'casa', owner: 'casal', variableAmount: true, startMonth: '2026-12', active: true }
  ];

  // Em Dez/2026 dia 29: Aluguel (dia 10) está atrasado, Energia (dia 31) está a pagar
  let decBills = C.getMonthBillsStatus(state, 2026, 11, 'todos', ref);
  assert.equal(decBills[0].status, 'overdue');
  assert.equal(decBills[1].status, 'pending');
  let decSummary = C.calcMonthSummary(state, 2026, 11, 'todos', ref);
  assert.equal(decSummary.aPagarCents, 205000);
  assert.equal(decSummary.livreCents, 295000);

  // Marca Energia como paga com valor real R$ 300,00 -> vira gasto e sai de "a pagar"
  state.transactions.push({ id: 'tx_b2', type: 'expense', amountCents: 30000, category: 'casa', owner: 'casal', description: 'Energia', date: '2026-12-29', billId: 'b_energia', billMonth: '2026-12' });
  state.billPayments['2026-12'] = { b_energia: { txId: 'tx_b2', amountCents: 30000, date: '2026-12-29' } };
  decBills = C.getMonthBillsStatus(state, 2026, 11, 'todos', ref);
  assert.equal(decBills[1].status, 'paid');
  decSummary = C.calcMonthSummary(state, 2026, 11, 'todos', ref);
  assert.equal(decSummary.saiuCents, 30000);
  assert.equal(decSummary.aPagarCents, 180000);
  assert.equal(decSummary.livreCents, 290000);

  // Em Fev/2027 (28 dias): dia 31 ajusta para 28 (domingo) e antecipa para sexta-feira dia 26
  const febBills = C.getMonthBillsStatus(state, 2027, 1, 'todos', ref);
  assert.equal(febBills.length, 2);
  assert.equal(febBills[1].originalDay, 28);
  assert.equal(febBills[1].effectiveDay, 26);
  assert.equal(febBills[1].anticipatedFromWeekend, true);
  assert.equal(febBills[1].status, 'pending');

  // Backup preserva contas e pagamentos
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.bills.length, 2);
  assert.equal(reloaded.state.billPayments['2026-12'].b_energia.amountCents, 30000);
});

test('regras de segurança /blindar e ausência de alert/confirm no código', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /script-src 'self'/);
  assert.doesNotMatch(html, /\bonclick=/i);
  assert.doesNotMatch(app, /(?<!\.)\b(alert|confirm|prompt|eval)\s*\(/);
});

test('VA e VR: 4º dia útil, rollover, split payment e não mistura na pecúnia', () => {
  const ref = new Date(2026, 10, 10); // 10/11/2026 (ciclo 2026-11 ativo, crédito 06/11)
  const state = C.createEmptyState();
  state.purchases = [
    {
      id: 'p1',
      marketName: 'Savegnago',
      date: '2026-11-08',
      total: 100.00,
      paymentMethod: 'va',
      splitPayment: { enabled: true, method1: 'va', amount1: 80.00, method2: 'credito', amount2: 20.00 }
    },
    {
      id: 'p2',
      marketName: 'Restaurante',
      date: '2026-11-09',
      total: 50.00,
      paymentMethod: 'vr'
    },
    {
      // Antes de 06/11/2026 -> cai no ciclo 2026-10
      id: 'p0',
      marketName: 'Padaria',
      date: '2026-11-04',
      total: 30.00,
      paymentMethod: 'vr'
    }
  ];

  const ben = B.getMonthlyBenefitDetails(state, '2026-11', ref);
  assert.equal(ben.vaTotal, 2059.84); // 2050 + 9.84 rollover
  assert.equal(ben.vaSpent, 80.00);   // apenas a parte VA do split
  assert.equal(ben.vaBalance, 1979.84);
  assert.equal(ben.vrTotal, 1105.16); // 17 * 65 + 0.16 rollover
  assert.equal(ben.vrSpent, 50.00);
  assert.equal(ben.vrBalance, 1055.16);

  // Não entra em Entrou/Saiu de dinheiro do Início
  const cashSummary = C.calcMonthSummary(state, 2026, 10, 'todos', ref);
  assert.equal(cashSummary.entrouCents, 0);
  assert.equal(cashSummary.saiuCents, 0);
});

test('NFC-e QR Code parser e importação de backup do Maracaju preservam dados do Finanças', () => {
  const qr = B.parseNfceQrCodeText('https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx?p=35261145543915028000650110001615001748865489|2|1|1|AABBCCDDEEFF');
  assert.equal(qr.marketName, 'Carrefour');
  assert.equal(qr.total, 280.66);
  assert.equal(qr.items.length, 18);

  const cur = C.createEmptyState();
  cur.transactions.push({ id: 'tx_keep', type: 'income', amountCents: 500000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-12-04' });
  const maracajuJson = JSON.stringify({
    comprasRegistros: [
      { id: 'nfe_m1', marketName: 'Atacadão', date: '2026-12-12', total: '264,33', paymentMethod: 'va', items: [] }
    ],
    settings: { benefits: { vaFixedAmount: 2050, vrDailyAmount: 65, monthlyDays: { '2026-12': 20 } } },
    deletedIds: { comprasRegistros: { nfe_deleted: 1700000000000 } }
  });
  const merged = C.mergeMaracajuBackupPayload(cur, maracajuJson);
  assert.equal(merged.ok, true);
  assert.equal(merged.state.transactions.length, 1); // preservado
  assert.equal(merged.state.purchases.length, 1);
  assert.equal(merged.state.purchases[0].total, 264.33);
  assert.equal(merged.state.benefits.monthlyDays['2026-12'], 20);
  assert.ok(merged.state.deletedPurchaseIds.nfe_deleted);
});

test('NFC-e copiada da SEFAZ: extrai itens, quantidades e valores do texto', () => {
  const copied = `
CARREFOUR COMERCIO E INDUSTRIA LTDA
CNPJ: 45.543.915/0280-00
RUA MUNICIPAL , 252 , , IPIRANGA , RIBEIRAO PRETO , SP
ACUCAR REF CARAVELAS (Código: SS010604 )
Qtde.:1 UN: un9 Vl. Unit.: 3,19
Vl. Total
3,19
CHA MATE LEAO LIMA T (Código: SS012261 )
Qtde.:1 UN: un9 Vl. Unit.: 18,29
Vl. Total
18,29
Valor a pagar R$:
21,48
Forma de pagamento:
Vale Alimentação
Número: 161500 Série: 11 Emissão: 03/11/2026 09:41:43 - Via Consumidor
Chave de acesso:
3526 1145 5439 1502 8000 6501 1000 1615 0017 4886 5489
`;
  const parsed = B.parseNfceDanfeText(copied);
  assert.equal(parsed.success, true);
  assert.equal(parsed.marketName, 'Carrefour');
  assert.equal(parsed.total, 21.48);
  assert.equal(parsed.paymentMethod, 'va');
  assert.equal(parsed.date, '2026-11-03');
  assert.equal(parsed.nfeKey, '35261145543915028000650110001615001748865489');
  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.items[0].name, 'ACUCAR REF CARAVELAS');
  assert.equal(parsed.items[0].quantity, 1);
  assert.equal(parsed.items[0].unit, 'UN');
  assert.equal(parsed.items[0].unitPrice, 3.19);
  assert.equal(parsed.items[0].totalPrice, 3.19);
  assert.equal(parsed.items[1].name, 'CHA MATE LEAO LIMA T');
  assert.equal(parsed.items[1].quantity, 1);
  assert.equal(parsed.items[1].unitPrice, 18.29);

  const routed = B.parseNfceQrCodeText(copied);
  assert.equal(routed.items.length, 2);
  assert.equal(routed.total, 21.48);
});

test('NFC-e em texto de cupom térmico: quantidade com três casas é preservada', () => {
  const coupon = [
    'PADARIA E MERCEARIA IRMAOS ARAUJO LTDA',
    'CNPJ: 50.489.095/0001-27 IE: 582124501110 IM: 428201',
    'R. CONSTITUICAO, 1365 VILA TIBERIO',
    'RIBEIRAO PRETO CEP: 14050470',
    'DOCUMENTO AUXILIAR DA NOTA FISCAL CONSUMIDOR ELETRONICA',
    'IT. COD DESCRICAO MERCADORIA QTD. UN UNITARIO TOTAL',
    '001 3000 CAFE DA MANHA 0.442KG 59,90 26.48',
    '002 3076 SUCO MIX JARRA 1UN 17.90 17.90',
    '003 7079 CAPPUCCINO GELADO COM 1UN 13.50 13.50',
    '004 3000 CAFE DA MANHA 0.22KG 59.90 13.18',
    'Qtde. total de itens: 4',
    'Valor Total R$ 71.06',
    'Valor a Pagar R$ 71.06',
    'FORMA PAGAMENTO VALOR PAGO R$',
    'Cartao de Credit 71.06',
    'Consulte pela chave de acesso em https://www.nfce.fazenda.sp.gov.br/consulta',
    '3526 1150 4890 9500 0127 6500 1000 0505 0411 0103 2350',
    'NFC-e No. 000050504 Serie 1 07/11/2026 10:32:35'
  ].join('\n');
  const parsed = B.parseNfceDanfeText(coupon);
  assert.equal(parsed.marketName, 'Padaria e Mercearia Irmãos Araújo');
  assert.equal(parsed.total, 71.06);
  assert.equal(parsed.paymentMethod, 'credito');
  assert.equal(parsed.nfeKey, '35261150489095000127650010000505041101032350');
  assert.equal(parsed.items.length, 4);
  assert.equal(parsed.items[0].quantity, 0.442);
  assert.equal(parsed.items[0].unit, 'KG');
  assert.equal(parsed.items[0].unitPrice, 59.9);
  assert.equal(parsed.items[0].totalPrice, 26.48);
});

test('NFC-e automática: Apps Script GET devolve os itens quando o POST está desatualizado', async () => {
  const originalFetch = global.fetch;
  const sheetsUrl = 'https://script.google.com/macros/s/teste/exec';
  const html = `<html><body>
    <div class="txtTopo">Mercado Teste</div>
    <div>CNPJ: 11.222.333/0001-44</div>
    <table id="tabResult">
      <tr id="Item + 1"><td>
        <span class="txtTit">ARROZ BRANCO</span>
        <span class="Rqtd"><strong>Qtde.:</strong>2</span>
        <span class="RUN"><strong>UN: </strong>UN</span>
        <span class="RvlUnit"><strong>Vl. Unit.:</strong>10,00</span>
        <span class="valor">20,00</span>
      </td></tr>
    </table>
    <div id="totalNota"><span class="totalNumb txtMax">20,00</span></div>
    <div id="linhaTotal"><label class="tx">Vale Alimentação</label></div>
  </body></html>`;
  global.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : String(input);
    const method = (init && init.method) || 'GET';
    if (url === sheetsUrl && method === 'POST') {
      return { ok: true, status: 200, json: async () => ({ ok: false, error: 'Ação desconhecida.' }), text: async () => '' };
    }
    if (url.startsWith(sheetsUrl) && method === 'GET') {
      return { ok: true, status: 200, json: async () => ({ ok: true, html }), text: async () => '' };
    }
    return { ok: true, status: 200, text: async () => '<html>bloqueado</html>', json: async () => ({}) };
  };
  try {
    const result = await B.fetchNfceDetailsOnline(
      'https://www.nfce.fazenda.sp.gov.br/consulta?p=35261145543915028000650110001615001748865499|2|1|1|AABBCCDDEEFF',
      { sheetsUrl, sheetsToken: 'token_teste' }
    );
    assert.equal(result.needsManualPaste, undefined);
    assert.equal(result.source, 'apps-script');
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].name, 'ARROZ BRANCO');
    assert.equal(result.items[0].quantity, 2);
    assert.equal(result.items[0].totalPrice, 20);
    assert.equal(result.total, 20);
  } finally {
    global.fetch = originalFetch;
  }
});

test('Faturas: histórico completo, calculadora NPV, combo e parcelas finalizando', () => {
  const f = F.createEmptyFaturasData();
  assert.equal(F.BASE_ITEMS.length, 90);
  const out2026 = F.getMonthItems(f, 1);
  assert.ok(out2026.length > 0);
  assert.equal(F.getMonthTotal(f, 1), 3418.03);

  // Comparação À vista vs Parcelado
  const comp = F.calculateComparison(f, {
    cashRaw: 1800,
    discPct: 0,
    instRaw: 2000,
    maxN: 10,
    mOff: 1,
    ar: 0.1211,
    cashMethod: 'pix',
    useMiles: true,
    useBudget: true
  });
  assert.equal(comp.opts.length, 10);
  assert.ok(comp.best && comp.best.n >= 1);

  // Entrada + boletos
  const pvBol = F.entradaPV(500, 3, 500, 30, 0.01);
  assert.ok(pvBol > 1900 && pvBol < 2000);

  // Compra combinada
  const combo = F.buildComboPlan(
    [{ name: 'TV', cashPrice: 2000, instTotal: 2400 }, { name: 'Sofá', cashPrice: 3000, instTotal: 3000 }],
    { 0: 4, 1: 3 },
    2
  );
  assert.equal(combo.grandTotal, 5400);
  assert.equal(combo.months[0].sum, 1600);
  assert.equal(combo.months[3].sum, 600);
});

test('Faturas: CSV/OFX parser, categorização universal (Cartão, PIX, Débito, VA/VR) e backup merge', () => {
  const csv = 'Data;Descrição;Valor\n15/09/2026;Savegnago (01/03);150,00\n16/09/2026;Uber Trip;29,90';
  const parsed = F.parseFaturaData(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].val, 150);
  assert.equal(parsed[1].val, 29.9);

  const f = F.createEmptyFaturasData();
  // Regra automática para PIX/Débito/Extrato e Cartão
  assert.equal(F.getItemCategory(f, 'Savegnago Maracaju', 'tx_1', 'casa').id, 'alim');
  assert.equal(F.getItemCategory(f, 'Uber Trip Centro', 'tx_2', 'lazer').id, 'transp');

  // Reclassificação individual vs global
  F.reclassifyItem(f, 'Item Avulso', 'tx_avulso', 'saude', false);
  assert.equal(F.getItemCategory(f, 'Item Avulso', 'tx_avulso').id, 'saude');
  assert.equal(F.getItemCategory(f, 'Loja Diferente', 'tx_4').id, 'outros');
  F.reclassifyItem(f, 'Loja Diferente', 'tx_4', 'pets', true);
  assert.equal(F.getItemCategory(f, 'Loja Diferente', 'tx_5').id, 'pets');

  // Persistência de paymentMethod + spendCat + faturas em validateBackupPayload
  const state = C.createEmptyState();
  state.transactions.push({
    id: 'tx_pix_1',
    type: 'expense',
    amountCents: 4500,
    category: 'alimentacao',
    paymentMethod: 'pix',
    spendCat: 'alim',
    owner: 'casal',
    description: 'Padaria PIX',
    date: '2026-12-29'
  });
  state.faturas = f;
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.transactions[0].paymentMethod, 'pix');
  assert.equal(reloaded.state.transactions[0].spendCat, 'alim');
  assert.equal(reloaded.state.faturas.itemCatMap['tx_avulso::Item Avulso'], 'saude');
  assert.equal(reloaded.state.faturas.itemCatMap['Loja Diferente'], 'pets');

  // Merge de backup vindo do app Faturas preserva lançamentos do Finanças
  const fatBackup = JSON.stringify({
    extraItems: [{ desc: 'Farmácia Extra', val: 89.9, de: 2, ate: 2 }],
    purchHist: [{ name: 'Geladeira', cashPrice: 3000, instTot: 3200, maxN: 10, bestN: 10, date: '2026-10-01' }],
    userCategories: [{ id: 'uc_viagem', label: 'Viagens', color: '#2E6F40', emoji: '✈️' }]
  });
  const merged = F.mergeFaturasBackupPayload(reloaded.state, fatBackup);
  assert.equal(merged.ok, true);
  assert.equal(merged.state.transactions.length, 1);
  assert.equal(merged.state.faturas.extraItems.length, 1);
  assert.equal(merged.state.faturas.purchHist.length, 1);
  assert.equal(F.getCategoryById(merged.state.faturas, 'uc_viagem').label, 'Viagens');
});

test('App Fisio (Scarlet): competência M-1 aparece no mês seguinte (Dez->Jan, Jan->Fev) sem alterar receita real', () => {
  assert.equal(S.getPrevYearMonth(2027, 0), '2026-12'); // Janeiro/2027 lê Dezembro/2026
  assert.equal(S.getPrevYearMonth(2027, 1), '2027-01'); // Fevereiro/2027 lê Janeiro/2027

  const rawPayload = {
    pacientes: [
      { ID: 'p1', Nome: 'Maria Paciente', ValorPadrao: 120, FrequenciaSemanal: '2x', Arquivado: false },
      { ID: 'p2', Nome: 'João Inativo', ValorPadrao: 100, FrequenciaSemanal: '1x', Arquivado: 'Sim' }
    ],
    atendimentos: [
      { ID: 'a1', Paciente: 'Maria Paciente', Data: '2026-12-10', Valor: 120, Status: 'Pago' },
      { ID: 'a2', Paciente: 'Maria Paciente', Data: '2026-12-17', Valor: 120, Status: 'A receber' },
      { ID: 'a3', Paciente: 'Maria Paciente', Data: '2026-12-20', Valor: 120, Status: 'Cancelado' },
      { ID: 'a4', Paciente: 'Maria Paciente', Data: '2027-01-07', Valor: 120, Status: 'Pago' }
    ],
    agendamentos: [
      // Mesmo dia/paciente de a1 -> já realizado, não deve duplicar
      { ID: 'ag1', PacienteID: 'p1', Data: '2026-12-10', Valor: 120, Status: 'Agendado' },
      // Sessão futura prevista em Dezembro sem Valor -> puxa ValorPadrao (120)
      { ID: 'ag2', PacienteID: 'p1', Data: '2026-12-30', Status: 'Agendado' }
    ]
  };

  const ref = new Date(2026, 11, 29); // Dez/2026 ativo
  const fisio = S.processFisioData(rawPayload, ref);
  assert.equal(fisio.pacientesAtivos, 1);
  assert.equal(fisio.capacidadeMensalRecorrente, 960); // 120 * 2 * 4
  assert.equal(fisio.ganhosPorMes['2026-12'].realizado, 120);
  assert.equal(fisio.ganhosPorMes['2026-12'].aReceber, 120);
  assert.equal(fisio.ganhosPorMes['2026-12'].previsto, 120);
  assert.equal(fisio.ganhosPorMes['2026-12'].ganhoPossivel, 360);
  // Nenhuma PII de paciente guardada no resumo financeiro
  assert.equal(JSON.stringify(fisio).includes('Maria Paciente'), false);

  // Em Janeiro/2027 exibe os ganhos de Dezembro/2026
  const janView = S.resolveFisioCaixaMes(fisio, 2027, 0, ref);
  assert.equal(janView.prevYm, '2026-12');
  assert.equal(janView.valor, 360);
  assert.equal(janView.fonte, 'real_mais_previsto');

  // Em Fevereiro/2027: Janeiro/2027 só tem 120 (< 50% de 960), então projeta carteira recorrente (960)
  const febView = S.resolveFisioCaixaMes(fisio, 2027, 1, ref);
  assert.equal(febView.prevYm, '2027-01');
  assert.equal(febView.valor, 960);
  assert.equal(febView.fonte, 'projecao_recorrente');

  // Valor previsto NÃO entra automaticamente em Entrou / Livre para gastar (lançamento real é manual)
  const state = C.createEmptyState();
  state.scarletFisio = fisio;
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.scarletFisio.ganhosPorMes['2026-12'].ganhoPossivel, 360);

  const janSummary = C.calcMonthSummary(reloaded.state, 2027, 0, 'todos', new Date(2027, 0, 5));
  assert.equal(janSummary.entrouCents, 0);
  assert.equal(janSummary.livreCents, 0);
});

test('formas de recebimento/pagamento: receita aceita PIX/transferência e despesa aceita boleto; inválidas são descartadas', () => {
  const state = C.createEmptyState();
  state.transactions.push(
    { id: 'tx_in_1', type: 'income', amountCents: 250000, category: 'fisio_scarlet', owner: 'scarlet', description: 'Atendimentos Fisio', date: '2027-01-20', paymentMethod: 'transferencia' },
    { id: 'tx_out_1', type: 'expense', amountCents: 9000, category: 'casa', owner: 'casal', description: 'Condomínio', date: '2027-01-10', paymentMethod: 'boleto' },
    { id: 'tx_out_2', type: 'expense', amountCents: 1000, category: 'casa', owner: 'casal', description: 'Teste', date: '2027-01-11', paymentMethod: 'cheque-invalido' }
  );
  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.transactions[0].paymentMethod, 'transferencia');
  assert.equal(res.state.transactions[1].paymentMethod, 'boleto');
  assert.equal(res.state.transactions[2].paymentMethod, undefined);

  // Receita real lançada manualmente em Jan/2027 entra em Entrou; previsão do Fisio não
  const sum = C.calcMonthSummary(res.state, 2027, 0, 'todos', new Date(2027, 0, 25));
  assert.equal(sum.entrouCents, 250000);
});

test('normalizeAppsScriptUrl aceita formatos padrão, multi-login e Workspace do celular e rejeita /dev', () => {
  const r1 = C.normalizeAppsScriptUrl('https://script.google.com/macros/s/AKfycb123_abc-DEF/exec');
  assert.equal(r1.ok, true);
  assert.equal(r1.url, 'https://script.google.com/macros/s/AKfycb123_abc-DEF/exec');

  const r2 = C.normalizeAppsScriptUrl('  https://script.google.com/macros/u/0/s/AKfycb123_abc-DEF/exec?usp=sharing \n');
  assert.equal(r2.ok, true);
  assert.equal(r2.url, 'https://script.google.com/macros/u/0/s/AKfycb123_abc-DEF/exec');

  const r3 = C.normalizeAppsScriptUrl('https://script.google.com/a/macros/usp.br/s/AKfycb123_abc-DEF/exec/');
  assert.equal(r3.ok, true);
  assert.equal(r3.url, 'https://script.google.com/a/macros/usp.br/s/AKfycb123_abc-DEF/exec');

  const rDev = C.normalizeAppsScriptUrl('https://script.google.com/macros/s/AKfycb123/dev');
  assert.equal(rDev.ok, false);
  assert.equal(rDev.reason, 'dev');
});

test('calcPearsonCorrelation identifica correlações positivas, negativas e ignora séries curtas', () => {
  assert.equal(C.calcPearsonCorrelation([1, 2], [2, 4]), null);
  assert.equal(C.calcPearsonCorrelation([10, 10, 10], [1, 2, 3]), null);
  const pos = C.calcPearsonCorrelation([100, 200, 300, 400], [50, 100, 150, 200]);
  assert.ok(pos > 0.99);
  const neg = C.calcPearsonCorrelation([100, 200, 300, 400], [400, 300, 200, 100]);
  assert.ok(neg < -0.99);
});

test('categorias personalizadas de receita e gasto sobrevivem ao backup e aos orçamentos', () => {
  const state = C.createEmptyState();
  state.customCategories = [
    { id: 'uc_freela', label: 'Freela', type: 'income', color: '#2E6F40' },
    { id: 'uc_academia', label: 'Academia', type: 'expense', color: '#A63A3A' }
  ];
  state.transactions.push(
    { id: 'tx_freela', type: 'income', amountCents: 120000, category: 'uc_freela', owner: 'matheus', description: 'Freela', date: '2026-12-15', createdAt: 1 },
    { id: 'tx_acad', type: 'expense', amountCents: 15000, category: 'uc_academia', owner: 'matheus', description: 'Academia', date: '2026-12-16', createdAt: 2 }
  );
  state.bills = [{ id: 'bill_acad', name: 'Academia', amountCents: 15000, dueDay: 5, category: 'uc_academia', owner: 'matheus', variableAmount: false, startMonth: '2026-12', active: true, createdAt: 3 }];
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'uc_academia', 2026, 11, 20000);

  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.customCategories.length, 2);
  assert.equal(res.state.transactions[0].category, 'uc_freela');
  assert.equal(res.state.transactions[1].category, 'uc_academia');
  assert.equal(res.state.bills[0].category, 'uc_academia');
  assert.equal(C.getEffectiveBudgetCents(res.state.budgets, 'uc_academia', 2027, 0), 20000);
  const list = C.calcBudgetStatusList(res.state, 2026, 11, 'todos');
  const acad = list.find((c) => c.id === 'uc_academia');
  assert.ok(acad);
  assert.equal(acad.label, 'Academia');
  assert.equal(acad.spentCents, 15000);
  const info = C.getCategoryInfo('income', 'uc_freela', res.state);
  assert.equal(info.label, 'Freela');
});

test('categorias padrão do Faturas podem ser renomeadas e persistem no backup', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  f.categoryEdits = { alim: { label: 'Mercado & Feira', emoji: '🍽️', color: '#2E7D32' } };

  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.faturas.categoryEdits.alim.label, 'Mercado & Feira');
  const cats = F.getAllCategories(res.state.faturas);
  const alim = cats.find((c) => c.id === 'alim');
  assert.equal(alim.label, 'Mercado & Feira');
  assert.equal(alim.isDefault, true);

  const merged = F.mergeFaturasBackupPayload(C.createEmptyState(), JSON.stringify({ categoryEdits: { moda: { label: 'Roupas', color: '#C2185B' } } }));
  assert.equal(merged.ok, true);
  assert.equal(merged.state.faturas.categoryEdits.moda.label, 'Roupas');
});

test('categorias padrão podem ser renomeadas e trocar de cor mantendo o mesmo id', () => {
  const state = C.createEmptyState();
  state.categoryEdits = { casa: { label: 'Lar', color: '#123456' } };
  state.transactions.push({ id: 'tx_casa', type: 'expense', amountCents: 10000, category: 'casa', owner: 'casal', description: 'Aluguel', date: '2026-12-05', createdAt: 1 });
  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.categoryEdits.casa.label, 'Lar');
  const info = C.getCategoryInfo('expense', 'casa', res.state);
  assert.equal(info.label, 'Lar');
  assert.equal(info.color, '#123456');
  const budgetList = C.calcBudgetStatusList(res.state, 2026, 11, 'todos');
  assert.equal(budgetList.find((c) => c.id === 'casa').label, 'Lar');
});

test('feriados nacionais, estaduais e municipais aparecem por mês', () => {
  const jan = B.getHolidaysForMonth(2026, 0);
  assert.ok(jan.some((h) => h.date === '2026-01-01' && h.scope === 'Nacional'));
  assert.ok(jan.some((h) => h.date === '2026-01-20' && /Ribeirão Preto/.test(h.scope)));
  const jun = B.getHolidaysForMonth(2026, 5);
  assert.ok(jun.some((h) => h.date === '2026-06-19' && /Ribeirão Preto/.test(h.scope)));
  const jul = B.getHolidaysForMonth(2026, 6);
  assert.ok(jul.some((h) => h.date === '2026-07-09' && h.scope === 'São Paulo'));
  const ago = B.getHolidaysForMonth(2026, 7);
  assert.ok(ago.some((h) => h.date === '2026-08-15' && /São Carlos/.test(h.scope)));
  const nov = B.getHolidaysForMonth(2026, 10);
  assert.ok(nov.some((h) => h.date === '2026-11-04' && /São Carlos/.test(h.scope)));
  assert.ok(nov.some((h) => h.date === '2026-11-20' && h.scope === 'Nacional'));
  const corpus = B.getHolidaysForMonth(2026, 5).find((h) => h.name === 'Corpus Christi');
  assert.ok(corpus && /Ribeirão Preto/.test(corpus.scope) && /São Carlos/.test(corpus.scope));

  const fev2027 = B.getHolidaysForMonth(2027, 1);
  assert.ok(fev2027.some((h) => h.date === '2027-02-08' && h.name === 'Carnaval'));
  assert.ok(fev2027.some((h) => h.date === '2027-02-09' && h.name === 'Carnaval'));
  assert.ok(fev2027.some((h) => h.name === 'Carnaval' && /Ponto facultativo/.test(h.scope)));
});

test('modo ocultar valores mascara reais sem alterar cálculos', () => {
  const cents = 123456;
  C.setHideValues(true);
  assert.equal(C.formatBRL(cents), 'R$ ••••');
  B.setHideValues(true);
  assert.equal(B.formatCurrencyBRL(1234.56), 'R$ ••••');
  C.setHideValues(false);
  B.setHideValues(false);
  assert.equal(C.formatBRL(cents), 'R$ 1.234,56');
});

test('histórico de descrições é preservado no backup', () => {
  const state = C.createEmptyState();
  state.descriptionHistory = {
    expense: ['Mercado', 'Uber'],
    income: ['Salário'],
    fatura: ['Mercado Livre']
  };
  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.deepEqual(res.state.descriptionHistory.expense, ['Mercado', 'Uber']);
  assert.deepEqual(res.state.descriptionHistory.income, ['Salário']);
  assert.deepEqual(res.state.descriptionHistory.fatura, ['Mercado Livre']);
});

test('backup antigo sem histórico de descrições reaproveita os lançamentos', () => {
  const state = C.createEmptyState();
  state.transactions = [
    { id: 't1', type: 'expense', amountCents: 1000, category: 'alimentacao', owner: 'matheus', description: 'Mercado', date: '2026-10-05', createdAt: 1 },
    { id: 't2', type: 'income', amountCents: 500000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-10-05', createdAt: 2 },
    { id: 't3', type: 'expense', amountCents: 2000, category: 'casa', owner: 'casal', description: 'Mercado', date: '2026-10-06', createdAt: 3 }
  ];
  delete state.descriptionHistory;
  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.descriptionHistory.expense.filter((d) => d === 'Mercado').length, 1);
  assert.ok(res.state.descriptionHistory.expense.includes('Mercado'));
  assert.ok(res.state.descriptionHistory.income.includes('Salário'));
});

test('investimentos: tipo, instituição, valores e meta específica sobrevivem ao backup', () => {
  const state = C.createEmptyState();
  assert.deepEqual(state.investments, []);
  state.investments = [
    { id: 'inv1', name: 'CDB 100% CDI', type: 'cdb', institution: 'Nubank', investedCents: 100000, amountCents: 120000, targetCents: 200000, owner: 'matheus', createdAt: 1 },
    { id: 'inv2', name: 'PETR4', type: 'acoes', institution: 'XP', investedCents: 50000, amountCents: 45000, targetCents: 0, owner: 'scarlet', createdAt: 2 },
    { id: 'inv3', name: 'Tesouro Selic', type: 'tipo-desconhecido', institution: 'Tesouro Nacional', investedCents: 30000, amountCents: 32000, targetCents: 50000, owner: 'owner-invalido', createdAt: 3 },
    { id: 'inv4', name: 'Inválido', type: 'cdb', institution: 'Banco', investedCents: 0, amountCents: 1000, targetCents: 0, owner: 'casal' }
  ];
  const res = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(res.ok, true);
  assert.equal(res.state.investments.length, 3);
  const cdb = res.state.investments.find((i) => i.id === 'inv1');
  assert.equal(cdb.institution, 'Nubank');
  assert.equal(cdb.targetCents, 200000);
  assert.equal(cdb.type, 'cdb');
  const acoes = res.state.investments.find((i) => i.id === 'inv2');
  assert.equal(acoes.targetCents, 0);
  assert.equal(acoes.owner, 'scarlet');
  const tesouro = res.state.investments.find((i) => i.id === 'inv3');
  assert.equal(tesouro.type, 'outro');
  assert.equal(tesouro.owner, 'casal');
  assert.equal(C.getInvestmentType('cdb').label, 'CDB');
  assert.equal(C.getInvestmentType('invalido').id, 'outro');
});

test('orçamento soma gastos do cartão de crédito por categoria e ignora simulações', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  // Gastos feitos em Dez/2026 entram na fatura de Jan/2027 (índice 4 no módulo Faturas: Out/2026=1, Nov=2, Dez=3, Jan/2027=4)
  f.extraItems = [
    { desc: 'Supermercado Savegnago', val: 450.00, de: 4, ate: 4, tag: 'extra', isExtra: true },
    { desc: 'Uber Centro', val: 50.00, de: 4, ate: 4, tag: 'extra', isExtra: true }
  ];
  f.simItems = [
    { d: 'iFood Simulado', v: 999.00, de: 4, ate: 4, group: 'Sim', tag: 'sim' }
  ];
  state.transactions.push({
    id: 'tx_feira',
    type: 'expense',
    amountCents: 15000,
    category: 'alimentacao',
    owner: 'casal',
    description: 'Feira',
    date: '2026-12-08',
    createdAt: 1
  });
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'alimentacao', 2026, 11, 60000); // R$ 600
  state.budgets = C.setCategoryBudgetCents(state.budgets, 'carro', 2026, 11, 5500); // R$ 55

  const all = C.calcBudgetStatusList(state, 2026, 11, 'todos', F);
  const alim = all.find((x) => x.id === 'alimentacao');
  assert.equal(alim.extratoCents, 15000);
  assert.equal(alim.cardCents, 45000);
  assert.equal(alim.spentCents, 60000);
  assert.equal(alim.status, 'warn'); // 600 / 600 = 100% (>= 85% -> warn)

  const carro = all.find((x) => x.id === 'carro');
  assert.equal(carro.cardCents, 5000);
  assert.equal(carro.spentCents, 5000);
  assert.equal(carro.status, 'warn'); // 50 / 55 = 90.9% -> warn

  // Nova compra no cartão (fatura Jan/2027 = competência Dez/2026) ultrapassa o limite -> 'over'
  f.extraItems.push({ desc: 'Restaurante Borelli', val: 100.00, de: 4, ate: 4, tag: 'extra', isExtra: true });
  const overAll = C.calcBudgetStatusList(state, 2026, 11, 'todos', F);
  const alimOver = overAll.find((x) => x.id === 'alimentacao');
  assert.equal(alimOver.cardCents, 55000);
  assert.equal(alimOver.spentCents, 70000);
  assert.equal(alimOver.status, 'over');

  // Simulação de R$ 999 não entra no orçamento
  assert.equal(alim.spentCents, 60000);

  // Filtro individual (Matheus) não mistura gastos do cartão compartilhado do casal
  const matheusOnly = C.calcBudgetStatusList(state, 2026, 11, 'matheus', F);
  const alimMatheus = matheusOnly.find((x) => x.id === 'alimentacao');
  assert.equal(alimMatheus.cardCents, 0);
  assert.equal(alimMatheus.spentCents, 0);
});

test('orçamento soma VA/VR, lista itens por descrição e aceita emoji/categoria customizada unificada', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  state.customCategories = [
    { id: 'uc_viagem', label: 'Viagens', type: 'expense', color: '#2E6F40', emoji: '✈️' }
  ];
  state.categoryEdits = { casa: { label: 'Nosso Lar', emoji: '🏡', color: '#B5542E' } };
  state.transactions.push({
    id: 'tx_aluguel',
    type: 'expense',
    amountCents: 180000,
    category: 'casa',
    owner: 'casal',
    description: 'Aluguel Dezembro',
    date: '2026-12-05',
    paymentMethod: 'pix',
    createdAt: 1
  });
  f.extraItems = [
    { desc: 'Passagem Aérea', val: 350.00, de: 4, ate: 4, tag: 'extra', isExtra: true }
  ];
  F.reclassifyItem(f, 'Passagem Aérea', F.overKey('Passagem Aérea', 4), 'uc_viagem', true);
  state.purchases = [
    {
      id: 'nfe_merc_1',
      marketName: 'Savegnago',
      date: '2026-12-12',
      monthKey: '2026-12',
      total: 220.50,
      paymentMethod: 'va',
      category: 'alimentacao',
      notes: 'Compras da semana',
      items: []
    },
    {
      id: 'nfe_pet_vr',
      marketName: 'Petlove Loja',
      date: '2026-12-14',
      monthKey: '2026-12',
      total: 80.00,
      paymentMethod: 'vr',
      category: 'pets',
      items: []
    }
  ];

  const list = C.calcBudgetStatusList(state, 2026, 11, 'todos', F);
  const casa = list.find((x) => x.id === 'casa');
  assert.equal(casa.label, 'Nosso Lar');
  assert.equal(casa.emoji, '🏡');
  assert.ok(casa.items.some((i) => i.desc === 'Aluguel Dezembro' && i.amountCents === 180000));

  const alim = list.find((x) => x.id === 'alimentacao');
  assert.equal(alim.benefitsCents, 22050);
  assert.equal(alim.items[0].sourceLabel, 'VA');
  assert.ok(alim.items[0].desc.includes('Savegnago'));

  const pets = list.find((x) => x.id === 'pets');
  assert.equal(pets.benefitsCents, 8000);
  assert.equal(pets.items[0].desc, 'Petlove Loja');

  const viagem = list.find((x) => x.id === 'uc_viagem');
  assert.ok(viagem);
  assert.equal(viagem.emoji, '✈️');
  assert.equal(viagem.cardCents, 35000);
  assert.equal(viagem.items[0].desc, 'Passagem Aérea');

  const backupRes = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(backupRes.ok, true);
  assert.equal(backupRes.state.customCategories[0].emoji, '✈️');
  assert.equal(backupRes.state.categoryEdits.casa.emoji, '🏡');
  assert.equal(backupRes.state.purchases[1].category, 'pets');
});

test('contas fixas preservam meses anteriores e aplicam novo vencimento/valor nos meses seguintes', () => {
  const state = C.createEmptyState();
  state.bills = [{
    id: 'bill_alu',
    name: 'Aluguel',
    amountCents: 200000,
    dueDay: 5,
    category: 'casa',
    owner: 'casal',
    variableAmount: false,
    startMonth: '2026-10',
    active: true,
    revisions: {
      '2027-01': {
        name: 'Aluguel Reajustado',
        amountCents: 225000,
        dueDay: 18,
        category: 'casa',
        owner: 'casal',
        variableAmount: false
      }
    }
  }];

  // 05/12/2026 é sábado -> antecipa para sexta-feira 04/12/2026 preservando o dia original 5
  const dec = C.getMonthBillsStatus(state, 2026, 11, 'todos', new Date(2026, 11, 2))[0];
  assert.equal(dec.name, 'Aluguel');
  assert.equal(dec.originalDay, 5);
  assert.equal(dec.effectiveDay, 4);
  assert.equal(dec.anticipatedFromWeekend, true);
  assert.equal(dec.effectiveAmountCents, 200000);

  const jan = C.getMonthBillsStatus(state, 2027, 0, 'todos', new Date(2026, 11, 2))[0];
  assert.equal(jan.name, 'Aluguel Reajustado');
  assert.equal(jan.effectiveDay, 18);
  assert.equal(jan.effectiveAmountCents, 225000);

  const fev = C.getMonthBillsStatus(state, 2027, 1, 'todos', new Date(2026, 11, 2))[0];
  assert.equal(fev.effectiveDay, 18);
  assert.equal(fev.effectiveAmountCents, 225000);

  const backupRes = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(backupRes.ok, true);
  assert.equal(backupRes.state.bills[0].revisions['2027-01'].dueDay, 18);
  assert.equal(backupRes.state.bills[0].revisions['2027-01'].amountCents, 225000);
});

test('contas aceitam mês futuro específico, opção única e data para acabar', () => {
  const state = C.createEmptyState();
  state.bills = [
    {
      id: 'bill_iptu_unico',
      name: 'IPTU Cota Única',
      amountCents: 95000,
      dueDay: 15,
      category: 'casa',
      owner: 'casal',
      variableAmount: false,
      startMonth: '2027-03',
      recurring: false,
      endMonth: ''
    },
    {
      id: 'bill_curso',
      name: 'Curso Semestral',
      amountCents: 40000,
      dueDay: 10,
      category: 'lazer',
      owner: 'matheus',
      variableAmount: false,
      startMonth: '2027-02',
      recurring: true,
      endMonth: '2027-04'
    }
  ];

  // Jan/2027: nenhuma das duas começou
  assert.equal(C.getMonthBillsStatus(state, 2027, 0, 'todos', new Date(2027, 0, 1)).length, 0);

  // Fev/2027: apenas Curso Semestral
  const fev = C.getMonthBillsStatus(state, 2027, 1, 'todos', new Date(2027, 1, 1));
  assert.deepEqual(fev.map((b) => b.id), ['bill_curso']);

  // Mar/2027: ambas aparecem
  const mar = C.getMonthBillsStatus(state, 2027, 2, 'todos', new Date(2027, 2, 1));
  assert.deepEqual(mar.map((b) => b.id), ['bill_curso', 'bill_iptu_unico']);

  // Abr/2027: IPTU único sumiu; Curso Semestral ainda está no último mês (endMonth = 2027-04)
  const abr = C.getMonthBillsStatus(state, 2027, 3, 'todos', new Date(2027, 3, 1));
  assert.deepEqual(abr.map((b) => b.id), ['bill_curso']);

  // Mai/2027: Curso Semestral já encerrou em Abr/2027
  assert.equal(C.getMonthBillsStatus(state, 2027, 4, 'todos', new Date(2027, 4, 1)).length, 0);

  const backupRes = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(backupRes.ok, true);
  assert.equal(backupRes.state.bills[0].recurring, false);
  assert.equal(backupRes.state.bills[1].endMonth, '2027-04');
});

test('VA e VR: dezembro 2026 usa 4100 e saldo restante passa automaticamente para janeiro 2027 (2050 + VR)', () => {
  const state = C.createEmptyState();
  // Legado com 4100 salvo globalmente sem monthlyVaAmounts deve migrar apenas 2026-12 para 4100
  state.benefits = {
    vaFixedAmount: 4100,
    vrDailyAmount: 65,
    monthlyRolloverOverrides: {
      '2027-01': { vaRollover: 0, vrRollover: 0 } // sem manual: true -> não trava em zero
    }
  };
  state.purchases = [
    { id: 'p_dez_va', marketName: 'Mercado Dez', date: '2026-12-12', monthKey: '2026-12', total: 3500.00, paymentMethod: 'va' },
    { id: 'p_dez_vr', marketName: 'Restaurante Dez', date: '2026-12-15', monthKey: '2026-12', total: 930.00, paymentMethod: 'vr' }
  ];

  const dec = B.getMonthlyBenefitDetails(state, '2026-12', new Date(2026, 11, 20));
  assert.equal(dec.vaDeposit, 4100);
  const expectedDecBalanceVa = Number((dec.vaTotal - 3500).toFixed(2));
  const expectedDecBalanceVr = Number((dec.vrTotal - 930).toFixed(2));
  assert.equal(dec.vaBalance, expectedDecBalanceVa);
  assert.equal(dec.vrBalance, expectedDecBalanceVr);

  const jan = B.getMonthlyBenefitDetails(state, '2027-01', new Date(2027, 0, 15));
  assert.equal(jan.vaDeposit, 2050);
  assert.equal(jan.vrDeposit, Number((jan.vrDays * 65).toFixed(2)));
  assert.equal(jan.vaRollover, Math.max(0, expectedDecBalanceVa));
  assert.equal(jan.vrRollover, Math.max(0, expectedDecBalanceVr));
  assert.equal(jan.vaTotal, Number((2050 + jan.vaRollover).toFixed(2)));

  // validateBackupPayload / sanitizeState deve preservar monthlyVaAmounts e flag manual nos overrides
  const backupRes = C.validateBackupPayload(JSON.stringify({
    ...C.createEmptyState(),
    benefits: {
      vaFixedAmount: 2050,
      monthlyVaAmounts: { '2026-12': 4100 },
      monthlyRolloverOverrides: { '2027-02': { vaRollover: 120.5, vrRollover: 45, manual: true } }
    }
  }));
  assert.equal(backupRes.ok, true);
  assert.equal(backupRes.state.benefits.monthlyVaAmounts['2026-12'], 4100);
  assert.equal(backupRes.state.benefits.monthlyRolloverOverrides['2027-02'].manual, true);
  assert.equal(backupRes.state.benefits.monthlyRolloverOverrides['2027-02'].vaRollover, 120.5);
});

test('Orçamento: getMonthUncategorizedItems detecta itens sem categoria e calcBudgetStatusList inclui metadados de origem', () => {
  const state = C.createEmptyState();
  const targetIdx = F.spendMonthKeyToInvoiceMIdx('2028-06');
  state.transactions = [
    { id: 'tx_sem_cat', type: 'expense', amountCents: 12345, category: 'nao_existe', description: 'Gasto sem cat', date: '2028-06-10', owner: 'casal' },
    { id: 'tx_ok', type: 'expense', amountCents: 5000, category: 'casa', description: 'Luz', date: '2028-06-11', owner: 'casal' }
  ];
  state.faturas = {
    extraItems: [
      { desc: 'Compra Xyz Aleatória', val: 88.50, de: targetIdx, ate: targetIdx },
      { desc: 'Uber Centro', val: 25.00, de: targetIdx, ate: targetIdx }
    ],
    itemCatMap: {
      'Uber Centro': 'carro'
    },
    userCatRules: []
  };
  state.purchases = [
    { id: 'pur_sem_cat', marketName: 'Loja Diversa', date: '2028-06-12', monthKey: '2028-06', total: 42.00, paymentMethod: 'va' },
    { id: 'pur_com_cat', marketName: 'Sacolão Bom', date: '2028-06-13', monthKey: '2028-06', total: 60.00, paymentMethod: 'va', category: 'alimentacao' }
  ];

  const uncat = C.getMonthUncategorizedItems(state, 2028, 5, 'todos', F);
  const sources = uncat.map((u) => `${u.sourceType}:${u.desc}`);
  assert.ok(sources.some((s) => s.includes('extrato:Gasto sem cat')));
  assert.ok(sources.some((s) => s.includes('faturas:Compra Xyz Aleatória')));
  assert.ok(sources.some((s) => s.includes('beneficios:Loja Diversa')));
  assert.equal(uncat.length, 3);

  const statuses = C.calcBudgetStatusList(state, 2028, 5, 'todos', F);
  const alim = statuses.find((s) => s.id === 'alimentacao');
  assert.ok(alim);
  const purItem = alim.items.find((i) => i.sourceId === 'pur_com_cat');
  assert.ok(purItem);
  assert.equal(purItem.sourceType, 'beneficios');
  assert.equal(purItem.scopeKey, 'nfe_pur_com_cat');
});

test('VA e VR: rollover para janeiro ignora monthlyEndingBalances obsoleto de dezembro (2050/845) e usa saldo real atual', () => {
  const state = C.createEmptyState();
  state.benefits = {
    vaFixedAmount: 2050,
    vrDailyAmount: 65,
    monthlyDays: { '2026-10': 17, '2026-11': 17, '2026-12': 13 },
    monthlyVaAmounts: { '2026-12': 4100 },
    monthlyEndingBalances: {
      '2026-10': { vaEndingBalance: 9.84 },
      '2026-12': { vaEndingBalance: 2050, vrEndingBalance: 845 }
    }
  };
  // Nov/2026 gasta tudo para chegar limpo em Dez/2026, e Dez/2026 fica com 738,25 VA e 67,95 VR
  state.purchases = [
    { id: 'nov_va', marketName: 'Mercado Nov', date: '2026-11-10', monthKey: '2026-11', total: 2059.84, paymentMethod: 'va' },
    { id: 'nov_vr', marketName: 'Rest Nov', date: '2026-11-11', monthKey: '2026-11', total: 1105.16, paymentMethod: 'vr' },
    { id: 'dez_va', marketName: 'Mercado Dez', date: '2026-12-10', monthKey: '2026-12', total: 3361.75, paymentMethod: 'va' },
    { id: 'dez_vr', marketName: 'Rest Dez', date: '2026-12-12', monthKey: '2026-12', total: 777.05, paymentMethod: 'vr' }
  ];

  // Em 30/12/2026 (ciclo de dezembro ainda ativo)
  const decActive = B.getMonthlyBenefitDetails(state, '2026-12', new Date(2026, 11, 30));
  assert.equal(decActive.vaBalance, 738.25);
  assert.equal(decActive.vrBalance, 67.95);

  const janWhileDecActive = B.getMonthlyBenefitDetails(state, '2027-01', new Date(2026, 11, 30));
  assert.equal(janWhileDecActive.vaRollover, 738.25);
  assert.equal(janWhileDecActive.vrRollover, 67.95);
  assert.equal(janWhileDecActive.vaTotal, 2788.25);

  // Em 10/01/2027 (ciclo de dezembro já encerrado, monthlyEndingBalances obsoleto maior que saldo real também não sobrescreve)
  const janAfterDecClosed = B.getMonthlyBenefitDetails(state, '2027-01', new Date(2027, 0, 10));
  assert.equal(janAfterDecClosed.vaRollover, 738.25);
  assert.equal(janAfterDecClosed.vrRollover, 67.95);

  // closeBenefitCycleEarly + compra tardia continua refletindo no ciclo seguinte
  B.closeBenefitCycleEarly(state, '2026-12', '2027-01-05', new Date(2027, 0, 5));
  state.purchases.push({ id: 'dez_tardio', marketName: 'Padaria', date: '2026-12-29', monthKey: '2026-12', total: 38.25, paymentMethod: 'va' });
  const janLate = B.getMonthlyBenefitDetails(state, '2027-01', new Date(2027, 0, 6));
  assert.equal(janLate.vaRollover, 700.00);

  // mergeMaracajuBackupPayload preserva monthlyVaAmounts
  const merged = C.mergeMaracajuBackupPayload(state, JSON.stringify({
    comprasRegistros: [],
    settings: { benefits: { vaFixedAmount: 2050, monthlyDays: { '2027-01': 22 } } }
  }));
  assert.equal(merged.ok, true);
  assert.equal(merged.state.benefits.monthlyVaAmounts['2026-12'], 4100);
});

test('Cartão por competência: mês dos gastos soma a fatura do mês seguinte (Dez/2026 -> Jan/2027) e bate com Orçamento e Relatórios', () => {
  assert.equal(F.spendMonthKeyToInvoiceMIdx('2026-11'), 3); // Dez/2026 fatura = gastos de Nov/2026
  assert.equal(F.spendMonthKeyToInvoiceMIdx('2026-12'), 4); // Jan/2027 fatura = gastos de Dez/2026
  assert.equal(F.spendMonthKeyToInvoiceMIdx('2027-01'), 5); // Fev/2027 fatura = gastos de Jan/2027
  assert.equal(F.invoiceMIdxToSpendMonthKey(1), '2026-09');
  assert.equal(F.invoiceMIdxToSpendMonthKey(3), '2026-11');
  assert.equal(F.invoiceMIdxToSpendMonthKey(4), '2026-12');
  assert.equal(F.invoiceMIdxToSpendMonthKey(5), '2027-01');

  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  // Adiciona extra único em Jan/2027 (mIdx = 4) e simulação que deve ser ignorada
  f.extraItems = [
    { desc: 'Compra Natal Extra', val: 111.19, de: 4, ate: 4, tag: 'extra', isExtra: true }
  ];
  f.simItems = [
    { d: 'Simulação Teste', v: 500.00, de: 4, ate: 4, group: 'Sim', tag: 'sim' }
  ];

  // Verifica mês a mês que a soma do cartão no Orçamento bate ao centavo com os itens não-simulados da fatura M+1
  const pairs = [
    { y: 2026, m: 8, invIdx: 1 },  // Set/2026 -> Out/2026
    { y: 2026, m: 9, invIdx: 2 },  // Out/2026 -> Nov/2026
    { y: 2026, m: 10, invIdx: 3 }, // Nov/2026 -> Dez/2026
    { y: 2026, m: 11, invIdx: 4 }, // Dez/2026 -> Jan/2027
    { y: 2027, m: 0, invIdx: 5 }   // Jan/2027 -> Fev/2027
  ];
  for (const p of pairs) {
    const budgetCardCents = C.calcBudgetStatusList(state, p.y, p.m, 'todos', F)
      .reduce((sum, cat) => sum + cat.cardCents, 0);
    const invoiceRealCents = F.getMonthItems(f, p.invIdx)
      .filter((it) => !it.isSimul && Number(it.val) > 0)
      .reduce((sum, it) => sum + Math.round(it.val * 100), 0);
    assert.equal(budgetCardCents, invoiceRealCents);
  }

  // Em Dez/2026, BASE_ITEMS de Jan/2027 (588,81) + extra (111,19) = 700,00 (70000 centavos)
  const decCardCents = C.calcBudgetStatusList(state, 2026, 11, 'todos', F)
    .reduce((sum, cat) => sum + cat.cardCents, 0);
  assert.equal(decCardCents, 70000);
});

test('Faturas: confirmSimItems converte simulados do mês em lançamentos reais sem afetar outros meses', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  f.simItems = [
    { d: 'Compra A 1/2', v: 300.00, de: 4, ate: 4, group: 'grpA', tag: 'sim' },
    { d: 'Compra A 2/2', v: 300.00, de: 5, ate: 5, group: 'grpA', tag: 'sim' },
    { d: 'Assinatura Sim', v: 283.56, de: 4, ate: 6, group: 'grpB', tag: 'sim' }
  ];

  // Antes de confirmar: Jan/2027 (mIdx = 4) tem 588,81 reais + 583,56 simulados = 1172,37 total na fatura
  assert.equal(F.getMonthTotal(f, 4), 1172.37);
  const realBefore = C.calcBudgetStatusList(state, 2026, 11, 'todos', F).reduce((s, c) => s + c.cardCents, 0);
  assert.equal(realBefore, 58881);

  // Confirma somente 'Compra A 1/2' em Jan/2027
  assert.equal(F.confirmSimItems(f, 4, 'Compra A 1/2', 'grpA'), 1);
  assert.equal(F.getMonthTotal(f, 4), 1172.37);
  const realMid = C.calcBudgetStatusList(state, 2026, 11, 'todos', F).reduce((s, c) => s + c.cardCents, 0);
  assert.equal(realMid, 88881); // 588,81 + 300,00

  // Confirma todos os simulados restantes de Jan/2027 (divide 'Assinatura Sim' de 4..6 em extra em 4 e mantém 5..6 simulados)
  assert.equal(F.confirmSimItems(f, 4), 1);
  const realAfter = C.calcBudgetStatusList(state, 2026, 11, 'todos', F).reduce((s, c) => s + c.cardCents, 0);
  assert.equal(realAfter, 117237);

  // Em Fev/2027 (mIdx = 5), os itens de Fev continuam simulados sem duplicação
  const fevItems = F.getMonthItems(f, 5);
  assert.equal(fevItems.filter((x) => x.isSimul).length, 2);
});

test('Relatórios e Orçamento: isExpenseItemUncategorized identifica itens sem categoria e atualiza após classificar', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  const scopeKey = F.overKey('Loja Desconhecida', 4);

  // Item desconhecido sem regra -> não categorizado (true)
  assert.equal(C.isExpenseItemUncategorized(state, F, { sourceType: 'faturas', desc: 'Loja Desconhecida', scopeKey }), true);
  // Item com regra automática ('Shopee *Samsung' -> compras) -> categorizado (false)
  assert.equal(C.isExpenseItemUncategorized(state, F, { sourceType: 'faturas', desc: 'Shopee *Samsung - Parcela 3/10', scopeKey: F.overKey('Shopee *Samsung - Parcela 3/10', 5) }), false);
  // Item VA/VR desconhecido -> true; após classificar explicitamente -> false
  assert.equal(C.isExpenseItemUncategorized(state, F, { sourceType: 'beneficios', desc: 'Banca Xyz Teste', scopeKey: 'nfe_q1' }), true);
  assert.equal(C.isExpenseItemUncategorized(state, F, { sourceType: 'beneficios', category: 'alimentacao', desc: 'Banca Xyz Teste', scopeKey: 'nfe_q1' }), false);

  // Após reclassificar o item do cartão -> deixa de ser não categorizado
  F.reclassifyItem(f, 'Loja Desconhecida', scopeKey, 'casa', false);
  assert.equal(C.isExpenseItemUncategorized(state, F, { sourceType: 'faturas', desc: 'Loja Desconhecida', scopeKey }), false);
});

test('Alertas de vencimento: detecta contas 1 dia antes (inclusive na virada do mês/ano), hoje e atrasadas', () => {
  const state = C.createEmptyState();
  state.bills = [
    { id: 'b_ano_novo', name: 'Aluguel Janeiro', amountCents: 220000, dueDay: 1, category: 'casa', owner: 'casal', startMonth: '2027-01', recurring: false, active: true },
    { id: 'b_hoje', name: 'Internet', amountCents: 12000, dueDay: 31, category: 'casa', owner: 'casal', recurring: true, active: true },
    { id: 'b_atrasada', name: 'Energia', amountCents: 25000, dueDay: 15, category: 'casa', owner: 'matheus', recurring: true, active: true },
    { id: 'b_paga', name: 'Água', amountCents: 8000, dueDay: 1, category: 'casa', owner: 'casal', startMonth: '2027-01', recurring: true, active: true },
    { id: 'b_longe', name: 'Academia', amountCents: 15000, dueDay: 10, category: 'casa', owner: 'casal', startMonth: '2027-01', recurring: true, active: true }
  ];
  state.billPayments['2027-01'] = { b_paga: { txId: 'tx_1', amountCents: 8000, date: '2026-12-30' } };
  state.billAlerts = C.sanitizeBillAlerts({
    inAppEnabled: true,
    emailEnabled: true,
    emails: ['Matheus@Exemplo.com', 'invalido', 'scarlet@exemplo.com', 'matheus@exemplo.com'],
    daysBefore: 1
  });
  assert.deepEqual(state.billAlerts.emails, ['matheus@exemplo.com', 'scarlet@exemplo.com']);
  assert.equal(state.billAlerts.daysBefore, 1);

  // Referência 31/12/2026 -> deve detectar Aluguel Janeiro vencendo em 01/01/2027 (1 dia antes)
  const alerts = C.getUpcomingBillAlerts(state, 'todos', new Date(2026, 11, 31));
  assert.deepEqual(alerts.tomorrow.map((b) => b.id), ['b_ano_novo']);
  assert.equal(alerts.tomorrow[0].dueDateISO, '2027-01-01');
  assert.equal(alerts.tomorrow[0].daysUntil, 1);
  assert.deepEqual(alerts.today.map((b) => b.id), ['b_hoje']);
  assert.deepEqual(alerts.overdue.map((b) => b.id), ['b_atrasada']);
  // b_paga foi paga e b_longe (dia 10) está a mais de 1 dia
  assert.equal(alerts.all.some((b) => b.id === 'b_paga' || b.id === 'b_longe'), false);

  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.billAlerts.emailEnabled, true);
  assert.deepEqual(reloaded.state.billAlerts.emails, ['matheus@exemplo.com', 'scarlet@exemplo.com']);
});

test('Alertas diários para Matheus e Scarlet: configuração na aba Backup, escopo da Scarlet e envio no Apps Script', () => {
  const vm = require('node:vm');
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const gas = fs.readFileSync(path.join(root, 'apps_script.gs'), 'utf8');

  // Card de configuração de alertas está na aba Backup e configurações (#view-backup) e atalho está em Contas
  const backupStart = html.indexOf('id="view-backup"');
  const alertsCardPos = html.indexOf('id="billAlertsCard"');
  assert.ok(backupStart > 0 && alertsCardPos > backupStart, 'billAlertsCard deve estar dentro de #view-backup');
  assert.match(html, /id="billAlertEmailScarlet"/);
  assert.match(html, /id="billAlertScarletScope"/);
  assert.match(html, /id="btnGoBillAlertsConfig"/);

  // Privacidade: e-mails pessoais (@gmail.com) não podem estar hardcoded no repositório público
  assert.doesNotMatch(html + gas, /@gmail\.com/i);

  // Sanitização e backup dos campos dedicados de Matheus e Scarlet
  const state = C.createEmptyState();
  state.billAlerts = C.sanitizeBillAlerts({
    inAppEnabled: true,
    emailEnabled: true,
    matheusEnabled: true,
    matheusEmail: 'Matheus@Exemplo.com',
    scarletEnabled: true,
    scarletEmail: 'Scarlet@Exemplo.com',
    scarletScope: 'own_and_casal',
    emails: ['scarlet@exemplo.com', 'extra@exemplo.com', 'invalido'],
    daysBefore: 1
  });
  assert.equal(state.billAlerts.matheusEmail, 'matheus@exemplo.com');
  assert.equal(state.billAlerts.scarletEmail, 'scarlet@exemplo.com');
  assert.equal(state.billAlerts.scarletScope, 'own_and_casal');
  assert.deepEqual(state.billAlerts.emails, ['extra@exemplo.com']);

  const rec = C.getBillAlertRecipients(state.billAlerts);
  assert.deepEqual(rec.emails, ['matheus@exemplo.com', 'scarlet@exemplo.com', 'extra@exemplo.com']);

  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.billAlerts.scarletEmail, 'scarlet@exemplo.com');
  assert.equal(reloaded.state.billAlerts.scarletScope, 'own_and_casal');

  // Executa resolveAlertPlans_ e filterBillsByScope_ diretamente do apps_script.gs
  const propsStore = {};
  const ctx = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => propsStore[k] || '',
        setProperty: (k, v) => { propsStore[k] = String(v); }
      })
    },
    Session: {
      getEffectiveUser: () => ({ getEmail: () => 'dono@exemplo.com' })
    },
    Logger: { log: () => {} }
  };
  vm.runInNewContext(gas, ctx);

  // Mesmo quando apenas o e-mail da Scarlet é preenchido, Matheus continua recebendo pela conta dona da planilha
  const planAll = ctx.resolveAlertPlans_({
    billAlerts: { matheusEnabled: true, matheusEmail: '', scarletEnabled: true, scarletEmail: 'scarlet@exemplo.com', scarletScope: 'all' }
  });
  assert.deepEqual(Array.from(planAll.allScopeEmails), ['dono@exemplo.com', 'scarlet@exemplo.com']);
  assert.deepEqual(Array.from(planAll.scarletOwnEmails), []);

  // Quando Scarlet escolhe apenas Casal e Scarlet, ela vai no grupo filtrado
  const planFiltered = ctx.resolveAlertPlans_({
    billAlerts: { matheusEnabled: true, matheusEmail: '', scarletEnabled: true, scarletEmail: 'scarlet@exemplo.com', scarletScope: 'own_and_casal' }
  });
  assert.deepEqual(Array.from(planFiltered.allScopeEmails), ['dono@exemplo.com']);
  assert.deepEqual(Array.from(planFiltered.scarletOwnEmails), ['scarlet@exemplo.com']);

  const filtered = ctx.filterBillsByScope_({
    todayISO: '2026-12-30',
    tomorrowISO: '2026-12-31',
    dueTomorrow: [
      { id: '1', name: 'Aluguel', owner: 'casal' },
      { id: '2', name: 'Psicóloga', owner: 'scarlet' },
      { id: '3', name: 'Faculdade', owner: 'matheus' }
    ],
    dueToday: [],
    overdue: []
  }, 'own_and_casal');
  assert.deepEqual(Array.from(filtered.dueTomorrow, (b) => b.id), ['1', '2']);
});

test('Cartões: remove simulados duplicados e impede reaparecimento após excluir ou confirmar', () => {
  const state = C.createEmptyState();
  const f = F.ensureFaturasState(state);
  f.simItems = [
    { d: 'Sofá Novo 1/3', v: 450.00, de: 4, ate: 6, group: 'Sofa', tag: 'sim' },
    { d: 'Sofa Novo 1/3', v: 450.00, de: 4, ate: 6, group: '', tag: 'sim' },
    { d: 'Cadeira', v: 200.00, de: 4, ate: 4, group: 'Cadeira', tag: 'sim' }
  ];

  // Deduplicação limpa a cópia repetida automaticamente
  const cleaned = F.dedupeSimItems(f);
  assert.equal(cleaned, 1);
  assert.equal(f.simItems.length, 2);

  // Excluir 'Sofa' remove e grava lápides
  const delRes = F.deleteSimItems(f, 'Sofa', 'Sofá Novo 1/3', 450.00);
  assert.equal(delRes.removed.length, 1);
  assert.equal(f.simItems.length, 1);
  assert.ok(Object.keys(f.deletedSimKeys).length > 0);

  // Reimportar backup antigo do Faturas NÃO ressuscita o simulado excluído
  const merged = F.mergeFaturasBackupPayload(state, {
    simItems: [
      { d: 'Sofá Novo 1/3', v: 450.00, de: 4, ate: 6, group: 'Sofa', tag: 'sim' },
      { d: 'Cadeira', v: 200.00, de: 4, ate: 4, group: 'Cadeira', tag: 'sim' }
    ]
  });
  assert.equal(merged.ok, true);
  assert.equal(merged.state.faturas.simItems.length, 1);
  assert.equal(merged.state.faturas.simItems[0].d, 'Cadeira');

  // Backup/restore preserva deletedSimKeys e continua bloqueando o item excluído
  const reloaded = C.validateBackupPayload(JSON.stringify(merged.state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.faturas.simItems.length, 1);
  assert.ok(Object.keys(reloaded.state.faturas.deletedSimKeys).length > 0);

  // Confirmar 'Cadeira' no mês 4 move para extraItems e reimportar do Faturas não duplica
  assert.equal(F.confirmSimItems(reloaded.state.faturas, 4, 'Cadeira', 'Cadeira'), 1);
  assert.equal(reloaded.state.faturas.simItems.length, 0);
  const mergedAgain = F.mergeFaturasBackupPayload(reloaded.state, {
    simItems: [{ d: 'Cadeira', v: 200.00, de: 4, ate: 4, group: 'Cadeira', tag: 'sim' }]
  });
  assert.equal(mergedAgain.state.faturas.simItems.length, 0);
});

test('Backup instantâneo silencioso, persistência do e-mail ao atualizar e remoção da sincronização com Maracaju e Faturas', () => {
  const root = path.resolve(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  // Debounce instantâneo (<= 150ms), flag pendingLocalPush e flush no pagehide/visibilitychange
  assert.match(app, /scheduleCloudSync\(80\)/);
  assert.match(app, /pendingLocalPush:\s*true/);
  assert.match(app, /window\.addEventListener\('pagehide',\s*flushPendingCloudBackup\)/);

  // Campos de e-mail salvam já no evento input e blur
  assert.match(app, /billAlertEmailScarlet.*el\.addEventListener\('input'/s);

  // A sincronização com os apps descontinuados foi removida do código e da tela.
  assert.doesNotMatch(app, /syncMaracajuSource|syncFaturasSource|syncAllSources|btnPullMaracajuCloud|btnPullFaturasCloud|maracajuUrlInput|faturasUrlInput/);
  assert.doesNotMatch(html, /Importar do Maracaju|Importar do Faturas|maracajuUrlInput|faturasUrlInput|btnPullMaracajuCloud|btnPullFaturasCloud/);
  assert.match(app, /cleanupDiscontinuedSourceConfig\(\)/);

  // Os dados já sincronizados continuam no estado e no backup.
  const imported = C.createEmptyState();
  const maracaju = C.mergeMaracajuBackupPayload(imported, JSON.stringify({
    comprasRegistros: [
      { id: 'nfe_m1', marketName: 'Atacadão', date: '2026-12-12', total: '264,33', paymentMethod: 'va', items: [] }
    ]
  }));
  assert.equal(maracaju.ok, true);
  const faturas = F.mergeFaturasBackupPayload(maracaju.state, JSON.stringify({
    extraItems: [{ desc: 'Farmácia Extra', val: 89.9, de: 2, ate: 2 }],
    purchHist: [{ name: 'Geladeira', cashPrice: 3000, instTot: 3200, maxN: 10, bestN: 10, date: '2026-10-01' }]
  }));
  assert.equal(faturas.ok, true);
  const preserved = C.validateBackupPayload(JSON.stringify(faturas.state));
  assert.equal(preserved.ok, true);
  assert.equal(preserved.state.purchases.length, 1);
  assert.equal(preserved.state.purchases[0].total, 264.33);
  assert.equal(preserved.state.faturas.extraItems.length, 1);
  assert.equal(preserved.state.faturas.purchHist.length, 1);
});

test('Contas e lançamentos: contagem de dias úteis (4º dia útil), receitas e antecipação de sábado/domingo para sexta', () => {
  const vm = require('node:vm');
  const root = path.resolve(__dirname, '..');
  const gas = fs.readFileSync(path.join(root, 'apps_script.gs'), 'utf8');

  // 4º dia útil bancário nacional:
  // Dez/2026: 01(ter), 02(qua), 03(qui), 04(sex) -> 2026-12-04
  assert.equal(C.getNthBusinessDayOfMonth(2026, 11, 4).dateISO, '2026-12-04');
  // Jan/2027: 01/01 feriado, 02 sáb, 03 dom, 04(1º), 05(2º), 06(3º), 07(4º) -> 2027-01-07
  assert.equal(C.getNthBusinessDayOfMonth(2027, 0, 4).dateISO, '2027-01-07');
  // Fev/2027: 01(1º), 02(2º), 03(3º), 04(4º) -> 2027-02-04
  assert.equal(C.getNthBusinessDayOfMonth(2027, 1, 4).dateISO, '2027-02-04');

  // Antecipação de data fixa em fim de semana para sexta-feira anterior:
  // 14/02/2027 é domingo -> antecipa para sexta 12/02/2027
  const sunCase = C.resolveFixedDateAnticipateWeekend(2027, 1, 14);
  assert.equal(sunCase.dateISO, '2027-02-12');
  assert.equal(sunCase.anticipatedFromWeekend, true);
  assert.equal(sunCase.originalDay, 14);
  // 13/02/2027 é sábado -> antecipa para sexta 12/02/2027
  const satCase = C.resolveFixedDateAnticipateWeekend(2027, 1, 13);
  assert.equal(satCase.dateISO, '2027-02-12');
  assert.equal(satCase.anticipatedFromWeekend, true);
  // 01/05/2027 é sábado -> antecipa para sexta 30/04/2027 (mês anterior!)
  const crossMonth = C.resolveFixedDateAnticipateWeekend(2027, 4, 1);
  assert.equal(crossMonth.dateISO, '2027-04-30');
  assert.equal(crossMonth.anticipatedFromWeekend, true);
  // 14/01/2027 é quinta -> permanece 14/01/2027
  const weekdayCase = C.resolveFixedDateAnticipateWeekend(2027, 0, 14);
  assert.equal(weekdayCase.dateISO, '2027-01-14');
  assert.equal(weekdayCase.anticipatedFromWeekend, false);

  // Conta Salário (receita no 4º dia útil) + conta dia 14 (domingo em Fev/2027 -> sexta 12/02)
  const state = C.createEmptyState();
  state.bills = [
    { id: 'b_sal', type: 'income', name: 'Salário', amountCents: 600000, dueRule: 'business_day', dueDay: 4, category: 'salario', owner: 'matheus', recurring: true, active: true },
    { id: 'b_dom', type: 'expense', name: 'Condomínio', amountCents: 80000, dueRule: 'fixed', dueDay: 14, category: 'casa', owner: 'casal', recurring: true, active: true },
    { id: 'b_maio1', type: 'expense', name: 'Seguro', amountCents: 30000, dueRule: 'fixed', dueDay: 1, category: 'casa', owner: 'casal', startMonth: '2027-05', recurring: true, active: true }
  ];

  const janBills = C.getMonthBillsStatus(state, 2027, 0, 'todos', new Date(2027, 0, 1));
  const salJan = janBills.find((b) => b.id === 'b_sal');
  assert.equal(salJan.dueDateISO, '2027-01-07');
  assert.equal(salJan.type, 'income');
  assert.equal(salJan.statusLabel, 'A receber');

  const fevBills = C.getMonthBillsStatus(state, 2027, 1, 'todos', new Date(2027, 1, 1));
  assert.equal(fevBills.find((b) => b.id === 'b_sal').dueDateISO, '2027-02-04');
  assert.equal(fevBills.find((b) => b.id === 'b_dom').dueDateISO, '2027-02-12');
  assert.equal(fevBills.find((b) => b.id === 'b_dom').anticipatedFromWeekend, true);

  // Receita (Salário) NÃO entra em aPagarCents nem nos alertas de vencimento de contas a pagar
  const summaryFev = C.calcMonthSummary(state, 2027, 1, 'todos', new Date(2027, 1, 1));
  assert.equal(summaryFev.aPagarCents, 80000);

  // Alerta 1 dia antes de 12/02/2027 (quinta 11/02/2027) detecta Condomínio antecipado e ignora Salário
  const alertsFev = C.getUpcomingBillAlerts(state, 'todos', new Date(2027, 1, 11));
  assert.deepEqual(alertsFev.tomorrow.map((b) => b.id), ['b_dom']);
  assert.equal(alertsFev.all.some((b) => b.id === 'b_sal'), false);

  // Alerta 1 dia antes de 30/04/2027 (quinta 29/04/2027) detecta Seguro de 01/05 antecipado para 30/04
  const alertsAbr = C.getUpcomingBillAlerts(state, 'todos', new Date(2027, 3, 29));
  assert.equal(alertsAbr.tomorrow.some((b) => b.id === 'b_maio1' && b.dueDateISO === '2027-04-30'), true);

  // Backup preserva type, dueRule e dueDay
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.bills[0].type, 'income');
  assert.equal(reloaded.state.bills[0].dueRule, 'business_day');
  assert.equal(reloaded.state.bills[0].dueDay, 4);

  // Valida também resolveBillDueISO_ no apps_script.gs
  const ctx = { Logger: { log: () => {} } };
  vm.runInNewContext(gas, ctx);
  assert.equal(ctx.resolveBillDueISO_({ dueRule: 'business_day', dueDay: 4 }, 2027, 0), '2027-01-07');
  assert.equal(ctx.resolveBillDueISO_({ dueRule: 'fixed', dueDay: 14 }, 2027, 1), '2027-02-12');
  assert.equal(ctx.resolveBillDueISO_({ dueRule: 'fixed', dueDay: 1 }, 2027, 4), '2027-04-30');
});

test('Metas e Investimentos: filtros por instituição/banco, titular (Casal/Matheus/Scarlet), tipo, meta e busca', () => {
  const investments = [
    { id: 'i1', name: 'Tesouro Renda+ 2055', type: 'tesouro', institution: 'XP', investedCents: 168672, amountCents: 168672, targetCents: 150000000, owner: 'matheus' },
    { id: 'i2', name: 'Caixinha Reserva', type: 'cdb', institution: 'Nubank', investedCents: 50000, amountCents: 52000, targetCents: 300000, owner: 'casal' },
    { id: 'i3', name: 'Tesouro Selic', type: 'tesouro', institution: 'xp', investedCents: 30000, amountCents: 31000, targetCents: 0, owner: 'scarlet' },
    { id: 'i4', name: 'CDB Liquidez Diária', type: 'cdb', institution: 'Inter', investedCents: 7000, amountCents: 7000, targetCents: 0, owner: 'scarlet' }
  ];

  // Instituições únicas deduplicadas (XP e xp viram uma só com count 2)
  const insts = C.getInvestmentInstitutions(investments);
  assert.equal(insts.length, 3);
  assert.equal(insts.find((x) => x.key === 'xp').count, 2);

  // Filtro por instituição/banco (XP)
  assert.deepEqual(C.filterInvestments(investments, { institution: 'xp' }).map((i) => i.id), ['i1', 'i3']);
  // Filtro por titular (Scarlet)
  assert.deepEqual(C.filterInvestments(investments, { owner: 'scarlet' }).map((i) => i.id), ['i3', 'i4']);
  // Filtro combinado: Scarlet + XP
  assert.deepEqual(C.filterInvestments(investments, { owner: 'scarlet', institution: 'xp' }).map((i) => i.id), ['i3']);
  // Filtro por tipo (CDB) + Casal
  assert.deepEqual(C.filterInvestments(investments, { type: 'cdb', owner: 'casal' }).map((i) => i.id), ['i2']);
  // Filtro por meta específica (com / sem meta)
  assert.deepEqual(C.filterInvestments(investments, { metaMode: 'with_target' }).map((i) => i.id), ['i1', 'i2']);
  assert.deepEqual(C.filterInvestments(investments, { metaMode: 'without_target' }).map((i) => i.id), ['i3', 'i4']);
  // Busca por texto (nome, banco ou tipo)
  assert.deepEqual(C.filterInvestments(investments, { search: 'nubank' }).map((i) => i.id), ['i2']);
  assert.deepEqual(C.filterInvestments(investments, { search: 'renda' }).map((i) => i.id), ['i1']);

  // Filtros de Metas (titular, situação e busca)
  const goals = [
    { id: 'g1', name: 'Viagem Europa', targetCents: 1000000, initialCents: 200000, targetDate: '2027-12-01', owner: 'casal', history: [] },
    { id: 'g2', name: 'Notebook Novo', targetCents: 500000, initialCents: 500000, targetDate: '2027-06-01', owner: 'matheus', history: [] },
    { id: 'g3', name: 'Consultório', targetCents: 800000, initialCents: 100000, targetDate: '2027-10-01', owner: 'scarlet', history: [] }
  ];
  assert.deepEqual(C.filterGoals(goals, { owner: 'scarlet' }).map((g) => g.id), ['g3']);
  assert.deepEqual(C.filterGoals(goals, { status: 'done' }).map((g) => g.id), ['g2']);
  assert.deepEqual(C.filterGoals(goals, { status: 'active', owner: 'casal' }).map((g) => g.id), ['g1']);
  assert.deepEqual(C.filterGoals(goals, { search: 'consul' }).map((g) => g.id), ['g3']);
});

test('Gráficos de Investimentos, Metas e Evolução Patrimonial: distribuição, histórico e backup', () => {
  const state = C.createEmptyState();
  state.investments = [
    {
      id: 'inv_xp',
      name: 'Tesouro Renda+ 2055',
      type: 'tesouro',
      institution: 'XP',
      investedCents: 150000,
      amountCents: 170000,
      targetCents: 500000,
      owner: 'matheus',
      createdAt: new Date(2026, 9, 10).getTime(),
      history: [
        { date: '2026-10-10', investedCents: 100000, amountCents: 100000 },
        { date: '2026-11-10', investedCents: 120000, amountCents: 130000 },
        { date: '2026-12-10', investedCents: 150000, amountCents: 170000 }
      ]
    },
    {
      id: 'inv_inter',
      name: 'CDB Liquidez',
      type: 'cdb',
      institution: 'Inter',
      investedCents: 50000,
      amountCents: 55000,
      targetCents: 0,
      owner: 'scarlet',
      createdAt: new Date(2026, 10, 5).getTime()
    }
  ];
  state.goals = [
    {
      id: 'g_res',
      name: 'Reserva',
      targetCents: 200000,
      initialCents: 20000,
      targetDate: '2027-12-31',
      owner: 'casal',
      createdAt: new Date(2026, 9, 1).getTime(),
      history: [
        { id: 'h1', type: 'deposit', amountCents: 30000, date: '2026-11-15' },
        { id: 'h2', type: 'deposit', amountCents: 50000, date: '2026-12-20' }
      ]
    }
  ];

  // Distribuição de investimentos soma 100% e ordena pelo maior valor
  const dist = C.calcInvestmentDistribution(state.investments);
  assert.equal(dist.totalCurrentCents, 225000);
  assert.equal(dist.byInstitution[0].label, 'XP');
  assert.equal(dist.byType[0].id, 'tesouro');
  assert.equal(dist.byOwner.length, 2);

  // Visão consolidada de metas
  const ov = C.calcGoalsOverview(state.goals, new Date(2026, 11, 30));
  assert.equal(ov.totalSavedCents, 100000);
  assert.equal(ov.totalTargetCents, 200000);
  assert.equal(ov.overallPct, 50);

  // Evolução patrimonial combina investimentos + metas mês a mês
  const evo = C.calcPatrimonyEvolution(state.investments, state.goals, new Date(2026, 11, 30));
  const outM = evo.months.find((m) => m.monthKey === '2026-10');
  const novM = evo.months.find((m) => m.monthKey === '2026-11');
  const dezM = evo.months.find((m) => m.monthKey === '2026-12');
  assert.equal(outM.investCents, 100000);
  assert.equal(outM.goalsCents, 20000);
  assert.equal(outM.totalCents, 120000);
  assert.equal(novM.investCents, 185000); // 130k XP + 55k Inter
  assert.equal(novM.goalsCents, 50000);   // 20k inicial + 30k aporte
  assert.equal(dezM.investCents, 225000); // 170k XP + 55k Inter
  assert.equal(dezM.goalsCents, 100000);  // 50k + 50k aporte
  assert.equal(dezM.totalCents, 325000);
  assert.equal(evo.currentTotalCents, 325000);

  // Backup preserva history dos investimentos
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.investments[0].history.length, 3);
  assert.equal(reloaded.state.investments[0].history[2].amountCents, 170000);
});

test('Tela Início: exibe VA, VR, Fatura atual e Ganhos da Scarlet dentro do resumo do topo', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const shellStart = html.indexOf('id="summaryShell"');
  const consolidadoStart = html.indexOf('id="consolidadoCard"');
  assert.ok(shellStart > 0 && consolidadoStart > shellStart);
  const shellHtml = html.slice(shellStart, consolidadoStart);
  assert.match(shellHtml, /id="kpiHomeVA"/);
  assert.match(shellHtml, /id="kpiHomeVR"/);
  assert.match(shellHtml, /id="kpiHomeFatura"/);
  assert.match(shellHtml, /id="kpiHomeScarlet"/);
  assert.match(shellHtml, /id="kpiEntrouCard"[^>]*data-home-kpi-detail="income"/);
  assert.match(shellHtml, /id="kpiSaiuCard"[^>]*data-home-kpi-detail="expense"/);
});

test('Performance: SW stale-while-revalidate, jsQR lazy-load, render sob demanda por aba e cache de feriados', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

  // jsQR não bloqueia mais o carregamento inicial da página
  assert.doesNotMatch(html, /<script\s+src="\.\/vendor\/jsqr\.min\.js"/i);
  assert.match(app, /function ensureJsQrLoaded\(/);

  // Google Fonts não bloqueia o primeiro paint
  assert.match(html, /id="googleFontsLink"[^>]*media="print"/);

  // SW usa cache instantâneo com atualização em segundo plano (Stale-While-Revalidate)
  assert.match(sw, /caches\.match\(req\)\.then\(\(cached\)/);

  // render() calcula somente a aba ativa e autoSyncOnOpen roda em paralelo
  assert.match(app, /if \(activeTab === 'inicio'\)/);
  assert.match(app, /Promise\.allSettled\(jobs\)/);

  // Memoização de feriados devolve a mesma referência em chamadas repetidas
  const h1 = C.getNationalBankingHolidays(2027);
  const h2 = C.getNationalBankingHolidays(2027);
  assert.equal(h1, h2);
  const b1 = B.getHolidaysByDate(2027);
  const b2 = B.getHolidaysByDate(2027);
  assert.equal(b1, b2);
});

test('Investido no mês e A pagar detalhado: soma aportes em ativos, categoria investimentos (sem duplicar no livre) e metas', () => {
  const state = C.createEmptyState();
  state.transactions = [
    { id: 't_sal', type: 'income', amountCents: 600000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2027-01-07' },
    { id: 't_inv', type: 'expense', amountCents: 50000, category: 'investimentos', owner: 'matheus', description: 'Aporte CDB Santander', date: '2027-01-08' }
  ];
  state.investments = [
    {
      id: 'inv_r',
      name: 'Tesouro Renda+ 2055',
      type: 'tesouro',
      institution: 'XP',
      investedCents: 200000,
      amountCents: 210000,
      targetCents: 150000000,
      owner: 'matheus',
      contributions: [
        { id: 'c1', type: 'deposit', amountCents: 30000, date: '2027-01-10', note: 'Aporte mensal' }
      ]
    }
  ];
  state.bills = [
    { id: 'b1', type: 'expense', name: 'Aluguel', amountCents: 200000, dueDay: 10, category: 'casa', owner: 'casal', recurring: true, active: true },
    { id: 'b2', type: 'income', name: 'Salário Fixo', amountCents: 600000, dueRule: 'business_day', dueDay: 4, category: 'salario_matheus', owner: 'matheus', recurring: true, active: true }
  ];

  const sum = C.calcMonthSummary(state, 2027, 0, 'todos', new Date(2027, 0, 5));
  // Investido no mês = R$ 500 (Extrato categoria investimentos) + R$ 300 (aporte direto no Renda+) = R$ 800
  assert.equal(sum.guardadoCents, 80000);
  assert.equal(sum.investedDetails.items.length, 2);
  // A pagar = apenas Aluguel (R$ 2.000), ignorando receita Salário Fixo
  assert.equal(sum.aPagarCents, 200000);
  assert.equal(sum.pendingBillsCount, 1);
  assert.equal(sum.pendingBills[0].name, 'Aluguel');
  // Livre para gastar = 6.000 - 500 (saiu, já inclui t_inv!) - 300 (aporte direto fora do extrato) - 2.000 (a pagar) = 3.200 (SEM desconto duplo dos 500!)
  assert.equal(sum.livreCents, 320000);

  // Backup preserva contributions do investimento
  const reloaded = C.validateBackupPayload(JSON.stringify(state));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.investments[0].contributions.length, 1);
  assert.equal(reloaded.state.investments[0].contributions[0].amountCents, 30000);
});

test('Renda variável: cotações Google Finance / GitHub Actions, ganho/perda % e sanitização', () => {
  const vm = require('node:vm');
  assert.equal(C.isVariableIncomeType('acoes'), true);
  assert.equal(C.isVariableIncomeType('fii'), true);
  assert.equal(C.isVariableIncomeType('cripto'), true);
  assert.equal(C.isVariableIncomeType('cdb'), false);

  assert.equal(C.normalizeTicker(' bvmf:petr4 '), 'PETR4');
  assert.equal(C.normalizeTicker('mxrf11.sa'), 'MXRF11');
  assert.equal(C.inferTickerFromInvestment({ name: 'Petrobras PETR4', type: 'acoes' }), 'PETR4');
  assert.equal(C.inferTickerFromInvestment({ name: 'Maxi Renda MXRF11', type: 'fii' }), 'MXRF11');
  assert.equal(C.inferTickerFromInvestment({ name: 'Bitcoin', type: 'cripto' }), 'BTC');

  assert.equal(Math.round(C.calcReturnPct(100000, 125000) * 10) / 10, 25);
  assert.equal(Math.round(C.calcReturnPct(100000, 90000) * 10) / 10, -10);
  assert.equal(C.calcReturnPct(0, 10000), null);

  const inv = {
    id: 'inv_petr',
    name: 'Petrobras',
    type: 'acoes',
    institution: 'XP',
    ticker: 'PETR4',
    quantity: 100,
    investedCents: 350000,
    amountCents: 350000,
    targetCents: 0,
    owner: 'matheus',
    createdAt: Date.now()
  };
  const applied = C.applyQuoteToInvestment(inv, {
    price: 41.7,
    changePct: 1.25,
    updatedAt: '2026-12-30T18:00:00.000Z',
    source: 'Google Finance'
  }, '2026-12-30');
  assert.equal(applied.updated, true);
  assert.equal(applied.recalculatedValue, true);
  assert.equal(applied.investment.amountCents, 417000);
  assert.equal(applied.investment.quotePriceCents, 4170);
  assert.equal(applied.investment.quoteChangePct, 1.25);
  assert.equal(applied.investment.quoteSource, 'Google Finance');
  assert.equal(applied.investment.history.at(-1).amountCents, 417000);

  // calcInvestmentDistribution calcula returnPct por banco, tipo e titular
  const dist = C.calcInvestmentDistribution([applied.investment]);
  assert.ok(Math.abs(dist.byInstitution[0].returnPct - 19.142857) < 0.01);
  assert.ok(Math.abs(dist.byType[0].returnPct - 19.142857) < 0.01);
  assert.ok(Math.abs(dist.byOwner[0].returnPct - 19.142857) < 0.01);

  // Backup preserva ticker, quantity e metadados de cotação
  const st = C.createEmptyState();
  st.investments = [applied.investment];
  const reloaded = C.validateBackupPayload(JSON.stringify(st));
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.state.investments[0].ticker, 'PETR4');
  assert.equal(reloaded.state.investments[0].quantity, 100);
  assert.equal(reloaded.state.investments[0].quotePriceCents, 4170);
  assert.equal(reloaded.state.investments[0].quoteChangePct, 1.25);

  // apps_script.gs converte corretamente B3 e cripto para símbolos do Google Finance
  const root = path.resolve(__dirname, '..');
  const gsSrc = fs.readFileSync(path.join(root, 'apps_script.gs'), 'utf8');
  const gsCtx = vm.createContext({});
  vm.runInContext(gsSrc, gsCtx);
  assert.equal(gsCtx.toGoogleFinanceSymbol_('PETR4'), 'BVMF:PETR4');
  assert.equal(gsCtx.toGoogleFinanceSymbol_('MXRF11'), 'BVMF:MXRF11');
  assert.equal(gsCtx.toGoogleFinanceSymbol_('BTC'), 'CURRENCY:BTCBRL');
  assert.equal(gsCtx.toGoogleFinanceSymbol_('NASDAQ:AAPL'), 'NASDAQ:AAPL');

  // Workflow GitHub Actions e script de cotações existem e têm workflow_dispatch
  const wf = fs.readFileSync(path.join(root, '.github', 'workflows', 'quotes.yml'), 'utf8');
  assert.match(wf, /workflow_dispatch:/);
  assert.match(wf, /scripts\/fetch-quotes\.mjs/);
  assert.equal(fs.existsSync(path.join(root, 'scripts', 'fetch-quotes.mjs')), true);
});

test('SEFAZ & QR Code: redirects relativos com cookies, multi-conta Apps Script, fallback texto/Jina, CAPTCHA e SAT CF-e SP', async () => {
  const vm = require('node:vm');
  const root = path.resolve(__dirname, '..');
  const gsSrc = fs.readFileSync(path.join(root, 'apps_script.gs'), 'utf8');
  const gsCtx = vm.createContext({});
  vm.runInContext(gsSrc, gsCtx);

  // 1) resolveRelativeUrl_ preserva o diretório /NFCeConsultaPublica/Paginas/ em redirects relativos da SEFAZ-SP
  assert.equal(
    gsCtx.resolveRelativeUrl_(
      'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx?p=3526',
      'ConsultaPublica.aspx?id=1'
    ),
    'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx?id=1'
  );
  assert.equal(
    gsCtx.resolveRelativeUrl_(
      'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx',
      '../Danfe/Exibir.aspx'
    ),
    'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Danfe/Exibir.aspx'
  );
  assert.equal(
    gsCtx.resolveRelativeUrl_(
      'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx',
      '/NFCeConsultaPublica/Paginas/ConsultaDanfeNFCe.aspx'
    ),
    'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaDanfeNFCe.aspx'
  );

  // 2) extractSetCookies_ + buildCookieHeader_ preservam ASP.NET_SessionId e cookies de balanceador
  const jar = {};
  gsCtx.extractSetCookies_({
    'Set-Cookie': [
      'ASP.NET_SessionId=abc123; path=/; HttpOnly; Secure',
      'BIGipServerSEFAZ=999888; path=/'
    ]
  }, jar);
  const cookieHeader = gsCtx.buildCookieHeader_(jar);
  assert.match(cookieHeader, /ASP\.NET_SessionId=abc123/);
  assert.match(cookieHeader, /BIGipServerSEFAZ=999888/);

  // 3) Detecção de CAPTCHA no Apps Script e no benefits.js
  assert.equal(gsCtx.isCaptchaHtml_('<div class="g-recaptcha" data-sitekey="x">Não sou um robô</div>'), true);
  assert.equal(gsCtx.isCaptchaHtml_('<table id="tabResult"><tr id="Item + 1"><span class="txtTit">ARROZ</span></tr></table>'), false);
  assert.equal(B.looksLikeCaptchaPage('<div class="g-recaptcha"></div>'), true);

  // 4) isValidAppsScriptBridgeUrl aceita URLs multi-conta (/macros/u/0/s/...) e Workspace
  assert.equal(B.isValidAppsScriptBridgeUrl('https://script.google.com/macros/s/AKfycb12345/exec'), true);
  assert.equal(B.isValidAppsScriptBridgeUrl('https://script.google.com/macros/u/1/s/AKfycb12345/exec'), true);
  assert.equal(B.isValidAppsScriptBridgeUrl('https://script.google.com/a/macros/usp.br/s/AKfycb12345/exec'), true);
  assert.equal(B.isValidAppsScriptBridgeUrl('https://script.google.com/macros/s/AKfycb12345/dev'), false);

  // 5) SAT CF-e SP (modelo 59) sem URL é reconhecido com data, mercado e total prontos
  const satQr = '35261245543915028000590001234560012341234567|20261230151022|145.50||ASSINATURA123';
  const satParsed = B.parseNfceQrCodeText(satQr);
  assert.equal(satParsed.isSatCfe, true);
  assert.equal(satParsed.docModel, '59');
  assert.equal(satParsed.date, '2026-12-30');
  assert.equal(satParsed.total, 145.5);
  assert.equal(satParsed.marketName, 'Carrefour');
  assert.match(satParsed.portalUrl, /satsp\.fazenda\.sp\.gov\.br/);

  // 6) fetchNfceDetailsOnline aceita URL multi-conta, faz fallback de texto no r.jina.ai e NÃO chama allorigins.win
  const origFetch = global.fetch;
  const calledUrls = [];
  global.fetch = async (target) => {
    const u = String(target);
    calledUrls.push(u);
    if (u.includes('script.google.com')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: false, code: 'SEFAZ_HTTP_503', error: 'SEFAZ indisponível' })
      };
    }
    if (u.startsWith('https://r.jina.ai/')) {
      return {
        ok: true,
        status: 200,
        text: async () => [
          'CARREFOUR COMERCIO E INDUSTRIA LTDA',
          'CNPJ: 45.543.915/0280-00',
          'LEITE INTEGRAL (Código: 123)',
          'Qtde.: 2 UN: UN Vl. Unit.: 5,49 Vl. Total 10,98',
          'Valor a pagar R$: 10,98',
          'Forma de pagamento: Vale Alimentação'
        ].join('\n')
      };
    }
    throw new Error('URL inesperada: ' + u);
  };
  try {
    const res = await B.fetchNfceDetailsOnline(
      'https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx?p=35261245543915028000650010000123451000123456|2|1|1|ABC',
      { sheetsUrl: 'https://script.google.com/macros/u/1/s/AKfycb12345/exec', sheetsToken: 'tok_1234567890123456' }
    );
    assert.equal(res.fetchedAutomatically, true);
    assert.equal(res.items.length, 1);
    assert.equal(res.items[0].name, 'LEITE INTEGRAL');
    assert.equal(res.total, 10.98);
    assert.ok(calledUrls.some((u) => u.includes('/macros/u/1/s/')));
    assert.equal(calledUrls.some((u) => u.includes('allorigins.win')), false);
  } finally {
    global.fetch = origFetch;
  }
});

test('Encerramento do mês por usuário: 4º dia útil (07/01/2027), dia fixo seguinte, mesmo mês, resolução por titular e backup', () => {
  // 1) Regra do Matheus: 4º dia útil do mês seguinte
  const matheusRule = { mode: 'next_business_day', day: 4 };

  // Em 01/01/2027, 4º dia útil de Jan/2027 é 07/01/2027 -> ainda exibe Dezembro/2026 com 6 dias restantes (01..06)
  const activeJan1 = C.getActivePeriodForDate(new Date(2027, 0, 1), matheusRule);
  assert.equal(activeJan1.year, 2026);
  assert.equal(activeJan1.month, 11);
  assert.equal(activeJan1.startISO, '2026-12-04');
  assert.equal(activeJan1.closeDateISO, '2027-01-07');
  assert.equal(activeJan1.lastActiveISO, '2027-01-06');
  assert.equal(C.calcRemainingDays(2026, 11, new Date(2027, 0, 1), matheusRule), 6);

  // Em 06/01/2027 (véspera do 4º dia útil): ainda Dezembro/2026, 1 dia restante
  const activeJan6 = C.getActivePeriodForDate(new Date(2027, 0, 6), matheusRule);
  assert.equal(activeJan6.monthKey, '2026-12');
  assert.equal(C.calcRemainingDays(2026, 11, new Date(2027, 0, 6), matheusRule), 1);

  // Em 07/01/2027 (4º dia útil): Dezembro/2026 encerra e vira para Janeiro/2027 (que encerra em 04/02/2027 -> 28 dias)
  const activeJan7 = C.getActivePeriodForDate(new Date(2027, 0, 7), matheusRule);
  assert.equal(activeJan7.monthKey, '2027-01');
  assert.equal(activeJan7.closeDateISO, '2027-02-04');
  assert.equal(C.calcRemainingDays(2026, 11, new Date(2027, 0, 7), matheusRule), 0);
  assert.equal(C.calcRemainingDays(2027, 0, new Date(2027, 0, 7), matheusRule), 28);

  // 2) Regra da Scarlet: dia fixo do mês seguinte (ex.: dia 5) vs fim do mês civil
  const scarletFixed5 = { mode: 'next_fixed_day', day: 5 };
  assert.equal(C.getActivePeriodForDate(new Date(2027, 0, 1), scarletFixed5).monthKey, '2026-12');
  assert.equal(C.calcRemainingDays(2026, 11, new Date(2027, 0, 1), scarletFixed5), 4);
  assert.equal(C.getActivePeriodForDate(new Date(2027, 0, 5), scarletFixed5).monthKey, '2027-01');

  // 3) Dia fixo no próprio mês (ex.: encerra dia 25 -> dia 26 já é mês seguinte)
  const sameDay25 = { mode: 'same_fixed_day', day: 25 };
  assert.equal(C.getActivePeriodForDate(new Date(2026, 11, 25), sameDay25).monthKey, '2026-12');
  assert.equal(C.calcRemainingDays(2026, 11, new Date(2026, 11, 25), sameDay25), 1);
  assert.equal(C.getActivePeriodForDate(new Date(2026, 11, 26), sameDay25).monthKey, '2027-01');

  // 4) Resolução por usuário + preferência local do aparelho na visão Todos
  const st = C.createEmptyState();
  st.monthClosing = {
    matheus: { mode: 'next_business_day', day: 4 },
    scarlet: { mode: 'next_fixed_day', day: 10 }
  };
  assert.equal(C.resolveClosingRule(st, 'matheus', 'scarlet').mode, 'next_business_day');
  assert.equal(C.resolveClosingRule(st, 'matheus', 'scarlet').day, 4);
  assert.equal(C.resolveClosingRule(st, 'scarlet', 'matheus').mode, 'next_fixed_day');
  assert.equal(C.resolveClosingRule(st, 'scarlet', 'matheus').day, 10);
  assert.equal(C.resolveClosingRule(st, 'todos', 'scarlet').mode, 'next_fixed_day');
  assert.equal(C.resolveClosingRule(st, 'todos', 'matheus').mode, 'next_business_day');
  assert.equal(C.resolveClosingRule(st, 'todos', 'calendar').mode, 'calendar_end');

  // 5) calcMonthSummary usa a regra de encerramento para calcular remainingDays e perDayCents
  st.transactions = [
    { id: 'tx_sal', type: 'income', amountCents: 60000, category: 'salario_matheus', owner: 'matheus', description: 'Salário', date: '2026-12-04', createdAt: 1 }
  ];
  const summaryDecOnJan1 = C.calcMonthSummary(st, 2026, 11, 'matheus', new Date(2027, 0, 1), st.monthClosing.matheus);
  assert.equal(summaryDecOnJan1.remainingDays, 6);
  assert.equal(summaryDecOnJan1.perDayCents, 10000);
  assert.equal(summaryDecOnJan1.periodBounds.closeDateISO, '2027-01-07');

  // 6) validateBackupPayload preserva e sanitiza monthClosing (clamp de dia e modo inválido)
  const backup = C.validateBackupPayload(JSON.stringify({
    ...st,
    monthClosing: {
      matheus: { mode: 'next_business_day', day: 99 },
      scarlet: { mode: 'invalido', day: -5 }
    }
  }));
  assert.equal(backup.ok, true);
  assert.deepEqual(backup.state.monthClosing.matheus, { mode: 'next_business_day', day: 23 });
  assert.deepEqual(backup.state.monthClosing.scarlet, { mode: 'calendar_end', day: 1 });
});

test('Simulador de investimentos: catálogo de produtos e taxas mensais equivalentes', () => {
  assert.equal(Sim.PRODUCTS.length, 15);
  assert.equal(Sim.getProduct('tesouro-selic').label, 'Tesouro Selic');
  assert.equal(Sim.getProduct('tesouro-renda').incomeMonths, 240);
  assert.equal(Sim.getProduct('tesouro-educa').incomeMonths, 60);
  assert.equal(Sim.getProduct('lci').taxKind, 'exempt');
  assert.equal(Sim.defaultParams('cdb').cdiPercent, 120);
  assert.equal(Sim.getTaxKind('profit20').label, '20% sobre o lucro');
  assert.ok(Math.abs(Sim.monthlyRateFromAnnual(12) - (Math.pow(1.12, 1 / 12) - 1)) < 1e-12);
  assert.equal(Sim.taxRateRegressive(180), 0.225);
  assert.equal(Sim.taxRateRegressive(181), 0.20);
  assert.equal(Sim.taxRateRegressive(360), 0.20);
  assert.equal(Sim.taxRateRegressive(361), 0.175);
  assert.equal(Sim.taxRateRegressive(721), 0.15);
});

test('Simulador de investimentos: projeção, CDI, IPCA, isenção, taxa e aportes', () => {
  const cdbExempt = Sim.simulate({
    productId: 'cdb',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    cdiAnnual: 10,
    cdiPercent: 100,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.equal(cdbExempt.netFinalCents, 110000);
  assert.equal(cdbExempt.taxCents, 0);

  const lci = Sim.simulate({
    productId: 'lci',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    cdiAnnual: 10,
    cdiPercent: 90,
    feeAnnual: 0
  });
  assert.equal(lci.netFinalCents, 109000);
  assert.equal(lci.taxCents, 0);

  const ipca = Sim.simulate({
    productId: 'tesouro-ipca',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    realAnnual: 7,
    inflationAnnual: 4,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.equal(ipca.netFinalCents, 111280);
  assert.ok(Math.abs(ipca.grossAnnualPct - 11.28) < 1e-9);

  const aportes = Sim.simulate({
    productId: 'outro',
    initialCents: 0,
    monthlyCents: 10000,
    months: 12,
    fixedAnnual: 0,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.equal(aportes.totalInvestedCents, 120000);
  assert.equal(aportes.netFinalCents, 120000);

  const comTaxa = Sim.simulate({
    productId: 'cdb',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    cdiAnnual: 10,
    cdiPercent: 100,
    feeAnnual: 1,
    taxKind: 'exempt'
  });
  assert.equal(comTaxa.netFinalCents, 109000);
  assert.equal(comTaxa.feeCostCents, 1000);

  const regressivo = Sim.simulate({
    productId: 'cdb',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    cdiAnnual: 10,
    cdiPercent: 100,
    feeAnnual: 0,
    taxKind: 'regressive'
  });
  assert.equal(regressivo.netFinalCents, 108250);
  assert.equal(regressivo.taxCents, 1750);
});

test('Simulador de investimentos: meta, aporte necessário, comparação e renda de aposentadoria', () => {
  const semAporte = Sim.requiredMonthlyCents({
    productId: 'outro',
    initialCents: 0,
    monthlyCents: 0,
    months: 12,
    fixedAnnual: 0,
    feeAnnual: 0,
    taxKind: 'exempt',
    targetCents: 120000
  });
  assert.equal(semAporte, 10000);

  const metaJaCoberta = Sim.requiredMonthlyCents({
    productId: 'outro',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    fixedAnnual: 0,
    feeAnnual: 0,
    taxKind: 'exempt',
    targetCents: 100000
  });
  assert.equal(metaJaCoberta, 0);

  const comparativo = Sim.compare({
    productId: 'cdb',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    cdiAnnual: 10,
    cdiPercent: 100,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.equal(comparativo.length, 15);
  assert.equal(comparativo.filter((row) => row.isSelected).length, 1);
  const rowCdb = comparativo.find((row) => row.product.id === 'cdb');
  assert.equal(rowCdb.result.netFinalCents, 110000);

  const comparativoComMeta = Sim.compare({
    productId: 'cdb',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    targetCents: 120000,
    cdiAnnual: 10,
    cdiPercent: 100,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.equal(comparativoComMeta.length, 15);
  assert.equal(comparativoComMeta.every((row) => typeof row.requiredMonthlyCents === 'number'), true);

  const renda = Sim.simulate({
    productId: 'tesouro-renda',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    realAnnual: 7,
    inflationAnnual: 4,
    feeAnnual: 0,
    taxKind: 'exempt'
  });
  assert.ok(renda.income);
  assert.equal(renda.income.months, 240);
  assert.ok(renda.income.firstCents > renda.income.realCents);
  const rendaAntecipada = Sim.simulate({
    productId: 'tesouro-renda',
    initialCents: 100000,
    monthlyCents: 0,
    months: 12,
    realAnnual: 7,
    inflationAnnual: 4,
    feeAnnual: 0,
    taxKind: 'exempt',
    earlyRedemption: true
  });
  assert.equal(rendaAntecipada.income, null);
  assert.equal(Sim.getProduct('tesouro-educa').incomeMonths, 60);
  assert.equal(Sim.monthsBetweenDates('2027-01-02', '2032-01-02'), 60);
  assert.equal(Sim.monthsBetweenDates('2032-01-02', '2027-01-02'), 0);
});

test('Simulador de investimentos substitui a sub-aba Metas e usa as cotações existentes', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

  assert.match(html, /id="goalsSub-simulador"/);
  assert.doesNotMatch(html, /id="goalsSub-metas"/);
  assert.match(html, /data-goals-subtab="simulador"/);
  assert.match(html, /Simulação de Investimentos/);
  assert.match(html, /<script src="\.\/invest-sim\.js"><\/script>/);
  assert.doesNotMatch(html, /id="btnOpenNewGoal"/);
  assert.match(app, /function renderSimulator\(/);
  assert.match(app, /function syncSimStateFromForm\(/);
  assert.match(app, /function fetchQuotesForTickers\(/);
  assert.doesNotMatch(app, /btnOpenNewGoal/);
  assert.match(app, /ui\.goalsSubTab = 'simulador'/);
  assert.match(sw, /financas-pwa-v60/);
  assert.match(sw, /\.\/invest-sim\.js/);
  const investmentsTabPos = html.indexOf('data-goals-subtab="investimentos"');
  const simulatorTabPos = html.indexOf('data-goals-subtab="simulador"');
  assert.ok(investmentsTabPos > 0 && simulatorTabPos > investmentsTabPos, 'Investimentos deve vir antes de Simulação de Investimentos');
  assert.doesNotMatch(html, /Como o cálculo é feito/);
  assert.doesNotMatch(html, /sim-method-card/);
  assert.match(html, /id="simEarlyRedemption"/);
  assert.match(html, /id="simRedemptionDate"/);
  assert.match(html, /id="simMonthsToMaturity"/);
  assert.match(html, /id="simSavedCard"/);
  assert.match(html, /id="simChartsCard"/);
  assert.match(html, /id="simSaveModal"/);
  assert.match(html, /id="btnSimExportJson"/);
  assert.match(html, /id="btnSimExportCsv"/);
  assert.match(html, /connect-src 'self' blob:/);
  assert.match(app, /function renderSimCharts/);
  assert.match(app, /function renderSimSaved/);
  assert.match(app, /function exportSimJson/);
  assert.match(app, /function exportSimCsv/);
});

test('Aba Backup renomeada para Configurações e página reorganizada em grupos', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

  assert.match(app, /backup: 'Configurações'/);
  assert.match(html, /<span>Configurações<\/span>/);
  assert.match(html, /<h1 class="page-title serif">Configurações<\/h1>/);
  assert.doesNotMatch(html, /Backup e conexões/);
  assert.match(html, /id="settingsHero"/);
  assert.match(html, /class="settings-shortcuts"/);
  assert.match(html, /data-settings-jump="settings-appearance"/);
  assert.match(html, /class="settings-group-heading"/);
  assert.match(html, /id="settings-appearance"/);
  assert.match(html, /id="monthClosingSettingsSection"/);
  assert.match(html, /id="settings-navigation"/);
  assert.match(html, /class="settings-data-grid"/);
  assert.match(html, /id="settings-copy"/);
  assert.match(html, /id="settings-cloud"/);
  assert.match(html, /id="fisioSyncConfigCard"/);
  assert.match(app, /data-settings-jump/);
  assert.match(app, /settingsHero/);
});

test('Simulações de investimentos salvas são preservadas e sanitizadas no backup', () => {
  const st = C.createEmptyState();
  st.investmentSimulations = [
    {
      id: 'sim_tesouro',
      name: 'Aposentadoria 2055',
      productId: 'tesouro-prefixado',
      initialCents: 100000,
      monthlyCents: 50000,
      targetCents: 1000000,
      endDate: '2032-01-02',
      earlyRedemption: true,
      redemptionDate: '2029-01-02',
      selicAnnual: 13.75,
      cdiAnnual: 13.75,
      cdiPercent: 120,
      fixedAnnual: 14.07,
      realAnnual: 7.15,
      inflationAnnual: 4,
      variableAnnual: 12,
      feeAnnual: 0.2,
      taxKind: 'regressive',
      ticker: 'PETR4',
      quantity: 100,
      createdAt: 1,
      updatedAt: 2
    },
    {
      id: 'sim_sem_resgate',
      name: 'Sem resgate',
      productId: 'cdb',
      initialCents: 0,
      monthlyCents: 0,
      targetCents: 0,
      endDate: '2030-01-02',
      earlyRedemption: true,
      redemptionDate: '',
      createdAt: 3,
      updatedAt: 4
    }
  ];
  const res = C.validateBackupPayload(JSON.stringify(st));
  assert.equal(res.ok, true);
  assert.equal(res.state.investmentSimulations.length, 2);
  assert.equal(res.state.investmentSimulations[0].name, 'Aposentadoria 2055');
  assert.equal(res.state.investmentSimulations[0].earlyRedemption, true);
  assert.equal(res.state.investmentSimulations[0].redemptionDate, '2029-01-02');
  assert.equal(res.state.investmentSimulations[0].endDate, '2032-01-02');
  assert.equal(res.state.investmentSimulations[1].earlyRedemption, false);
  assert.equal(res.state.investmentSimulations[1].redemptionDate, '');
  const noField = C.validateBackupPayload(JSON.stringify({ transactions: [] }));
  assert.equal(noField.ok, true);
  assert.deepEqual(noField.state.investmentSimulations, []);
});
