# Finanças — Scarlet & Matheus

PWA minimalista para controle financeiro pessoal e do casal (Scarlet e Matheus), construído em HTML, CSS, JavaScript puro e gráficos em SVG.

## Funcionalidades (Etapas 1, 2 e 3)
- **Início:** saudação dinâmica, seletor de pessoa (`Todos`, `Matheus`, `Scarlet`), seletor de ano e 12 meses visíveis sem rolagem, destaque de **Livre para gastar** e valor diário restante, 4 cartões de resumo, gráfico de rosca SVG por categoria, próximas contas e últimos lançamentos.
- **Extrato:** lista cronológica do mês com filtro de receitas/despesas, edição, exclusão com **Desfazer**.
- **Orçamento:** limite mensal por categoria propagado para os meses seguintes com alertas de 85% e acima do limite.
- **Metas:** aportes/retiradas, plano diário/semanal/mensal, ritmo atual (90 dias / mín. 30 dias) e histórico editável.
- **Contas:** calendário mensal, lista pronta + personalizada, marcação pago/atrasado/a pagar com prompt de valor para contas variáveis e integração automática com lançamentos.
- **Lançamentos:** botão `+` sempre visível com suporte a valores brasileiros (`1.234,56`).
- **Backup:** salvamento automático no `localStorage`, exportação/importação em texto JSON validado com confirmação na página e sincronização opcional segura com Google Apps Script (`apps_script.gs`).

## Testes
```bash
node --test tests/core.test.js
```
