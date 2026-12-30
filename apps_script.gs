// Google Apps Script — Backup rápido, seguro e ponte SEFAZ NFC-e para Finanças (Scarlet & Matheus)
// Configure em: Configurações do projeto -> Propriedades do Script -> SHEETS_SECRET_TOKEN
// Se usar leitura automática de NFC-e, execute "autorizarNfce" uma vez no editor para conceder permissão externa.

const SHEET_NAME = 'Financas_Backup';
const MAX_PAYLOAD_CHARS = 900000;
const CHUNK_SIZE = 45000;
const RATE_LIMIT_MAX = 300;
const RATE_LIMIT_WINDOW_SEC = 300;
const PROP_UPDATED_AT = 'BACKUP_UPDATED_AT';
const PROP_HASH = 'BACKUP_HASH';
const PROP_SIZE = 'BACKUP_SIZE';
const PROP_CHUNKS = 'BACKUP_CHUNKS';

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function stripProto_(obj) {
  if (Array.isArray(obj)) return obj.map(stripProto_);
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    out[k] = stripProto_(obj[k]);
  }
  return out;
}

function checkRateLimit_() {
  const cache = CacheService.getScriptCache();
  const key = 'financas_rl_count';
  const count = Number(cache.get(key) || '0') + 1;
  cache.put(key, String(count), RATE_LIMIT_WINDOW_SEC);
  return count <= RATE_LIMIT_MAX;
}

function isAuthorized_(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('SHEETS_SECRET_TOKEN') || '';
  if (secret.length < 16 || typeof token !== 'string' || token.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) {
    diff |= secret.charCodeAt(i) ^ token.charCodeAt(i);
  }
  return diff === 0;
}

function isAllowedNfceUrl_(url) {
  let normalized = String(url || '').trim();
  if (/^http:\/\//i.test(normalized)) normalized = normalized.replace(/^http:\/\//i, 'https://');
  const m = normalized.match(/^https:\/\/([^\/?#]+)(?:[\/?#]|$)/i);
  if (!m) return false;
  const host = m[1].toLowerCase().replace(/:\d+$/, '');
  if (!host || host === 'localhost' || host === '127.0.0.1' || host.indexOf('@') !== -1) return false;
  return /(^|\.)gov\.br$/.test(host);
}

function fetchNfcePageHtml_(targetUrl) {
  let normalized = String(targetUrl || '').trim().replace(/\|/g, '%7C').replace(/ /g, '%20');
  if (!normalized) throw new Error('URL da NFC-e não fornecida.');
  if (/^http:\/\//i.test(normalized)) normalized = normalized.replace(/^http:\/\//i, 'https://');
  if (!isAllowedNfceUrl_(normalized)) throw new Error('Apenas URLs oficiais (.gov.br) são permitidas.');

  let currentUrl = normalized;
  let resp = null;
  for (let hop = 0; hop < 4; hop++) {
    resp = UrlFetchApp.fetch(currentUrl, {
      muteHttpExceptions: true,
      followRedirects: false,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36',
        Accept: 'text/html,application/xhtml+xml'
      }
    });
    const code = resp.getResponseCode();
    if (code >= 300 && code < 400) {
      const hs = resp.getHeaders() || {};
      let next = String(hs.Location || hs.location || '');
      if (!next) break;
      if (!/^https?:\/\//i.test(next)) {
        const bm = currentUrl.match(/^https:\/\/[^\/]+/i);
        if (!bm) break;
        next = bm[0] + (next.charAt(0) === '/' ? '' : '/') + next;
      }
      if (/^http:\/\//i.test(next)) next = next.replace(/^http:\/\//i, 'https://');
      if (!isAllowedNfceUrl_(next)) throw new Error('Redirecionamento não permitido.');
      currentUrl = next;
      continue;
    }
    break;
  }
  const finalCode = resp.getResponseCode();
  const text = resp.getContentText('UTF-8');
  if (finalCode >= 300) throw new Error('Falha HTTP ' + finalCode);
  return text;
}

function autorizarNfce() {
  const html = fetchNfcePageHtml_('https://www.gov.br');
  Logger.log('OK: ' + html.length);
  return 'OK';
}

function gerarToken() {
  const token = 'fin_' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  PropertiesService.getScriptProperties().setProperty('SHEETS_SECRET_TOKEN', token);
  Logger.log('SHEETS_SECRET_TOKEN configurado! Copie e cole no app Finanças: ' + token);
  return token;
}

function getBackupSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, 3).setValues([['updatedAt', 'chunkIndex', 'jsonChunk']]);
  }
  return sh;
}

function stableStringify_(value) {
  if (Array.isArray(value)) return '[' + value.map(stableStringify_).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map((k) => JSON.stringify(k) + ':' + stableStringify_(value[k])).join(',') + '}';
  }
  return JSON.stringify(value === undefined ? null : value);
}

function sha256Hex_(text) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const n = (bytes[i] + 256) % 256;
    out += (n < 16 ? '0' : '') + n.toString(16);
  }
  return out;
}

function readBackupSheet_(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow < 2) {
    return { jsonStr: '', updatedAt: '', hash: sha256Hex_(''), size: 0, chunks: 0, hasData: false };
  }
  const values = sh.getRange(2, 1, lastRow - 1, 3).getValues();
  const jsonStr = values.map((r) => String(r[2] || '').replace(/^J:/, '')).join('');
  const updatedAt = values[0] && values[0][0] ? String(values[0][0]) : '';
  let hash = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(PROP_HASH) && props.getProperty(PROP_CHUNKS) === String(values.length)) {
    hash = props.getProperty(PROP_HASH);
  } else {
    let canonical = jsonStr;
    try { canonical = stableStringify_(JSON.parse(jsonStr)); } catch (e) {}
    hash = sha256Hex_(canonical);
    props.setProperties({
      [PROP_HASH]: hash,
      [PROP_UPDATED_AT]: updatedAt,
      [PROP_SIZE]: String(jsonStr.length),
      [PROP_CHUNKS]: String(values.length)
    });
  }
  return { jsonStr, updatedAt, hash, size: jsonStr.length, chunks: values.length, hasData: jsonStr.length > 0 };
}

