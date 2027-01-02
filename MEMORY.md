# MEMORY.md — Finanças (Scarlet & Matheus)

- **Repositório GitHub:** `https://github.com/matheusdochapeu-hub/Financas`
- **GitHub Pages:** `https://matheusdochapeu-hub.github.io/Financas/`
- **Planilha Backup Google Sheets:** `https://docs.google.com/spreadsheets/d/1n0J0Q9HsaZ4mWJvzxYyPyGlBdwQk1sjpifKx4TdhqG8/edit`
- **Web App Apps Script atual:** `https://script.google.com/macros/s/AKfycbw44zgeWxGh7O1zFBpTfqLYrxs8oJBC4s__n6d0Ysze1l2gGF36YN3TejxLJGk_SAUHmQ/exec`
- **Arquivos principais:** `index.html`, `app.js`, `core.js`, `benefits.js`, `faturas.js`, `fisio.js`, `invest-sim.js`, `sw.js`, `apps_script.gs`, `tests/core.test.js`

---

## [2027-01-02] - Gráficos, simulações salvas, exportação e resgate antecipado (`financas-pwa-v60`)

### Alterações
- **Resgate antecipado (`invest-sim.js`, `index.html`, `app.js`):** o simulador ganhou o checkbox **Simular resgate antecipado** dentro do formulário do título, com data do resgate, meses até o resgate e validação para exigir uma data futura anterior ao vencimento. O motor passa a usar o horizonte do resgate, mantém a taxa do produto e suprime a renda estimada de Tesouro RendA+ e Tesouro Educa+ quando o resgate ocorre antes da conversão. No modo antecipado, a coluna **Renda mensal hoje** do comparativo e o card de renda somem.
- **Meses até o vencimento (`index.html`, `app.js`):** o formulário mostra o readout **Meses até o vencimento** e a dica do período; o resultado, o subtítulo do comparativo, o subtítulo dos gráficos, a lista de simulações salvas e as exportações também trazem os meses até o vencimento e, quando houver, os meses até o resgate.
- **Simulações salvas (`core.js`, `index.html`, `app.js`):** novo campo `state.investmentSimulations` (até 100 cenários) em `createEmptyState`, com `sanitizeInvestmentSimulations` e preservação no backup/sincronização. O modal **Salvar simulação** pede o nome e mostra um resumo; a lista permite **Abrir** e **Excluir** com desfazer. Há botão de salvar no topo e no próprio card, e a lista mostra produto, vencimento, meses, resgate, valor final líquido e meta.
- **Exportação (`app.js`, `index.html`):** o card de simulações salvas exporta **JSON** completo (entradas, taxas, datas, resgate e resultado calculado) e **CSV** com separador `;`, BOM, valores em reais com vírgula e colunas de meses até o vencimento/resgate. A CSP recebeu `blob:` em `connect-src` para liberar o download dos arquivos gerados no navegador.
- **Gráficos comparativos (`index.html`, `app.js`):** o fim da página do simulador passou a ter um card com gráficos de barras de **Valor final líquido**, **Taxa líquida ao ano** e **Aporte mensal para a meta** (este último só aparece quando há meta). Os gráficos comparam os 15 produtos, usam cores por grupo, destacam o produto selecionado, ordenam pelo resultado e têm legenda própria.
- **Layout e responsividade:** card de simulações salvas antes dos gráficos, botão de salvar no topo, modal e estilos de barras/listas; em telas de até 760 px os gráficos ficam em uma coluna e os itens salvos empilham. Teste mobile em 390 px sem overflow horizontal.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v60`; **59/59 testes passando** em `tests/core.test.js`. Teste de navegador cobriu resgate antecipado, meses até o vencimento, salvar/abrir, exclusão, exportação JSON/CSV, RendA+ sem renda no resgate antecipado e layout mobile, sem erros de console. Os downloads foram confirmados com `Browser.setDownloadBehavior` e caminho Windows.

### Pendências
- Nenhuma ação manual no Apps Script. O novo campo entra automaticamente no backup/sincronização na próxima gravação do estado.

### Regras para próximos chats
- Manter `state.investmentSimulations` sanitizado em `core.js` e preservado em `validateBackupPayload`; não remover o campo ao reorganizar o estado.
- O resgate antecipado usa a mesma taxa do produto. Para simular venda com ágio ou deságio, o usuário deve ajustar a taxa do produto antes de resgatar.
- Renda de Tesouro RendA+ e Tesouro Educa+ é suprimida no modo de resgate antecipado; não reintroduzir a coluna de renda no comparativo nesse modo.
- Manter `blob:` em `connect-src` na CSP para a exportação de JSON/CSV funcionar.
- Gráficos comparativos ficam no final da página do simulador; as simulações salvas ficam imediatamente antes deles.

---

## [2027-01-02] - Removido o bloco “Como o cálculo é feito” do simulador (`financas-pwa-v59`)

### Alterações
- **Simulador (`index.html`):** removido o bloco recolhível **Como o cálculo é feito** e os estilos `.sim-method-card` associados. O comparativo e a nota curta de taxas editáveis permanecem.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v59`; teste estático garante que o bloco não volte. **58/58 testes passando**.

