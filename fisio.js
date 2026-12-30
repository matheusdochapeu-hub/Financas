'use strict';

(function (root) {
  function normName(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  // Regra Matrix: atendimentos do mês M-1 financiam / aparecem como previsão no mês M (Dez -> Jan, Jan -> Fev)
  function getPrevYearMonth(year, monthIdx) {
    const y = parseInt(year, 10);
    const m = parseInt(monthIdx, 10);
    if (!Number.isFinite(y) || !Number.isFinite(m) || m < 0 || m > 11) return null;
    let prevM = m - 1;
    let prevY = y;
    if (prevM < 0) {
      prevM = 11;
      prevY -= 1;
    }
    return `${prevY}-${String(prevM + 1).padStart(2, '0')}`;
  }

  function formatYearMonthBR(ym) {
    const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
    if (!m) return '';
    const names = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const idx = parseInt(m[2], 10) - 1;
    return `${names[idx] || m[2]}/${m[1]}`;
  }

  // Processa payload read-only (get_data / doGet) do app da Scarlet guardando apenas totais agregados (sem PII de pacientes)
  function processFisioData(rawData, refDate) {
    const data = rawData && rawData.data ? rawData.data : rawData;
    const atendimentos = Array.isArray(data && data.atendimentos) ? data.atendimentos : [];
    const pacientes = Array.isArray(data && data.pacientes) ? data.pacientes : [];
    const agendamentos = Array.isArray(data && data.agendamentos) ? data.agendamentos : [];

    const patientMap = {};
    pacientes.forEach((p) => {
      const pid = p && (p.ID || p.id);
      if (pid) patientMap[pid] = p;
    });

    function getSchedulePatient(sc) {
      const pid = sc && (sc.PacienteID || sc.pacienteId || sc.PacienteId);
      if (pid && patientMap[pid]) return patientMap[pid];
      const scName = normName(sc && (sc.PacienteNome || sc.pacienteNome || sc.Paciente || ''));
      if (!scName) return null;
      return pacientes.find((p) =>
        (p.Nome && normName(p.Nome) === scName) ||
        (p.NomeFantasia && normName(p.NomeFantasia) === scName) ||
        (p.Paciente && normName(p.Paciente) === scName)
      ) || null;
    }

    function entryMatchesPatient(at, pObj) {
      if (!at || !pObj) return false;
      const atName = normName(at.Paciente || at.paciente || at.Nome || '');
      if (!atName) return false;
      return (pObj.Nome && normName(pObj.Nome) === atName) ||
        (pObj.NomeFantasia && normName(pObj.NomeFantasia) === atName) ||
        (pObj.Paciente && normName(pObj.Paciente) === atName);
    }

    // Reconcilia sessões realizadas aos agendamentos para não duplicar na previsão
    const usedEntryIds = {};
    const processedSchedules = agendamentos.map((ag) => ({ ...ag }));

    processedSchedules.forEach((sc) => {
      const atId = sc.AtendimentoId || sc.atendimentoId;
      if (atId) {
        const match = atendimentos.find((e) => (e.ID || e.id) === atId);
        if (match) {
          usedEntryIds[match.ID || match.id] = sc.ID || sc.id || true;
          if (sc.Status !== 'Realizado' && sc.Status !== 'Cancelado') sc.Status = 'Realizado';
        }
      }
    });

    processedSchedules.forEach((sc) => {
      const st = sc.Status || 'Agendado';
      const atId = sc.AtendimentoId || sc.atendimentoId;
      if (st === 'Cancelado' || atId) return;

      const scData = String(sc.Data || '').slice(0, 10);
      const pObj = getSchedulePatient(sc);
      const scRawName = normName(sc.PacienteNome || sc.pacienteNome || sc.Paciente || '');

      const matchEntry = atendimentos.find((e) => {
        const eId = e.ID || e.id;
        if (eId && usedEntryIds[eId]) return false;
        if (String(e.Data || '').slice(0, 10) !== scData) return false;
        if (pObj) return entryMatchesPatient(e, pObj);
        return scRawName && normName(e.Paciente || e.paciente || e.Nome || '') === scRawName;
      });

      if (matchEntry) {
        const eId = matchEntry.ID || matchEntry.id;
        if (eId) usedEntryIds[eId] = sc.ID || sc.id || true;
        sc.AtendimentoId = eId || true;
        sc.Status = 'Realizado';
      }
    });

    const ganhosPorMes = {};
    let totalHistoricoRecebido = 0;
    let mesAtualTotal = 0;
    let mesAtualPrevisto = 0;
    const now = refDate instanceof Date ? refDate : new Date();
    const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const atendimentosValidos = atendimentos.filter((at) => {
      const st = String((at && at.Status) || '').toLowerCase();
      return st !== 'cancelado' && st !== 'cancelada' && st !== 'canceled';
    });

    atendimentosValidos.forEach((at) => {
      const val = parseFloat(at.Valor) || 0;
      const ym = String(at.Data || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) return;
      if (!ganhosPorMes[ym]) ganhosPorMes[ym] = { realizado: 0, aReceber: 0, previsto: 0, sessoes: 0, total: 0, ganhoPossivel: 0 };
      ganhosPorMes[ym].sessoes += 1;
      ganhosPorMes[ym].total = round2(ganhosPorMes[ym].total + val);
      const st = String(at.Status || '').toLowerCase();
      if (st === 'pago' || st === 'recebido' || st === 'paid') {
        ganhosPorMes[ym].realizado = round2(ganhosPorMes[ym].realizado + val);
        totalHistoricoRecebido = round2(totalHistoricoRecebido + val);
      } else {
        ganhosPorMes[ym].aReceber = round2(ganhosPorMes[ym].aReceber + val);
      }
      if (ym === curYm) mesAtualTotal = round2(mesAtualTotal + val);
    });

    processedSchedules.forEach((sc) => {
      const st = sc.Status || 'Agendado';
      if (st !== 'Agendado') return;
      if (sc.AtendimentoId && atendimentos.some((e) => (e.ID || e.id) === sc.AtendimentoId)) return;
      let val = parseFloat(sc.Valor) || 0;
      if (!val) {
        const pObj = getSchedulePatient(sc);
        if (pObj) val = parseFloat(pObj.ValorPadrao || pObj.valorPadrao) || 0;
      }
      const ym = String(sc.Data || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) return;
      if (!ganhosPorMes[ym]) ganhosPorMes[ym] = { realizado: 0, aReceber: 0, previsto: 0, sessoes: 0, total: 0, ganhoPossivel: 0 };
      ganhosPorMes[ym].previsto = round2(ganhosPorMes[ym].previsto + val);
      if (ym === curYm) mesAtualPrevisto = round2(mesAtualPrevisto + val);
    });

    Object.keys(ganhosPorMes).forEach((ym) => {
      const g = ganhosPorMes[ym];
      g.ganhoPossivel = round2((g.total || 0) + (g.previsto || 0));
    });

    let capacidadeMensalRecorrente = 0;
    let pacientesAtivos = 0;
    pacientes.forEach((p) => {
      const isArq = p && (p.Arquivado === 'Sim' || p.Arquivado === 'true' || p.Arquivado === true);
      if (p && !isArq) {
        pacientesAtivos += 1;
        const valPadrao = parseFloat(p.ValorPadrao) || 95;
        const freqMatch = String(p.FrequenciaSemanal || '').match(/(\d+)/);
        const parsedFreq = freqMatch ? parseInt(freqMatch[1], 10) : 1;
        const fNum = (parsedFreq >= 1 && parsedFreq <= 7) ? parsedFreq : 1;
        capacidadeMensalRecorrente += (valPadrao * fNum * 4);
      }
    });
    capacidadeMensalRecorrente = round2(capacidadeMensalRecorrente);

    return {
      origem: 'App Fisio (Scarlet)',
      atualizadoEm: new Date().toISOString(),
      ganhosPorMes,
      totalHistoricoRecebido,
      mesAtualTotal,
      mesAtualPrevisto,
      ganhoPossivelMes: round2(mesAtualTotal + mesAtualPrevisto) || capacidadeMensalRecorrente,
      capacidadeMensalRecorrente,
      projecaoMensalRecorrente: capacidadeMensalRecorrente,
      pacientesAtivos,
      totalAtendimentosRegistrados: atendimentosValidos.length
    };
  }

  // Motor M-1 -> M+1 idêntico ao Matrix para o mês exibido (ex.: Dez/2026 aparece em Jan/2027)
  function resolveFisioCaixaMes(scarletFisio, year, monthIdx, refDate) {
    const prevYm = getPrevYearMonth(year, monthIdx);
    const prevLabel = formatYearMonthBR(prevYm);
    const emptyMonth = { realizado: 0, aReceber: 0, previsto: 0, sessoes: 0, total: 0, ganhoPossivel: 0 };

    if (!scarletFisio || !prevYm) {
      return {
        valor: 0,
        fonte: 'indisponivel',
        prevYm,
        prevLabel,
        isProjecao: false,
        detalhe: emptyMonth,
        capacidadeMensal: 0,
        pacientesAtivos: 0
      };
    }

    const now = refDate instanceof Date ? refDate : new Date(refDate || Date.now());
    const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const g = (scarletFisio.ganhosPorMes && scarletFisio.ganhosPorMes[prevYm]) || emptyMonth;
    const projecaoRecorrente = parseFloat(scarletFisio.projecaoMensalRecorrente || scarletFisio.capacidadeMensalRecorrente) || 0;

    const totalFaturado = parseFloat(g.total) || 0;
    const realFaturado = (parseFloat(g.realizado) || 0) + (parseFloat(g.aReceber) || 0);
    const faturado = totalFaturado > 0 ? totalFaturado : realFaturado;
    const previsto = parseFloat(g.previsto) || 0;
    const ganhoPossivel = (parseFloat(g.ganhoPossivel) > 0) ? parseFloat(g.ganhoPossivel) : round2(faturado + previsto);

    const baseOut = {
      prevYm,
      prevLabel,
      detalhe: {
        realizado: round2(g.realizado),
        aReceber: round2(g.aReceber),
        previsto: round2(previsto),
        sessoes: parseInt(g.sessoes, 10) || 0,
        total: round2(faturado),
        ganhoPossivel: round2(ganhoPossivel)
      },
      capacidadeMensal: round2(projecaoRecorrente),
      pacientesAtivos: parseInt(scarletFisio.pacientesAtivos, 10) || 0
    };

    if (prevYm < curYm) {
      return {
        ...baseOut,
        valor: round2(faturado),
        fonte: faturado > 0 ? 'real_fechado' : 'sem_dados',
        isProjecao: false
      };
    }

    if (prevYm === curYm) {
      if (ganhoPossivel > 0) {
        return {
          ...baseOut,
          valor: round2(ganhoPossivel),
          fonte: previsto > 0 ? 'real_mais_previsto' : 'real_parcial',
          isProjecao: previsto > 0
        };
      }
      if (projecaoRecorrente > 0) {
        return {
          ...baseOut,
          valor: round2(projecaoRecorrente),
          fonte: 'projecao_recorrente',
          isProjecao: true
        };
      }
      return { ...baseOut, valor: 0, fonte: 'sem_dados', isProjecao: true };
    }

    if (ganhoPossivel > 0) {
      if (!(projecaoRecorrente > 0) || ganhoPossivel >= projecaoRecorrente * 0.5) {
        return { ...baseOut, valor: round2(ganhoPossivel), fonte: 'agenda_futura', isProjecao: true };
      }
      return { ...baseOut, valor: round2(projecaoRecorrente), fonte: 'projecao_recorrente', isProjecao: true };
    }

    if (projecaoRecorrente > 0) {
      return { ...baseOut, valor: round2(projecaoRecorrente), fonte: 'projecao_recorrente', isProjecao: true };
    }

    return { ...baseOut, valor: 0, fonte: 'sem_dados', isProjecao: true };
  }

  const api = {
    getPrevYearMonth,
    formatYearMonthBR,
    processFisioData,
    resolveFisioCaixaMes
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FinancasFisio = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
