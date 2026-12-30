# S & M Finanças

PWA minimalista para controle financeiro pessoal e do casal Scarlet e Matheus, construído em HTML, CSS, JavaScript puro e gráficos em SVG. A identidade visual usa apenas o monograma **S & M**.

## Funcionalidades
- **Início:** saudação dinâmica, seletor de pessoa (`Todos`, `Matheus`, `Scarlet`), seletor de período com anos e meses em sequência a partir de setembro de 2026, destaque de **Livre para gastar** e valor diário restante, 4 cartões de resumo, consolidado por pessoa, gráfico de rosca SVG por categoria, próximas contas e últimos lançamentos. Modo **Ocultar valores** com botão fixo e persistente.
- **Extrato:** lista cronológica do mês com filtro de receitas/despesas, forma de pagamento (`Débito`, `PIX`, `Dinheiro`, `Cartão Crédito`, `Outro`), tag de categorização inteligente, edição, exclusão com **Desfazer** e navegação anterior/próximo mês.
- **Orçamento:** limite mensal por categoria propagado para os meses seguintes com alertas de 85% e acima do limite. Categorias padrão e personalizadas.
- **Metas:** aportes/retiradas, plano diário/semanal/mensal, ritmo atual (90 dias / mín. 30 dias) e histórico editável.
- **Contas:** calendário mensal com navegação, feriados nacionais, estaduais de São Paulo, de Ribeirão Preto e de São Carlos, além de pontos facultativos como Carnaval e Corpus Christi; lista pronta + personalizada, marcação pago/atrasado/a pagar com valor variável e integração automática com lançamentos. Categorias extras podem ser criadas, renomeadas e recoloridas.
- **VA & VR:** ciclos do 4º dia útil (São Carlos/SP), rollover, histórico/encerramento de ciclo, leitor de QR Code NFC-e (`vendor/jsqr.min.js`), divisão em 2 formas, colar da SEFAZ e importação de notas/VA-VR do Maracaju.
- **Cartões (`faturas.js`):** faturas mensais (com os 90 lançamentos históricos herdados do antigo app `Faturas`), parcelas finalizando (`🏁`), anotações por item/série, importação CSV/OFX, simulador À vista × Parcelado e histórico com Compra Combinada. Todos os seletores usam botões.
- **Relatórios:** aba no menu principal com KPIs do período, fluxo de caixa por mês, projeção do mês atual, ranking de categorias, comparativo por pessoa, maiores despesas e insights. Os KPIs, a projeção, o ranking, as maiores despesas e os insights consideram **extrato, cartão de crédito e VA & VR**; o fluxo de caixa e o comparativo por pessoa permanecem específicos do extrato. Inclui a **categorização universal** com filtros na lateral ou recolhíveis, gráficos clicáveis para filtrar os itens e cores mais intensas por categoria. Categorias e regras personalizadas continuam editáveis, e os nomes, ícones e cores das categorias existentes podem ser alterados pelo botão **Editar nomes** no filtro Categoria.
- **Atendimentos Fisio — Scarlet (`fisio.js`):** leitura somente-leitura do app da Scarlet (`action: get_data`, sem alterar o app dela) usando o motor M−1 → M+1 do antigo Matrix, mantendo o lançamento real manual via botão `+ Lançar real`.
- **Lançamentos:** botão `+` contextual sempre visível — na Início/Extrato abre novo lançamento, em Metas abre nova meta, em Contas abre nova conta, em Cartões abre nova compra do cartão e em VA & VR oferece ler QR Code ou lançar compra/nota. O formulário abre com o campo **Nome da despesa** antes do **Valor**, alternando para **Nome da receita** no modo receita. Os nomes usados recentemente ficam salvos no estado, em listas separadas de despesa, receita e item de fatura, e aparecem como chips e autocomplete para evitar digitar tudo de novo. Suporte a valores brasileiros (`1.234,56`) e categorias personalizadas de receita e gasto.
- **Backup:** salvamento automático no `localStorage`; a aba Backup tem um único **Sincronizar com a planilha** com verificação prévia por hash/atualização para nunca sobrescrever dados mais recentes de outro aparelho, além de sincronização automática e silenciosa das fontes Maracaju, Faturas e Fisio da Scarlet. Republish `apps_script.gs` para habilitar o modo rápido por manifesto/atualização condicional.

## Testes
```bash
node --test tests/core.test.js
```