---

## [2027-01-02] - Ordem das sub-abas: Investimentos primeiro (`financas-pwa-v58`)

### Alterações
- **Ordem visual (`index.html`):** na aba **Metas**, os botões das sub-abas passaram a aparecer como **Investimentos** à esquerda e **Simulação de Investimentos** à direita. A sub-aba ativa continua sendo controlada por `ui.goalsSubTab`, e a navegação principal **Metas** continua abrindo o simulador.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v58`; teste estático agora verifica a ordem dos botões. **58/58 testes passando**.

---

## [2027-01-02] - Aba Backup vira Configurações e página reorganizada (`financas-pwa-v57`)

### Alterações
- **Renomeação visível (`app.js`, `index.html`):** a aba **Backup** passou a se chamar **Configurações** no menu lateral, no título da página, no seletor de aba inicial e na ordem das páginas. O id interno `backup`, o atalho `#view-backup` e a chave de preferência foram preservados para não quebrar dados nem links existentes. Mensagens que apontavam para “Backup” ou “Backup e conexões” foram atualizadas, assim como o botão de alertas da aba Contas e o aviso de armazenamento.
- **Nova organização (`index.html`, CSS):** página com cartão de destaque `#settingsHero` com ícone, título, botão **Instalar app** e cinco atalhos com rolagem suave: Aparência, Fechamento, Navegação, Alertas e Dados e conexões. O conteúdo foi dividido em três grupos: **Preferências do app**, **Alertas** e **Dados e conexões**.
- **Preferências em duas colunas:** **Aparência** em cartão largo com tema, fontes, paleta de cores e papel de parede em blocos internos; **Fechamento do mês** e **Navegação** lado a lado no desktop com caixas de Matheus/Scarlet, lista de ordem das páginas e cabeçalhos com ícones. No mobile, tudo empilha em uma coluna.
- **Alertas em coluna única:** o cartão de alertas virou dois blocos full-width, um para app/celular e outro para e-mail diário, com os campos de Matheus/Scarlet e de escopo/outros e-mails em duas colunas internas. O cartão ganhou título mais curto, subtítulo e badge de status.
- **Dados e conexões:** **Cópia de segurança**, **Sincronização** e **App Fisio da Scarlet** agora ficam em grade responsiva de três colunas no desktop, com cartões de altura igual, ícones, subtítulos e barra de rolagem preservada. A cópia local mantém o botão no rodapé do cartão.
- **Ajustes de navegação:** `openSettings` agora rola até o topo da página de configurações, e os atalhos usam `data-settings-jump` para rolar até cada bloco. Todos os IDs funcionais foram mantidos: `settingTheme`, `accentSwatches`, `settingStartTab`, `tabOrderList`, `settingDeviceClosingUser`, `settingClosing*`, `billAlertsCard`, `cloudUrlInput`, `fisioSyncConfigCard`, entre outros.
- **Estilos:** cartões com sombra suave, ícones em quadrados de cor de destaque, cabeçalho com gradiente suave, grupo de atalhos em chips, animação de hover e tratamento específico para tema escuro. A página mantém os botões como chips e a responsividade em 390 px.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v57`; **58/58 testes passando** em `tests/core.test.js`; teste de navegador via Chrome DevTools em desktop e mobile sem erros de console, sem overflow horizontal e com todos os controles antigos funcionais.

### Decisões e armadilhas
- O rótulo visível mudou, mas o id `backup` foi mantido para preservar a aba inicial, a ordem das páginas, o restante do código e o histórico de preferências.
- O cartão de alertas foi mantido em coluna única para não deixar um bloco vazio ao lado do formulário de e-mail; os campos de escopo e outros e-mails ficam em uma linha de duas colunas.

---

## [2027-01-02] - Simulador de investimentos, cotações de ações e fim da sincronização com Maracaju/Faturas (`financas-pwa-v56`)

### Alterações
- **Novo motor `invest-sim.js`:** catálogo com 15 produtos: Tesouro Reserva, Tesouro Selic, Tesouro Prefixado, Tesouro IPCA+, Tesouro Educa+, Tesouro RendA+, CDB, LCI, LCA, Ações, FIIs, Fundos, Cripto, Poupança e Outro. Calcula valor inicial + aportes mensais no início do mês, taxa mensal equivalente, IPCA + juros reais, percentual do CDI, custódia/administração, IR regressivo por aporte e IR fixo de 15% ou 20% sobre o lucro. Também calcula o aporte necessário para uma meta por busca binária e a renda mensal estimada de Educa+ (60 parcelas) e RendA+ (240 parcelas) por anuidade real.
- **Sub-aba `Metas › Simulação de Investimentos` (`index.html`, `app.js`):** a antiga sub-aba de metas foi substituída. A sub-aba **Investimentos** continua ao lado. O simulador tem produto em botões, valor inicial, aporte, data final/data de conversão, meta opcional, taxas editáveis, custódia, tributação, comparativo dos 15 produtos, renda estimada, IR estimado, custódia estimada, taxa líquida, persistência local dos últimos dados e reprodução do cálculo com IR regressivo e taxa líquida. O FAB fica oculto no simulador e continua abrindo novo investimento na carteira. A navegação principal **Metas** abre o simulador; a carteira fica acessível pelo botão **Investimentos**.
- **Cotações de ações:** o simulador usa a lista pública `data/quotes.json` e também as cotações dos ativos da carteira. O campo de ticker tem autocomplete, mostra preço, variação, data e fonte, permite busca ao vivo via Apps Script com fallback para o arquivo público, e o botão **Usar no valor inicial** multiplica quantidade × cotação. Foi corrigida a conversão de preço em reais para centavos no simulador.
- **Dados antigos preservados:** a tela e os dados de metas antigas deixam de ser editáveis, mas permanecem em `state.goals`, no backup e nas integrações históricas de gráficos/relatórios. Nenhum dado sincronizado foi apagado.
- **Fim das integrações Maracaju e Faturas (`app.js`, `index.html`):** removidos os cards de importação, os campos de URL/token, os listeners, as funções de sincronização e as limpezas de configuração antiga. As chaves `maracajuUrl`, `maracajuToken`, `faturasUrl` e `faturasToken` são removidas do `financas_ms_cloud_v1` ao abrir, preservando a sincronização principal e o App Fisio da Scarlet. Os dados já importados de compras, VA/VR, faturas, extras e histórico continuam no estado e na cópia de segurança.
- **Textos e documentação:** README e textos da aba Backup atualizados para refletir a descontinuação. O teste de backup agora verifica que os dados do Maracaju e do Faturas sobrevivem ao ciclo de validação/restauração.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v56` com `./invest-sim.js`; **57/57 testes passando** em `tests/core.test.js`; teste de navegador via Chrome DevTools em desktop e mobile, sem erros de console e sem overflow horizontal. Cotações PETR4 de teste: R$ 41,80, posição de 100 ações = R$ 4.180,00.