function getBackupMeta_() {
  const sh = getBackupSheet_();
  const props = PropertiesService.getScriptProperties();
  const updatedAtProp = props.getProperty(PROP_UPDATED_AT);
  const hashProp = props.getProperty(PROP_HASH);
  if (hashProp && props.getProperty(PROP_CHUNKS)) {
    return {
      updatedAt: updatedAtProp || '',
      hash: hashProp,
      size: Number(props.getProperty(PROP_SIZE) || '0'),
      chunks: Number(props.getProperty(PROP_CHUNKS) || '0'),
      hasData: Number(props.getProperty(PROP_SIZE) || '0') > 0
    };
  }
  const full = readBackupSheet_(sh);
  return { updatedAt: full.updatedAt, hash: full.hash, size: full.size, chunks: full.chunks, hasData: full.hasData };
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (params.action === 'fetchNfce') {
      if (!checkRateLimit_()) return jsonOut_({ ok: false, error: 'Muitas tentativas. Aguarde.' });
      if (!isAuthorized_(params.token)) return jsonOut_({ ok: false, error: 'Não autorizado.' });
      try {
        return jsonOut_({ ok: true, html: fetchNfcePageHtml_(params.url) });
      } catch (nfceErr) {
        Logger.log(nfceErr);
        return jsonOut_({ ok: false, error: 'Não foi possível buscar a NFC-e na SEFAZ.' });
      }
    }
    return jsonOut_({ ok: false, error: 'Use POST com token.' });
  } catch (err) {
    Logger.log(err);
    return jsonOut_({ ok: false, error: 'Erro interno ao processar a requisição.' });
  }
}

function doPost(e) {
  try {
    if (!checkRateLimit_()) return jsonOut_({ ok: false, error: 'Muitas tentativas. Aguarde.' });
    const rawBody = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
    if (!rawBody || rawBody.length > MAX_PAYLOAD_CHARS) {
      return jsonOut_({ ok: false, error: 'Requisição inválida ou excede o limite.' });
    }

    const body = stripProto_(JSON.parse(rawBody));
    if (!isAuthorized_(body.token)) {
      return jsonOut_({ ok: false, error: 'Não autorizado.' });
    }

    if (body.action === 'fetchNfce') {
      try {
        return jsonOut_({ ok: true, html: fetchNfcePageHtml_(body.url) });
      } catch (nfceErr) {
        Logger.log(nfceErr);
        return jsonOut_({ ok: false, error: 'Não foi possível buscar a NFC-e na SEFAZ.' });
      }
    }

    const sh = getBackupSheet_();

    if (body.action === 'manifest' || body.action === 'peek') {
      const meta = getBackupMeta_();
      return jsonOut_({ ok: true, updatedAt: meta.updatedAt, hash: meta.hash, size: meta.size, chunks: meta.chunks, hasData: meta.hasData });
    }

    if (body.action === 'backup') {
      if (body.expectedHash) {
        const current = getBackupMeta_();
        if (current.hasData && current.hash && current.hash !== String(body.expectedHash)) {
          return jsonOut_({ ok: false, conflict: true, updatedAt: current.updatedAt, hash: current.hash, error: 'A planilha foi atualizada em outro aparelho.' });
        }
      }
      const cleanPayload = stripProto_(body.payload || {});
      const jsonStr = JSON.stringify(cleanPayload);
      if (jsonStr.length > MAX_PAYLOAD_CHARS) {
        return jsonOut_({ ok: false, error: 'Backup excede tamanho máximo.' });
      }
      const nowIso = new Date().toISOString();
      const rows = [];
      for (let i = 0; i < jsonStr.length; i += CHUNK_SIZE) {
        rows.push([nowIso, rows.length, 'J:' + jsonStr.slice(i, i + CHUNK_SIZE)]);
      }
      sh.clearContents();
      sh.getRange(1, 1, 1, 3).setValues([['updatedAt', 'chunkIndex', 'jsonChunk']]);
      if (rows.length) sh.getRange(2, 1, rows.length, 3).setValues(rows);
      const hash = sha256Hex_(stableStringify_(cleanPayload));
      PropertiesService.getScriptProperties().setProperties({
        [PROP_UPDATED_AT]: nowIso,
        [PROP_HASH]: hash,
        [PROP_SIZE]: String(jsonStr.length),
        [PROP_CHUNKS]: String(rows.length)
      });
      return jsonOut_({ ok: true, updatedAt: nowIso, hash: hash, size: jsonStr.length });
    }

    if (body.action === 'restore') {
      const full = readBackupSheet_(sh);
      if (!full.hasData) return jsonOut_({ ok: true, payload: { version: 1, transactions: [] }, updatedAt: '', hash: full.hash });
      return jsonOut_({ ok: true, payload: stripProto_(JSON.parse(full.jsonStr)), updatedAt: full.updatedAt, hash: full.hash, size: full.size });
    }

    return jsonOut_({ ok: false, error: 'Ação desconhecida.' });
  } catch (err) {
    Logger.log(err);
    return jsonOut_({ ok: false, error: 'Erro interno ao processar backup.' });
  }
}
