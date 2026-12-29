'use strict';

(function () {
  const C = window.FinancasCore;
  const DATA_KEY = 'financas_ms_data_v1';
  const CLOUD_KEY = 'financas_ms_cloud_v1';

  const now = new Date();
  const ui = {
    tab: 'inicio',
    year: now.getFullYear(),
    month: now.getMonth(),
    ownerFilter: 'todos',
    typeFilter: 'all',
    modalType: 'expense',
    modalOwner: 'casal',
    goalOwner: 'casal',
    moveType: 'deposit',
    storageBlocked: false,
    pendingRestoreState: null,
    pendingCloudState: null,
    confirmDeleteGoalId: null,
    lastUndo: null,
    undoTimer: null,
    deferredInstallPrompt: null,
    waitingWorker: null
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (!raw) return C.createEmptyState();
      const res = C.validateBackupPayload(raw);
      return res.ok ? res.state : C.createEmptyState();
    } catch {
      ui.storageBlocked = true;
      return C.createEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
      ui.storageBlocked = false;
    } catch {
      ui.storageBlocked = true;
    }
    document.getElementById('storageAlert').classList.toggle('hidden', !ui.storageBlocked);
  }

  function loadCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_KEY);
      return raw ? C.stripProto(JSON.parse(raw)) : { url: '', token: '' };
    } catch {
      return { url: '', token: '' };
    }
  }

  function saveCloudConfig(url, token) {
    try {
      localStorage.setItem(CLOUD_KEY, JSON.stringify({ url, token }));
    } catch {
      // Silencioso; aviso principal já aparece no storageAlert
    }
  }

  function getYearOptions() {
    const years = new Set([now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1, ui.year]);
    for (const tx of state.transactions) {
      const y = Number(String(tx.date || '').slice(0, 4));
      if (y >= 2000 && y <= 2100) years.add(y);
    }
    return Array.from(years).sort((a, b) => a - b);
  }

  function renderPeriodBar() {
    const years = getYearOptions();
    const yearOpts = years
      .map((y) => `<option value="${y}"${y === ui.year ? ' selected' : ''}>${y}</option>`)
      .join('');

    const monthBtns = C.MONTHS.map((m) => {
      const isActive = m.idx === ui.month;
      const bg = isActive ? 'var(--bg)' : m.tint;
      return `<button type="button" class="month-chip${isActive ? ' active' : ''}" data-month="${m.idx}" style="background:${bg}">${m.short}</button>`;
    }).join('');

    document.getElementById('periodContainer').innerHTML = `
      <div class="planner-top-bar">
        <span class="planner-top-label">Meses · ${ui.year}</span>
        <select id="yearSelect" class="year-select" aria-label="Selecionar ano">${yearOpts}</select>
      </div>
      <div class="months-tabs-edge" role="group" aria-label="Meses do ano">${monthBtns}</div>
    `;

    document.getElementById('summaryShell').style.setProperty('--month-tint', C.MONTHS[ui.month].tint);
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
          <circle cx="78" cy="78" r="${r}" fill="none" stroke="#F1E6DE" stroke-width="22" />
          ${slices}
          <text x="78" y="74" text-anchor="middle" font-size="11" fill="#766257" font-family="Inter, sans-serif">Total</text>
          <text x="78" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#2D201A" font-family="Fraunces, serif">${C.escapeHtml(C.formatBRL(breakdown.totalCents))}</text>
        </svg>
        <div class="legend-list">${legend}</div>
      </div>
    `;
  }

  function renderTxRows(list, showActions) {
    if (!list.length) {
      return '<div class="empty-txt">Nenhum lançamento encontrado.</div>';
    }
    return '<div class="tx-list">' + list.map((tx) => {
      const cat = C.getCategoryInfo(tx.type, tx.category);
      const ownerLabel = (C.OWNERS.find((o) => o.id === (tx.owner || 'casal')) || C.OWNERS[0]).label;
      const dateBr = C.formatDateBR(tx.date);
      const sign = tx.type === 'income' ? '+' : '−';
      const title = tx.description ? C.escapeHtml(tx.description) : C.escapeHtml(cat.label);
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
    document.getElementById('budgetPeriodLabel').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    const items = C.calcBudgetStatusList(state, ui.year, ui.month, ui.ownerFilter);
    document.getElementById('budgetList').innerHTML = items.map((item) => {
      const barColor = item.status === 'over' ? '#A33333' : item.status === 'warn' ? '#C98A2B' : item.color;
      const barWidth = item.limitCents > 0 ? Math.min(100, item.pct).toFixed(1) : '0';
      const limitTxt = item.limitCents > 0 ? C.formatBRL(item.limitCents) : 'Sem limite';
      const pctTxt = item.limitCents > 0 ? `${item.pct.toFixed(0)}%` : '—';

      return `
        <div class="budget-item">
          <div class="budget-top">
            <span class="cat-tag"><span class="dot" style="background:${item.color}"></span>${C.escapeHtml(item.label)}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="status-badge ${item.status}">${C.escapeHtml(item.statusLabel)}</span>
              <button type="button" class="btn-sm" data-edit-budget="${C.escapeHtml(item.id)}">${item.limitCents > 0 ? 'Alterar' : 'Definir'}</button>
            </div>
          </div>
          <div class="budget-vals">
            <span>Gasto: <strong>${C.escapeHtml(C.formatBRL(item.spentCents))}</strong></span>
            <span>Limite: <strong>${C.escapeHtml(limitTxt)}</strong> (${pctTxt})</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${barWidth}%;background:${barColor}"></div>
          </div>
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
      planLine = `O prazo (${targetBr}) já chegou e ainda faltam ${C.formatBRL(m.remainingCents)}.`;
    } else {
      planLine = `Para chegar lá até ${targetBr}, guarde ${C.formatBRL(m.plan.perDayCents)} por dia, ${C.formatBRL(m.plan.perWeekCents)} por semana ou ${C.formatBRL(m.plan.perMonthCents)} por mês.`;
    }

    let paceLine = '';
    if (m.pace.status === 'done') {
      paceLine = 'Parabéns pelo objetivo alcançado.';
    } else if (m.pace.status === 'none') {
      paceLine = 'Guarde um primeiro valor (botão Guardar) para calcular seu ritmo atual.';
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
      paceLine = `No seu ritmo atual (${C.formatBRL(m.pace.monthlyCents)} por mês), você conclui em ${projBr}, ${relTxt}.`;
    }

    return `
      <div class="goal-insight">
        <div>${C.escapeHtml(planLine)}</div>
        <div>${C.escapeHtml(paceLine)}</div>
      </div>
    `;
  }

  function renderGoals() {
    const box = document.getElementById('goalsList');
    const goals = (state.goals || []).filter((g) => ui.ownerFilter === 'todos' || (g.owner || 'casal') === ui.ownerFilter);
    if (!goals.length) {
      box.innerHTML = '<div class="card"><div class="empty-txt">Nenhuma meta criada ainda. Toque em "Nova meta" para começar.</div></div>';
      return;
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
            <strong class="serif">${C.escapeHtml(C.formatBRL(m.savedCents))}</strong> de ${C.escapeHtml(C.formatBRL(m.targetCents))} (${m.pct.toFixed(0)}%)
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${m.pct.toFixed(1)}%;background:#B5542E"></div>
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

  function render() {
    document.getElementById('storageAlert').classList.toggle('hidden', !ui.storageBlocked);

    const who = ui.ownerFilter === 'matheus'
      ? 'Matheus'
      : ui.ownerFilter === 'scarlet'
        ? 'Scarlet'
        : 'Scarlet e Matheus';
    document.getElementById('plannerYearTag').textContent = `Planner Financeiro · ${ui.year}`;
    document.getElementById('greetingTitle').textContent = `${C.getGreeting()}, ${who}`;
    document.getElementById('greetingSub').textContent = `${C.MONTHS[ui.month].name} de ${ui.year} · seu ritmo, do seu jeito`;

    document.querySelectorAll('[data-owner-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ownerFilter === ui.ownerFilter);
    });

    renderPeriodBar();

    const summary = C.calcMonthSummary(state, ui.year, ui.month, ui.ownerFilter);
    const freeEl = document.getElementById('heroFreeValue');
    freeEl.textContent = C.formatBRL(summary.livreCents);
    freeEl.classList.toggle('neg', summary.isNegative);

    const dailyEl = document.getElementById('heroDailyText');
    if (summary.remainingDays > 0) {
      dailyEl.textContent = `${C.formatBRL(summary.perDayCents)} por dia nos próximos ${summary.remainingDays} ${summary.remainingDays === 1 ? 'dia' : 'dias'} (contando hoje)`;
    } else {
      dailyEl.textContent = 'Mês encerrado';
    }
    document.getElementById('heroNegAlert').classList.toggle('hidden', !summary.isNegative);

    document.getElementById('kpiEntrou').textContent = C.formatBRL(summary.entrouCents);
    document.getElementById('kpiSaiu').textContent = C.formatBRL(summary.saiuCents);
    document.getElementById('kpiGuardado').textContent = C.formatBRL(summary.guardadoCents);
    document.getElementById('kpiAPagar').textContent = C.formatBRL(summary.aPagarCents);

    renderDonut(C.calcCategoryBreakdown(summary.list));
    document.getElementById('recentTxList').innerHTML = renderTxRows(summary.list.slice(0, 5), true);

    document.getElementById('extratoPeriodLabel').textContent = `${C.MONTHS[ui.month].name} de ${ui.year}`;
    document.getElementById('extratoOwnerNotice').textContent = ui.ownerFilter === 'todos' ? '' : `Mostrando apenas: ${who}`;

    const filteredExtrato = summary.list.filter((tx) => ui.typeFilter === 'all' || tx.type === ui.typeFilter);
    document.getElementById('extratoList').innerHTML = renderTxRows(filteredExtrato, true);
    document.querySelectorAll('[data-type-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.typeFilter === ui.typeFilter);
    });

    renderBudgets();
    renderGoals();

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.tab);
    });
    document.querySelectorAll('.tab-view').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${ui.tab}`);
    });
  }

  function showUndoToast(label, undoFn) {
    ui.lastUndo = undoFn;
    document.getElementById('undoText').textContent = label;
    const toast = document.getElementById('undoToast');
    toast.classList.remove('hidden');
    clearTimeout(ui.undoTimer);
    ui.undoTimer = setTimeout(() => {
      toast.classList.add('hidden');
      ui.lastUndo = null;
    }, 6000);
  }

  function populateModalCategories(selectedId) {
    const list = ui.modalType === 'income' ? C.INCOME_CATEGORIES : C.EXPENSE_CATEGORIES;
    const sel = document.getElementById('txCategory');
    sel.innerHTML = list
      .map((c) => `<option value="${c.id}">${C.escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedId && list.some((c) => c.id === selectedId)) sel.value = selectedId;
  }

  function defaultDateForPeriod() {
    const today = new Date();
    if (today.getFullYear() === ui.year && today.getMonth() === ui.month) {
      return C.localDateISO(today);
    }
    return `${ui.year}-${String(ui.month + 1).padStart(2, '0')}-01`;
  }

  function openTxModal(tx) {
    document.getElementById('txFormError').classList.add('hidden');
    if (tx) {
      document.getElementById('txModalTitle').textContent = 'Editar lançamento';
      document.getElementById('txEditId').value = tx.id;
      ui.modalType = tx.type;
      ui.modalOwner = tx.owner || 'casal';
      document.getElementById('txAmount').value = (tx.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('txDescription').value = tx.description || '';
      document.getElementById('txDate').value = tx.date;
      populateModalCategories(tx.category);
    } else {
      document.getElementById('txModalTitle').textContent = 'Novo lançamento';
      document.getElementById('txEditId').value = '';
      ui.modalType = 'expense';
      ui.modalOwner = ui.ownerFilter === 'todos' ? 'casal' : ui.ownerFilter;
      document.getElementById('txAmount').value = '';
      document.getElementById('txDescription').value = '';
      document.getElementById('txDate').value = defaultDateForPeriod();
      populateModalCategories();
    }

    document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b.dataset.txType === ui.modalType));
    document.querySelectorAll('[data-tx-owner]').forEach((b) => b.classList.toggle('active', b.dataset.txOwner === ui.modalOwner));
    document.getElementById('txModal').classList.remove('hidden');
    document.getElementById('txAmount').focus();
  }

  function openBudgetModal(catId) {
    const cat = C.getCategoryInfo('expense', catId);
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

  function deleteTransaction(id) {
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const [removed] = state.transactions.splice(idx, 1);
    saveState();
    render();
    showUndoToast('Lançamento excluído.', () => {
      state.transactions.splice(Math.min(idx, state.transactions.length), 0, removed);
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
    el.textContent = msg;
    el.className = `status-msg ${isError ? 'err' : 'ok'}`;
  }

  function validateCloudInputs() {
    const url = document.getElementById('cloudUrlInput').value.trim();
    const token = document.getElementById('cloudTokenInput').value.trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(url)) {
      showCloudStatus('Informe uma URL válida do Google Apps Script (https://script.google.com/macros/s/.../exec).', true);
      return null;
    }
    if (token.length < 16) {
      showCloudStatus('Informe um token válido (mínimo 16 caracteres).', true);
      return null;
    }
    saveCloudConfig(url, token);
    return { url, token };
  }

  async function pushToCloud() {
    const cfg = validateCloudInputs();
    if (!cfg) return;
    showCloudStatus('Enviando para a planilha...', false);
    try {
      const res = await fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'backup', token: cfg.token, payload: state })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showCloudStatus(data.error || 'Falha ao salvar na planilha.', true);
        return;
      }
      showCloudStatus('Backup enviado para a planilha com sucesso.', false);
    } catch {
      showCloudStatus('Erro de conexão ao acessar a planilha.', true);
    }
  }

  async function pullFromCloud() {
    const cfg = validateCloudInputs();
    if (!cfg) return;
    showCloudStatus('Buscando backup na planilha...', false);
    try {
      const res = await fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'restore', token: cfg.token })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showCloudStatus(data.error || 'Não foi possível ler o backup.', true);
        return;
      }
      const check = C.validateBackupPayload(JSON.stringify(data.payload));
      if (!check.ok) {
        showCloudStatus(check.error, true);
        return;
      }
      ui.pendingCloudState = check.state;
      document.getElementById('cloudConfirmText').textContent =
        `Backup da nuvem encontrado (${check.state.transactions.length} lançamentos, ${check.state.goals.length} metas). Substituir os dados locais?`;
      document.getElementById('cloudConfirmBox').classList.remove('hidden');
      document.getElementById('cloudStatus').classList.add('hidden');
    } catch {
      showCloudStatus('Erro de conexão ao buscar da planilha.', true);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.tab = btn.dataset.tab;
        render();
      });
    });

    document.getElementById('btnGoExtrato').addEventListener('click', () => {
      ui.tab = 'extrato';
      render();
    });

    document.querySelectorAll('[data-owner-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.ownerFilter = btn.dataset.ownerFilter;
        render();
      });
    });

    document.querySelectorAll('[data-type-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.typeFilter = btn.dataset.typeFilter;
        render();
      });
    });

    document.getElementById('periodContainer').addEventListener('change', (e) => {
      if (e.target.id === 'yearSelect') {
        ui.year = Number(e.target.value);
        render();
      }
    });

    document.getElementById('periodContainer').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-month]');
      if (btn) {
        ui.month = Number(btn.dataset.month);
        render();
      }
    });

    document.body.addEventListener('click', (e) => {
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
      }
    });

    // Modal Lançamento
    document.getElementById('btnOpenNewTx').addEventListener('click', () => openTxModal(null));
    document.getElementById('btnCloseTxModal').addEventListener('click', () => document.getElementById('txModal').classList.add('hidden'));
    document.getElementById('txModal').addEventListener('click', (e) => {
      if (e.target.id === 'txModal') document.getElementById('txModal').classList.add('hidden');
    });
    document.querySelectorAll('[data-tx-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.modalType = btn.dataset.txType;
        document.querySelectorAll('[data-tx-type]').forEach((b) => b.classList.toggle('active', b === btn));
        populateModalCategories();
      });
    });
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

      if (!amountCents) {
        errEl.textContent = 'Informe um valor válido maior que zero (ex.: 1.234,56).';
        errEl.classList.remove('hidden');
        return;
      }
      if (!C.isValidDateISO(date)) {
        errEl.textContent = 'Informe uma data válida.';
        errEl.classList.remove('hidden');
        return;
      }

      const editId = document.getElementById('txEditId').value;
      if (editId) {
        const idx = state.transactions.findIndex((t) => t.id === editId);
        if (idx !== -1) {
          state.transactions[idx] = { ...state.transactions[idx], type: ui.modalType, amountCents, category, owner: ui.modalOwner, description, date };
        }
      } else {
        state.transactions.push({
          id: 'tx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          type: ui.modalType,
          amountCents,
          category,
          owner: ui.modalOwner,
          description,
          date,
          createdAt: Date.now()
        });
      }

      const [y, m] = date.split('-').map(Number);
      ui.year = y;
      ui.month = m - 1;
      saveState();
      document.getElementById('txModal').classList.add('hidden');
      render();
    });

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
        errEl.textContent = 'Informe um limite válido maior que zero (ex.: 2.500,00).';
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

    // Modal Meta
    document.getElementById('btnOpenNewGoal').addEventListener('click', () => openGoalModal(null));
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
        const area = document.getElementById('backupPasteArea');
        area.value = text;
        area.select();
        status.textContent = 'Texto colocado na caixa abaixo; copie manualmente.';
        status.classList.remove('hidden');
      }
    });

    document.getElementById('btnValidateRestore').addEventListener('click', () => {
      const raw = document.getElementById('backupPasteArea').value;
      const errEl = document.getElementById('restoreError');
      const confirmBox = document.getElementById('restoreConfirmBox');
      errEl.classList.add('hidden');
      confirmBox.classList.add('hidden');

      const check = C.validateBackupPayload(raw);
      if (!check.ok) {
        errEl.textContent = check.error;
        errEl.classList.remove('hidden');
        ui.pendingRestoreState = null;
        return;
      }

      ui.pendingRestoreState = check.state;
      document.getElementById('restoreConfirmText').textContent =
        `Backup válido (${check.state.transactions.length} lançamentos, ${check.state.goals.length} metas). Substituir os dados atuais?`;
      confirmBox.classList.remove('hidden');
    });

    document.getElementById('btnConfirmRestore').addEventListener('click', () => {
      if (!ui.pendingRestoreState) return;
      state = ui.pendingRestoreState;
      ui.pendingRestoreState = null;
      document.getElementById('restoreConfirmBox').classList.add('hidden');
      document.getElementById('backupPasteArea').value = '';
      saveState();
      render();
      const status = document.getElementById('copyStatus');
      status.textContent = 'Dados restaurados com sucesso.';
      status.classList.remove('hidden');
    });

    document.getElementById('btnCancelRestore').addEventListener('click', () => {
      ui.pendingRestoreState = null;
      document.getElementById('restoreConfirmBox').classList.add('hidden');
    });

    const cloudCfg = loadCloudConfig();
    document.getElementById('cloudUrlInput').value = cloudCfg.url || '';
    document.getElementById('cloudTokenInput').value = cloudCfg.token || '';
    document.getElementById('btnCloudPush').addEventListener('click', pushToCloud);
    document.getElementById('btnCloudPull').addEventListener('click', pullFromCloud);
    document.getElementById('btnConfirmCloudPull').addEventListener('click', () => {
      if (!ui.pendingCloudState) return;
      state = ui.pendingCloudState;
      ui.pendingCloudState = null;
      document.getElementById('cloudConfirmBox').classList.add('hidden');
      saveState();
      render();
      showCloudStatus('Dados atualizados a partir da planilha.', false);
    });
    document.getElementById('btnCancelCloudPull').addEventListener('click', () => {
      ui.pendingCloudState = null;
      document.getElementById('cloudConfirmBox').classList.add('hidden');
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      document.getElementById('btnInstallPwa').classList.remove('hidden');
    });
    document.getElementById('btnInstallPwa').addEventListener('click', async () => {
      if (!ui.deferredInstallPrompt) return;
      ui.deferredInstallPrompt.prompt();
      await ui.deferredInstallPrompt.userChoice;
      ui.deferredInstallPrompt = null;
      document.getElementById('btnInstallPwa').classList.add('hidden');
    });
    document.getElementById('btnApplyUpdate').addEventListener('click', () => {
      if (ui.waitingWorker) ui.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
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
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }

  bindEvents();
  render();
  registerSW();
})();