### Decisões e armadilhas
- A sub-aba principal passou a ser **Simulação de Investimentos**, mas o rótulo da aba principal continua **Metas**.
- A taxa de custódia padrão dos títulos do Tesouro é 0,20% ao ano, editável; o IOF de resgate em menos de 30 dias e a isenção de vendas de ações até R$ 20 mil/mês não são considerados.
- A renda de RendA+/Educa+ é bruta, sem IR da fase de recebimento.
- O preço das cotações pode vir em reais ou em centavos; o normalizador do simulador agora trata os dois formatos.
- A navegação lateral **Metas** força a sub-aba do simulador; o link de carteira é o botão **Investimentos**.

---

## [2027-01-01 22:48] - Encerramento do mês configurável por usuário (`financas-pwa-v55`)

### Alterações
- **Regras de encerramento por usuário (`core.js`):** adicionado `state.monthClosing` (`matheus` e `scarlet`, sanitizado e preservado no backup/sync) suportando 4 modos: `calendar_end` (fim do mês civil), `next_business_day` (N-ésimo dia útil do mês seguinte, ex.: 4º dia útil → Dez/2026 encerra em `07/01/2027`), `next_fixed_day` (dia fixo do mês seguinte) e `same_fixed_day` (dia fixo no próprio mês). Adicionadas `resolveClosingRule`, `getPeriodBoundsForMonth`, `getActivePeriodForDate` e `formatClosingRuleLabel`; `calcRemainingDays` e `calcMonthSummary` agora usam o ciclo configurado.
- **Configurações do app (`index.html`, `app.js`):** nova seção **Encerramento do mês (por usuário)** no topo de `#appSettingsCard` com configuração individual para **Matheus** e **Scarlet** (modo, dia, botões rápidos e prévia ao vivo da data de encerramento e dias restantes) + seletor local do aparelho **Na visão "Todos" deste aparelho, seguir** (`Automático`, `Regra do Matheus`, `Regra da Scarlet` ou `Mês civil`, salvo em `financas_ms_ui_v1` sem sobrescrever o outro celular).
- **Visualização e navegação (`app.js`):** abertura do app, virada de dia (`syncTodayDateIfNeeded`), botão **Hoje**, alternância `Todos / Matheus / Scarlet`, legenda do seletor de período, contagem de dias/valor por dia no card **Livre para gastar**, data padrão de novos lançamentos no ciclo estendido e **Projeção do mês atual** em Relatórios passam a seguir a regra ativa de encerramento.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v55`; **53/53 testes passando** em `tests/core.test.js`.

---

## [2027-01-01 22:38] - Cards clicáveis Entrou e Saiu com detalhamento dos lançamentos (`financas-pwa-v54`)

### Alterações
- **Cards `↑ Entrou` e `↓ Saiu` clicáveis no Início (`index.html`, `app.js`):** convertidos para botões `#kpiEntrouCard` (`data-home-kpi-detail="income"`) e `#kpiSaiuCard` (`data-home-kpi-detail="expense"`) com contagem de entradas/lançamentos no subtexto, seguindo o mesmo padrão de **`◎ Investido`** e **`⏳ A pagar`**.
- **Modal de detalhamento (`openKpiDetailModal` em `app.js`):** ao tocar em **Entrou** ou **Saiu**, abre `#kpiDetailModal` listando todos os lançamentos do mês (categoria, titular, data, forma de pagamento, valor e botão **Editar** direto em cada item), soma total no rodapé e botões **`+ Nova entrada` / `+ Nova saída`** e **`Abrir no Extrato`** (já filtrado para receitas ou despesas).
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v54`; **52/52 testes passando** em `tests/core.test.js`.

---

## [2026-12-31 17:42] - Correção completa da conexão QR Code ↔ SEFAZ e UX do modal Adicionar nota (`financas-pwa-v53`)

### Alterações
- **Conexão QR Code → SEFAZ (`apps_script.gs`, `benefits.js`, `app.js`):**
  - **Redirects relativos e sessão ASP.NET (`apps_script.gs`):** corrigido `fetchNfcePageHtml_` com `resolveRelativeUrl_` (antes `ConsultaPublica.aspx` apagava `/NFCeConsultaPublica/Paginas/` virando 404) e cookie jar (`extractSetCookies_` / `buildCookieHeader_`) para preservar `ASP.NET_SessionId` e cookies de balanceador em até 6 redirects; adicionado `Accept-Language: pt-BR`, detecção de charset (`ISO-8859-1`/`UTF-8`), retry automático com `validateHttpsCertificates: false` apenas em erro de certificado ICP-Brasil em domínios `.gov.br`, detecção de CAPTCHA (`isCaptchaHtml_`) e classificação de erros (`classifyNfceError_`: `SEFAZ_CAPTCHA`, `SEFAZ_AUTH_REQUIRED`, `SEFAZ_HTTP_*`, `SEFAZ_TIMEOUT`).
  - **Bridge Apps Script e fallback `r.jina.ai` (`benefits.js`):** `isValidAppsScriptBridgeUrl` agora aceita URLs multi-conta (`/macros/u/N/s/...`) e Workspace (`/a/macros/.../s/...`); removidas chamadas sempre bloqueadas pela CSP (`tryDirect` e `tryAllOrigins`); eliminada rajada de 6 requisições simultâneas (POST inteligente + fallback GET com `redirect: 'follow'`); `tryJinaReader` simplificado sem preflight CORS (`X-Return-Format` removido) e `parseIfReceipt` + `parseNfceHtml` agora fazem fallback automático para `parseNfceDanfeText` quando o retorno vier em texto/Markdown ou layout diferente da SEFAZ.
  - **SAT CF-e SP (modelo 59), leitor e diagnósticos (`benefits.js`, `app.js`):** QR Codes de SAT SP (`chave|YYYYMMDDHHMMSS|valor|...`) abrem direto o formulário com mercado, CNPJ, data e total preenchidos; URL lida preenche `#qrManualInput` e `portalUrl` habilita **Abrir na SEFAZ** mesmo com chave de 44 dígitos; mensagens claras indicam exatamente a causa (CAPTCHA, `autorizarNfce` pendente, Apps Script desatualizado ou não configurado); câmera agora lê o frame inteiro proporcional (sem cortar QR deslocado) e foto do cupom varre 4 regiões.
