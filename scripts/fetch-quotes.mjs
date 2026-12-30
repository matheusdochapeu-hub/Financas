#!/usr/bin/env node
/**
 * Finanças (Scarlet & Matheus) — Atualizador de Cotações (Google Finance + fallback)
 *
 * Roda via GitHub Actions (.github/workflows/quotes.yml) ou localmente:
 *   node scripts/fetch-quotes.mjs
 *
 * Ordem de fontes:
 * 1. Google Finance oficial via Google Apps Script da planilha (action=fetchQuotes -> =GOOGLEFINANCE(...)),
 *    quando os secrets FINANCAS_APPS_SCRIPT_URL e FINANCAS_APPS_SCRIPT_TOKEN estiverem configurados.
 * 2. Fallback público via Yahoo Finance v8 chart API para tickers B3 (.SA) ou globais.
 *
 * Saída: data/quotes.json (servido junto com o app no GitHub Pages).
 */

import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'data', 'quotes.json');
const APPS_SCRIPT_URL = (process.env.FINANCAS_APPS_SCRIPT_URL || '').trim();
const APPS_SCRIPT_TOKEN = (process.env.FINANCAS_APPS_SCRIPT_TOKEN || '').trim();
const INPUT_TICKERS = (process.env.QUOTES_TICKERS || '').trim();

const DEFAULT_B3_TICKERS = [
  'PETR4', 'VALE3', 'BBAS3', 'ITUB4', 'WEGE3',
  'MXRF11', 'HGLG11', 'XPML11', 'KNRI11', 'IVVB11', 'BOVA11'
];

const log = (...args) => console.log('[financas-quotes]', ...args);

function normalizeTicker(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9.:-]/g, '').slice(0, 20);
  return clean;
}

function inferTickerFromInv(inv) {
  if (!inv || typeof inv !== 'object') return '';
  if (inv.ticker) return normalizeTicker(inv.ticker);
  const m = String(inv.name || '').toUpperCase().match(/\b([A-Z]{4}\d{1,2}[A-Z]?)\b/);
  return m ? m[1] : '';
}

function round2(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

async function collectTickers() {
  const set = new Set();

  // 1) Tickers enviados manualmente pelo gatilho workflow_dispatch
  if (INPUT_TICKERS) {
    INPUT_TICKERS.split(/[,;\s]+/).forEach((t) => {
      const nt = normalizeTicker(t);
      if (nt) set.add(nt);
    });
  }

  // 2) Tickers reais da carteira no backup da planilha (quando secrets configurados)
  if (APPS_SCRIPT_URL && APPS_SCRIPT_TOKEN) {
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8', 'User-Agent': 'financas-quotes-bot' },
        body: JSON.stringify({ action: 'restore', token: APPS_SCRIPT_TOKEN })
      });
      if (res.ok) {
        const json = await res.json();
        const invs = json && json.payload && Array.isArray(json.payload.investments) ? json.payload.investments : [];
        invs.forEach((inv) => {
          const t = inferTickerFromInv(inv);
          if (t) set.add(t);
        });
      }
    } catch (err) {
      log('aviso ao ler carteira da planilha:', err.message);
    }
  }

  // 3) Preserva tickers já rastreados no data/quotes.json existente
  if (existsSync(OUT)) {
    try {
      const prev = JSON.parse(readFileSync(OUT, 'utf8'));
      const prevQuotes = (prev && prev.quotes && typeof prev.quotes === 'object') ? prev.quotes : {};
      Object.keys(prevQuotes).forEach((k) => {
        const nt = normalizeTicker(k);
        if (nt) set.add(nt);
      });
    } catch (_) {}
  }

  // 4) Garante lista base da B3 se ainda vazio
  if (!set.size) {
    DEFAULT_B3_TICKERS.forEach((t) => set.add(t));
  }

  return Array.from(set).slice(0, 40);
}

async function fetchFromGoogleFinanceViaAppsScript(tickers) {
  if (!APPS_SCRIPT_URL || !APPS_SCRIPT_TOKEN || !tickers.length) return {};
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8', 'User-Agent': 'financas-quotes-bot' },
      body: JSON.stringify({ action: 'fetchQuotes', token: APPS_SCRIPT_TOKEN, tickers })
    });
    if (!res.ok) return {};
    const data = await res.json();
    if (data && data.ok && data.quotes && typeof data.quotes === 'object') {
      log('Google Finance via Apps Script OK:', Object.keys(data.quotes).length, 'tickers');
      return data.quotes;
    }
  } catch (err) {
    log('Google Finance via Apps Script indisponível:', err.message);
  }
  return {};
}

function toYahooSymbol(ticker) {
  if (ticker.includes(':')) {
    const [ex, sym] = ticker.split(':');
    if (ex === 'BVMF') return `${sym}.SA`;
    if (ex === 'CURRENCY' && sym.endsWith('BRL')) return `${sym.slice(0, -3)}-BRL`;
    return sym;
  }
  if (/^(BTC|ETH|SOL|BNB|XRP|ADA|DOGE|USDT|USDC|LTC|MATIC)$/.test(ticker)) return `${ticker}-BRL`;
  if (/^[A-Z]{4}\d{1,2}[A-Z]?$/.test(ticker)) return `${ticker}.SA`;
  return ticker;
}

async function fetchFromYahooFallback(ticker) {
  const sym = toYahooSymbol(ticker);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=5d&interval=1d&includePrePost=false`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const result = json && json.chart && json.chart.result && json.chart.result[0];
  const meta = result && result.meta;
  if (!meta || !Number.isFinite(Number(meta.regularMarketPrice))) {
    throw new Error('sem cotação');
  }
  const price = round2(meta.regularMarketPrice);
  const prevClose = round2(meta.chartPreviousClose ?? meta.previousClose);
  const changePct = prevClose && prevClose > 0 ? round2(((price - prevClose) / prevClose) * 100) : 0;
  return {
    ticker,
    ok: true,
    price,
    prevClose,
    changePct,
    currency: meta.currency || 'BRL',
    updatedAt: meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date().toISOString(),
    source: 'GitHub Actions (B3/Mercado)'
  };
}

async function main() {
  const tickers = await collectTickers();
  log('tickers alvo:', tickers.join(', '));

  const quotes = {};
  const gfQuotes = await fetchFromGoogleFinanceViaAppsScript(tickers);

  for (const t of tickers) {
    const gf = gfQuotes[t];
    if (gf && gf.ok && Number.isFinite(Number(gf.price)) && Number(gf.price) > 0) {
      quotes[t] = {
        ticker: t,
        ok: true,
        price: round2(gf.price),
        prevClose: round2(gf.prevClose),
        changePct: round2(gf.changePct) ?? 0,
        currency: gf.currency || 'BRL',
        updatedAt: gf.updatedAt || new Date().toISOString(),
        source: 'Google Finance (GitHub Actions)'
      };
      log('ok (Google Finance)', t, quotes[t].price);
      continue;
    }

    try {
      quotes[t] = await fetchFromYahooFallback(t);
      log('ok (fallback)', t, quotes[t].price);
    } catch (err) {
      log('falhou', t, err.message);
    }
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    count: Object.keys(quotes).length,
    quotes
  };

  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  log('salvo em', OUT, `(${payload.count} cotações)`);
}

main().catch((err) => {
  console.error('[financas-quotes] erro fatal:', err);
  process.exit(1);
});
