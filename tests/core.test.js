'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');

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

  // Em Fev/2027 (28 dias): ambas voltam automaticamente e dia 31 ajusta para 28
  const febBills = C.getMonthBillsStatus(state, 2027, 1, 'todos', ref);
  assert.equal(febBills.length, 2);
  assert.equal(febBills[1].effectiveDay, 28);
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