- **UX do modal Adicionar nota (`index.html`):** substituídos os 3 botões sem estilo `.more-link` por cartões de ação `.quick-action-btn` (largura total, ícone, título, descrição e destaque primário em **Ler QR Code**).
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v53`; **52/52 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 15:18] - Cotações de renda variável (Google Finance + GitHub Actions) e ganho/perda % em Investimentos (`financas-pwa-v52`)

### Alterações
- **Cotações de ações, FIIs, fundos e cripto (`apps_script.gs`, `scripts/fetch-quotes.mjs`, `.github/workflows/quotes.yml`, `data/quotes.json`):**
  - Criado workflow do GitHub Actions (`.github/workflows/quotes.yml`) com gatilho manual (`workflow_dispatch` aceitando `tickers` opcionais) e agenda automática em dias úteis (11:05, 14:30 e 18:15 BRT), rodando `scripts/fetch-quotes.mjs` para atualizar `data/quotes.json` no repositório.
  - Adicionada ação `action: 'fetchQuotes'` em `apps_script.gs` usando a fórmula oficial `=GOOGLEFINANCE(...)` na aba oculta `_Cotacoes_GF` (mapeando B3 para `BVMF:<TICKER>` e criptos como `BTC` para `CURRENCY:BTCBRL`), com fallback via Yahoo Finance v8 JSON no workflow caso os secrets `FINANCAS_APPS_SCRIPT_URL` / `FINANCAS_APPS_SCRIPT_TOKEN` ainda não estejam configurados no GitHub.
  - No modal de investimento (`#investmentModal`), ao escolher `Ações`, `FIIs`, `Fundos` ou `Cripto`, aparecem os campos **Ticker** e **Quantidade (cotas/ações)**; os botões **`↻ Atualizar cotações`** (no topo) e **`↻ Cotação`** (por card) consultam Google Finance ao vivo (via Apps Script) e `data/quotes.json` (via GitHub Actions, servido em modo *network-first* no `sw.js`), recalculando `Valor atual = quantidade × cotação` e registrando snapshot no histórico (`C.applyQuoteToInvestment`).
