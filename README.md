# Finanças — Scarlet & Matheus

PWA minimalista para controle financeiro pessoal e do casal (Scarlet e Matheus), construído em HTML, CSS, JavaScript puro e gráficos em SVG.

## Funcionalidades
- **Início:** saudação dinâmica, seletor de pessoa (`Todos`, `Matheus`, `Scarlet`), seletor de ano e 12 meses visíveis sem rolagem, destaque de **Livre para gastar** e valor diário restante, 4 cartões de resumo, gráfico de rosca SVG por categoria, próximas contas e últimos lançamentos.
- **Extrato:** lista cronológica do mês com filtro de receitas/despesas, forma de pagamento (`Débito`, `PIX`, `Dinheiro`, `Cartão Crédito`, `Outro`), tag de categorização inteligente, edição, exclusão com **Desfazer**.
- **Orçamento:** limite mensal por categoria propagado para os meses seguintes com alertas de 85% e acima do limite.
- **Metas:** aportes/retiradas, plano diário/semanal/mensal, ritmo atual (90 dias / mín. 30 dias) e histórico editável.
- **Contas:** calendário mensal, lista pronta + personalizada, marcação pago/atrasado/a pagar com prompt de valor para contas variáveis e integração automática com lançamentos.
- **VA & VR:** ciclos do 4º dia útil (São Carlos/SP), rollover, histórico/encerramento de ciclo, leitor de QR Code NFC-e (`vendor/jsqr.min.js`), divisão em 2 formas e importação de notas/VA-VR do Maracaju.
- **Cartões & Categorização (`faturas.js`):** faturas mensais (com os 90 lançamentos históricos herdados do antigo app `Faturas`), parcelas finalizando (`🏁`), anotações por item/série, importação CSV/OFX, simulador À vista × Parcelado (`Cartão 1x`, `PIX/Dinheiro`, `Entrada + boletos`, VPL líquido, milhas), histórico com Compra Combinada e categorização universal (Cartão, Débito, PIX, Dinheiro e VA/VR) com gráficos SVG e regras customizáveis.
- **Atendimentos Fisio — Scarlet (`fisio.js`):** leitura somente-leitura do app da Scarlet (`action: get_data`, sem alterar o app dela) usando o motor M−1 → M+1 do antigo Matrix (ganhos de Dezembro exibidos como previsão em Janeiro, Janeiro em Fevereiro etc.), mantendo o lançamento real manual via botão `+ Lançar real`.
- **Lançamentos:** botão `+` sempre visível com suporte a valores brasileiros (`1.234,56`).
- **Backup:** salvamento automático no `localStorage`, exportação/importação em texto JSON validado com confirmação na página, importação do Maracaju e do Faturas (texto ou planilha) e sincronização opcional segura com Google Apps Script (`apps_script.gs`).

## Testes
```bash
node --test tests/core.test.js
```