- **Porcentagem de ganho/perda (`+X,X%` / `−X,X%`) em toda a aba Investimentos (`core.js`, `app.js`, `index.html`):**
  - Exibida no KPI superior **Rendimento** (`#investmentsProfitPct`), em cada card de investimento (rendimento total + variação do dia na barra de cotação), no rodapé da **Evolução patrimonial**, na legenda da rosca de **Alocação** (por Banco, Tipo e Titular via `C.calcInvestmentDistribution`) e nas barras horizontais de **Participação por ativo**.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v52` (com `network-first` para `/data/quotes.json`); **51/51 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:49] - Card Investido no mês (com + Aportar), detalhamento de A pagar e performance (`financas-pwa-v51`)

### Alterações
- **Card `◎ Investido` no Início (`core.js`, `index.html`, `app.js`):** o card `◎ Guardado` passou a se chamar **`◎ Investido`** e soma automaticamente: (1) lançamentos no Extrato com categoria `investimentos` (sem descontar em duplicidade do *Livre para gastar*), (2) aportes/resgates feitos diretamente nos investimentos (`inv.contributions` via novos botões **`+ Aportar` / `Resgatar`** em cada ativo da aba Metas → Investimentos) e (3) aportes em Metas no mês (`C.calcInvestedMonthDetails`).
- **Detalhamento instantâneo de `⏳ A pagar` e `◎ Investido` (`index.html`, `app.js`):** ambos os cartões no topo do Início agora são clicáveis e abrem `#kpiDetailModal` mostrando item por item exatamente o que está sendo somado naquele mês (com botões rápidos `Pagar`, `Editar`, `+ Lançar no Extrato` e `Aportar em Investimentos`), além de subtexto com a contagem real de contas fixas pendentes e aportes do mês.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v51`; **50/50 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:43] - Otimização de performance: abertura instantânea, render sob demanda e sync paralelo (`financas-pwa-v50`)

### Alterações
- **Service Worker Stale-While-Revalidate (`sw.js`):** o app shell agora abre instantaneamente do cache local e revalida os arquivos em segundo plano, eliminando o bloqueio de rede (~940 KB) em cada abertura; `vendor/jsqr.min.js` removido da fila bloqueante inicial.
- **Carregamento não bloqueante (`index.html`, `app.js`):** `vendor/jsqr.min.js` (128 KB) passou a ser carregado sob demanda (`ensureJsQrLoaded`) apenas ao abrir o leitor de QR Code; Google Fonts alterado para `media="print"` promovido via JS (`#googleFontsLink`), compatível com CSP `script-src 'self'`.
- **Renderização sob demanda por aba (`app.js`):** `render()` agora calcula e monta somente a aba ativa (`ui.tab`), evitando recalcular Extrato, Orçamento, Metas/Gráficos, Contas/Calendário, VA & VR e Cartões ocultos a cada clique ou sync; `syncAllChipSelects()` restrito à aba ativa e modais abertos; `enhanceAllSelects()` e `autoSyncOnOpen()` adiados para depois do primeiro paint.
- **Sync paralelo e menos re-renders (`app.js`):** `autoSyncOnOpen()` executa `syncMainCloud` e `syncScarletFisio` em paralelo (`Promise.allSettled`); `syncScarletFisio(true)` não força re-render quando nada mudou.
- **Memoização de feriados (`core.js`, `benefits.js`):** `getNationalBankingHolidays`, `getHolidaysSaoCarlos`, `getHolidaysDetailed` e `getHolidaysByDate` cacheados por ano em `Map`.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v50`; **49/49 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:30] - VA, VR, Fatura atual e Ganhos da Scarlet no topo da tela Início (`financas-pwa-v49`)

### Alterações
- **Resumo do topo no Início (`index.html`, `app.js`):** adicionada segunda linha de 4 cartões clicáveis dentro de `#summaryShell`, logo abaixo de *Entrou / Saiu / Guardado / A pagar*: **VA disponível** (abre VA & VR), **VR disponível** (abre VA & VR), **Fatura atual** (competência `M → M+1`, abre Cartões já expandindo a fatura do mês) e **Ganhos Scarlet** (competência `M−1 → M`, rola até o cartão detalhado da Scarlet; oculto quando filtro global = `Matheus`). Removido o cartão duplicado de VA & VR que ficava mais abaixo na tela Início.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v49`; **48/48 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:26] - UX dos filtros e gráficos de Investimentos, Metas e Evolução Patrimonial (`financas-pwa-v48`)

### Alterações
- **UX compacto dos filtros (`index.html`, `app.js`):** barra de topo em linha única com segmentado de **Titular** (`Todos / Casal / Matheus / Scarlet`), busca em pílula e botão recolhível **Filtros** (fechado por padrão para manter o Valor Atual em destaque; painel interno em grade alinhada `116px 1fr` e pílulas removíveis dos filtros ativos quando recolhido).
- **Gráficos na aba Metas e Investimentos (`core.js`, `app.js`, `index.html`):**
  - **Evolução patrimonial** (`C.calcPatrimonyEvolution`): gráfico SVG de área/linha mês a mês consolidando **Investimentos + Metas** (com alternância entre Total e Só investimentos / Só metas, linha tracejada do total aplicado e snapshots automáticos `inv.history` salvos no backup a cada criação/edição de investimento).
  - **Investimentos** (`C.calcInvestmentDistribution`): gráfico de rosca SVG interativo (**Por Banco**, **Por Tipo** e **Por Titular** — clicar na fatia/legenda filtra na hora) + gráfico de barras horizontais de participação por ativo e progresso da meta.
  - **Metas** (`C.calcGoalsOverview`): resumo consolidado (`#goalsSummaryShell`), gráfico de **Evolução patrimonial**, barras horizontais de **Progresso por meta** e rosca **Metas por titular** (ativados automaticamente quando houver metas cadastradas).
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v48`; **47/47 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:16] - Filtros em Metas e Investimentos (`financas-pwa-v47`)

### Alterações
- **Investimentos (`index.html`, `app.js`, `core.js`):** adicionada barra de filtros `#investmentsFiltersCard` com chips de **Titular** (`Todos`, `Casal`, `Matheus`, `Scarlet`), **Banco / Instituição** (gerados dinamicamente e deduplicados com contagem via `C.getInvestmentInstitutions`), **Tipo de investimento** (dinâmicos com emoji e contagem), **Meta específica** (`Todos`, `Com meta`, `Sem meta`), busca textual por nome/banco/tipo e botão **Limpar filtros**; todos os KPIs do resumo (Valor atual, Total investido, Rendimento e Progresso das metas) recalculam automaticamente conforme o filtro ativo.
- **Metas (`index.html`, `app.js`, `core.js`):** adicionada barra de filtros `#goalsFiltersCard` com chips de **Titular** (`Todos`, `Casal`, `Matheus`, `Scarlet`), **Situação** (`Todas`, `Em andamento`, `Concluídas`), busca por nome e botão **Limpar filtros**.
- **Core, Cache & Testes:** funções puras `C.filterGoals`, `C.getInvestmentInstitutions` e `C.filterInvestments` em `core.js`; `sw.js` atualizado para `financas-pwa-v47`; **46/46 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 14:10] - Dias úteis (ex.: 4º dia útil), receitas em Contas e antecipação de fim de semana (`financas-pwa-v46`)

### Alterações
- **Contagem de dias úteis e antecipação de fim de semana (`core.js`, `apps_script.gs`):**
  - `getNthBusinessDayOfMonth(year, monthIdx, n)` calcula o N-ésimo dia útil bancário nacional do mês (pulando sábados, domingos e feriados nacionais — ex.: 4º dia útil de Jan/2027 = `07/01/2027`, Fev/2027 = `04/02/2027`).
  - `resolveFixedDateAnticipateWeekend(year, monthIdx, dueDay)` antecipa automaticamente qualquer data fixa que cair em sábado (`-1 dia`) ou domingo (`-2 dias`) para a sexta-feira anterior (inclusive na virada do mês, ex.: `01/05/2027` sáb → `30/04/2027` sex).
  - `resolveBillDueDate` e `resolveBillDueISO_` (em `apps_script.gs`) aplicam exatamente as mesmas regras nos alertas diários 1 dia antes e no calendário.
- **Contas com Despesa ou Receita + Dia fixo ou Dia útil (`index.html`, `app.js`, `core.js`):**
  - Adicionado tipo `Despesa` / `Receita` em `#billModal` e preset **Salário** (receita no 4º dia útil); receitas não entram em `aPagarCents` nem em alertas de vencimento de contas a pagar, aparecem no calendário com pílula verde (`+ Nome`) e lançam `type: 'income'` no Extrato na data exata do mês ao marcar como recebido.
  - Seletor `Dia fixo do mês` vs `Dia útil do mês` (com atalhos `1º, 4º, 5º, 10º, 15º, 20º`) e prévia dos próximos 3 meses no modal de Contas.
- **Lançamentos gerais (`#txModal`):**
  - Adicionado seletor `Data fixa` vs `Dia útil do mês` no modal de Novo/Editar lançamento (calculando automaticamente a data exata do mês e oferecendo botão rápido para antecipar para sexta quando cair em fim de semana), e suporte ao checkbox `É conta fixa` / `É receita fixa` herdando a regra de dia útil ou data fixa.
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v46`; **45/45 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 13:30] - Backup instantâneo silencioso, persistência do e-mail ao atualizar e correção de simulados duplicados (`financas-pwa-v45`)

### Alterações
- **Backup instantâneo e silencioso (`app.js`):** debounce de `scheduleCloudSync` reduzido de `2000ms` para `80ms` (e re-enfileiramento de `50ms`), sem exibir notificações nem bloquear o botão durante envios automáticos; adicionado `pendingLocalPush` persistido em `localStorage` e `flushPendingCloudBackup()` no `pagehide` e `visibilitychange` (`keepalive: true`) para garantir envio mesmo ao recarregar/fechar a aba na sequência.
- **Persistência do e-mail da Scarlet ao atualizar (`app.js`):** campos de e-mail de alerta (`billAlertEmailMatheus`, `billAlertEmailScarlet`, `billAlertEmailInput`) agora salvam imediatamente no evento `input` (assim que o e-mail é válido) e no `blur`/`change`; `hasMeaningfulData` inclui `billAlerts`, `investments` e `budgets`; no `open`/`resume`, quando `pendingLocalPush === true`, o app envia primeiro para a planilha antes de qualquer pull, impedindo que alterações recém-salvas sumam ao dar F5.
- **Cartões — Simulados duplicados e reaparecendo (`faturas.js`, `core.js`, `app.js`):**
  - Desativada a reimportação automática das planilhas legadas (`Faturas` arquivado e `Maracaju`) em `syncAllSources(true)` ao abrir o app (mantendo apenas o App Fisio da Scarlet automático e os botões manuais na aba Backup).
  - Adicionadas lápides persistentes `deletedSimKeys` e `deletedExtraKeys` em `state.faturas` (sanitizadas e preservadas no backup).
  - Criadas `F.dedupeSimItems(faturas)` (remove duplicatas normalizadas e itens já confirmados em `extraItems` automaticamente ao carregar e restaurar backup) e `F.deleteSimItems(faturas, simGroup, desc, val)` (exclui todas as cópias equivalentes de uma vez e registra lápides para impedir reaparecimento mesmo em importação manual futura).
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v45`; **44/44 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 12:04] - Alertas diários para Matheus e Scarlet na aba Backup e configurações (`financas-pwa-v44`)

### Alterações
- **Configuração centralizada (`index.html`, `app.js`):** cartão `#billAlertsCard` movido para a aba **Backup e conexões** (logo abaixo de **Configurações do app**), com controles individuais para **Matheus** (fallback automático para conta Google dona da planilha), **Scarlet** (checkbox, e-mail e seletor de escopo `Todas as contas` vs `Apenas Casal e Scarlet`) e outros e-mails opcionais, além de botão **Salvar e sincronizar alertas** e **Enviar e-mail de teste agora**. Na aba **Contas**, mantido resumo compacto `#billsAlertShortcutCard` com atalho direto para a configuração.
- **Modelo & Apps Script (`core.js`, `apps_script.gs`):** `sanitizeBillAlerts` + `getBillAlertRecipients` com `matheusEnabled`, `matheusEmail`, `scarletEnabled`, `scarletEmail` e `scarletScope`; `resolveAlertPlans_` e `filterBillsByScope_` no `apps_script.gs` garantindo envio simultâneo sem sobrescrever Matheus quando Scarlet é configurada, suporte a escopo filtrado e helper `configurarEmailsAlertas(emailMatheus, emailScarlet)` via `ScriptProperties` (sem e-mails hardcoded no repositório público).
- **Cache & Testes:** `sw.js` atualizado para `financas-pwa-v44`; **42/42 testes passando** em `tests/core.test.js`.

---

## [2026-12-30 11:52] - Consolidação completa, VA/VR, Cartão por competência, Sync automático e Alertas de vencimento

### Alterações
- **Navegação & UX Mobile (`56aa348`, `4034d60`):**
  - Barra inferior no celular em rolagem horizontal sem o botão "Mais"; botão global de ocultar valores mantido em Configurações/Início.
  - No Início no celular, pills `Todos / Matheus / Scarlet` alinhadas à direita abaixo das configurações; botão `+` contextual por aba.
  - Extrato no celular com descrições em largura total e botões `min-height: 38px`.
  - Modais com `.modal-box` sem overflow horizontal (`.seg-row` empilhado abaixo de `520px`) e `#categoryModal` / `#faturaCatModal` em `.modal-top` (`z-index: 120`) acima do gerenciador de categorias.
  - App sempre abre na data de hoje (`lastActiveDateISO` + `pageshow` / `visibilitychange`) e não permite período anterior a `Set/2026` (`PERIOD_FLOOR`).
- **Orçamento & Categorias Unificadas (`6836483`, `56aa348`, `4034d60`, `17a7c11`, `5ba4d20`):**
  - Categorias padrão e personalizadas unificadas com emoji, cor, edição de nome/cor/ícone e reclassificação em lote ou por item.
  - Orçamento (`core.js`: `calcBudgetStatusList`) soma **Extrato + Cartão (`!isSimul`) + VA & VR**, mostra card **Gasto total do mês**, lista os lançamentos ao expandir cada categoria (clicáveis para editar categoria) e exibe banner para itens sem categoria (`getMonthUncategorizedItems`).
- **VA & VR — Ciclo Dez/2026 vs Jan/2027 (`4034d60`, `292a67b`):**
  - `benefits.js`: separado `monthlyVaAmounts` (`'2026-12': 4100.00` excepcional) de `vaFixedAmount` (`2050.00` para Jan/2027+); migração automática se `vaFixedAmount === 4100` legado.
  - Rollover automático para Jan/2027+ deriva sempre do saldo real restante (`prevDetails.vaBalance` / `prevDetails.vrBalance`), removendo o atalho antigo de `monthlyEndingBalances[prevKey]` que fazia sobrar `2050` / `845` obsoletos, e ajustando `closeBenefitCycleEarly` para não travar `manual: true`.
  - `mergeMaracajuBackupPayload` (`core.js`) preserva `monthlyVaAmounts`; cards de VA e VR clicáveis para filtrar notas por cartão utilizado (incluindo split payment).
- **Cartões por Competência & Simulados (`17a7c11`, `e31982c`):**
  - `faturas.js`: adicionados `spendMonthKeyToInvoiceMIdx(monthKey)` (`mIdx + 1`) e `invoiceMIdxToSpendMonthKey(mIdx)` (`mIdx - 1`). Os gastos do cartão de `Dez/2026` somam a fatura de `Jan/2027` em **Orçamento**, **Relatórios**, **Projeção** e **Categorização**; cabeçalhos em Cartões exibem `gastos de <M-1>`.
  - Itens simulados (`simItems`) continuam separados dos gastos reais por padrão, com aviso explícito em Cartões (`Reais` vs `Simul.`), botão **Confirmar** / **Confirmar todos como reais** (`F.confirmSimItems`) e checkbox **Incluir itens simulados do cartão no relatório** (`#chkReportIncludeSim`) em Relatórios.
- **Relatórios & Itens Sem Categoria (`bfd469a`, `6836483`, `4034d60`, `5ba4d20`):**
  - Correlações de Pearson (`calcPearsonCorrelation`), caixas e ranking clicáveis abrindo diretamente o destino/filtro.
  - Botões **Mês atual** (`1`) e **Neste ano** (`ytd`), além de `3m`, `6m`, `12m`; botão **Mostrar filtros** controlando filtro global (`Todos`, `Matheus`, `Scarlet`, `Cartão de crédito`, `VA & VR`, `Só VA`, `Só VR`), aplicado inclusive no Fluxo de caixa.
  - `C.isExpenseItemUncategorized` unifica a detecção de itens sem categoria; banners de aviso no topo de **Relatórios** (`#reportUncatBanner`) e em **Categorização e análise** (`#gastosUncatBanner` + filtro `#chkGastosOnlyUncat` + badge `Sem categoria`).
- **Contas Fixas, Futuras e Notificações 1 Dia Antes (`6fdf01f`, `984f15e`):**
  - Contas em `Próximas contas` abrem edição direto ao clicar; edição com escopo (`Este mês e seguintes`, `Próximos meses`, `Todos os meses`), opção única (`recurring: false`), mês inicial (`startMonth`) e data final (`endMonth`).
  - `C.getUpcomingBillAlerts` detecta contas vencendo amanhã (1 dia antes, inclusive na virada 31/12 → 01/01), hoje e atrasadas.
  - Alertas no próprio app (`#billAlertBanner`), no celular via Notification API + Service Worker (`notificationclick` abre `#contas` em `sw.js`) e suporte a e-mail diário no `apps_script.gs` (`verificarContasEVencimentos`, `ativarAlertasDiarios`, ação `sendBillAlertTest`).
- **Sincronização Automática & Cache PWA (`de28d80`, `66fecc5`, `sw.js` `financas-pwa-v43`):**
  - Ao abrir/retomar o app (`syncMainCloud` com `reason: 'open'` / `'resume'`), puxa automaticamente os dados mais recentes da planilha quando configurada, sem exibir o aviso de "Abrir backup" nem perguntar quando houver atualização remota.
  - `sw.js` (`financas-pwa-v43`) usa `self.skipWaiting()` e rede-primeiro para `.html`, `.js` e `.json`.
- **Segurança & Testes:** `/blindar` verificado (CSP `script-src 'self'`, sem `onclick=`, sem `alert/confirm/eval`); **41/41 testes passando** em `tests/core.test.js` e sintaxe verificada inclusive em `apps_script.gs`.

### Pendências (Ação Manual do Usuário)
1. Copiar o código atualizado de `apps_script.gs` para o editor do Google Apps Script da planilha `Finanças - Matheus e Scarlet`.
2. Reimplantar (**Implantar → Gerenciar implantações → Editar → Nova versão → Implantar**) mantendo a mesma URL `/exec`.
3. No editor do Apps Script, executar **`ativarAlertasDiarios`** uma vez para autorizar envio de e-mail (`MailApp`) e ativar o gatilho diário automático às 08h (America/Sao_Paulo).
4. Na aba **Contas → Notificações de vencimento**, ativar o alerta no celular, preencher o(s) e-mail(s) e testar com **Enviar e-mail de teste agora**.

### Regras para Próximos Chats
- **Competência do cartão:** os gastos realizados no mês `M` correspondem sempre à fatura que vence em `M+1` (ex.: `Dez/2026` → fatura `Jan/2027`). Nunca reverter para `M === mIdx`.
- **VA & VR:** Dezembro/2026 tem VA excepcional de `R$ 4.100,00`; Janeiro/2027+ é `R$ 2.050,00` VA + `dias úteis × R$ 65,00` VR + **sobra real restante** do ciclo anterior.
- **Sync ao abrir:** se URL + Token estiverem configurados, sempre puxar automaticamente da planilha ao abrir sem perguntar nem enviar o usuário para Backup.
- **App Fisio da Scarlet (`matheus-app-fisioterapia`):** integração estritamente somente-leitura (`M−1 → M`); nunca alterar nada no app da Scarlet.
- **Segurança & Qualidade:** manter `/blindar`, `/ponytail`, zero `alert`/`confirm`/`onclick` inline e rodar `node --test tests/core.test.js` antes de qualquer `/subir`.
