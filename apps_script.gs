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
const PROP_LAST_ALERT_SENT = 'LAST_BILL_ALERT_KEY';
const PROP_ALERT_EMAILS = 'BILL_ALERT_EMAILS';
const PROP_MATHEUS_EMAIL = 'MATHEUS_ALERT_EMAIL';
const PROP_SCARLET_EMAIL = 'SCARLET_ALERT_EMAIL';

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

function resolveRelativeUrl_(baseUrl, location) {
  const loc = String(location || '').trim();
  if (!loc) return '';
  if (/^https?:\/\//i.test(loc)) return loc;
  const m = String(baseUrl || '').match(/^(https?:\/\/[^\/?#]+)([^?#]*)/i);
  if (!m) return '';
  const origin = m[1];
  const basePath = m[2] || '/';
  if (loc.indexOf('//') === 0) return 'https:' + loc;
  if (loc.charAt(0) === '/') return origin + loc;
  const lastSlash = basePath.lastIndexOf('/');
  const baseDir = lastSlash >= 0 ? basePath.slice(0, lastSlash + 1) : '/';
  const rawJoined = baseDir + loc;
  const qIdx = rawJoined.indexOf('?');
  const hIdx = rawJoined.indexOf('#');
  let splitIdx = -1;
  if (qIdx !== -1 && hIdx !== -1) splitIdx = Math.min(qIdx, hIdx);
  else if (qIdx !== -1) splitIdx = qIdx;
  else if (hIdx !== -1) splitIdx = hIdx;
  const pathPart = splitIdx === -1 ? rawJoined : rawJoined.slice(0, splitIdx);
  const tailPart = splitIdx === -1 ? '' : rawJoined.slice(splitIdx);
  const segments = pathPart.split('/');
  const resolved = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (resolved.length) resolved.pop();
    } else {
      resolved.push(seg);
    }
  }
  const trailingSlash = pathPart.endsWith('/') && resolved.length ? '/' : '';
  return origin + '/' + resolved.join('/') + trailingSlash + tailPart;
}

function extractSetCookies_(headersObj, cookieJar) {
  if (!headersObj || typeof headersObj !== 'object') return;
  const keys = Object.keys(headersObj);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() !== 'set-cookie') continue;
    const raw = headersObj[keys[i]];
    const list = Array.isArray(raw) ? raw : [raw];
    for (let j = 0; j < list.length; j++) {
      const pair = String(list[j] || '').split(';')[0].trim();
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const name = pair.slice(0, eq).trim();
        const val = pair.slice(eq + 1).trim();
        if (name) cookieJar[name] = val;
      }
    }
  }
}

function buildCookieHeader_(cookieJar) {
  const keys = Object.keys(cookieJar || {});
  if (!keys.length) return '';
  return keys.map(function (k) { return k + '=' + cookieJar[k]; }).join('; ');
}

function isCaptchaHtml_(html) {
  const s = String(html || '');
  if (!s) return false;
  if (/txtTit|Item\s*\+\s*\d+|tabResult|totalNumb\s+txtMax/i.test(s)) return false;
  return /g-recaptcha|h-captcha|cf-turnstile|recaptcha\/api|challenges\.cloudflare|n[ãa]o\s+sou\s+um\s+rob[ôo]|digite\s+os\s+caracteres\s+da\s+imagem/i.test(s);
}

function normalizeNfceRequestUrl_(rawUrl) {
  let normalized = String(rawUrl || '')
    .replace(/[\r\n\t]+/g, '')
    .replace(/&amp;/gi, '&')
    .trim();
  if (!normalized) return '';
  // Evita dupla codificação de %7C, mas codifica pipes crus e espaços
  normalized = normalized.replace(/\|/g, '%7C').replace(/ /g, '%20');
  if (/^http:\/\//i.test(normalized)) normalized = normalized.replace(/^http:\/\//i, 'https://');
  return normalized;
}

function fetchNfcePageHtml_(targetUrl) {
  const normalized = normalizeNfceRequestUrl_(targetUrl);
  if (!normalized) throw new Error('URL da NFC-e não fornecida.');
  if (!isAllowedNfceUrl_(normalized)) throw new Error('Apenas URLs oficiais (.gov.br) são permitidas.');

  let currentUrl = normalized;
  let resp = null;
  let prevUrl = '';
  const cookieJar = {};

  const doFetch = function (urlToFetch, headers, allowInsecureSsl) {
    const opts = {
      muteHttpExceptions: true,
      followRedirects: false,
      headers: headers
    };
    if (allowInsecureSsl) opts.validateHttpsCertificates = false;
    return UrlFetchApp.fetch(urlToFetch, opts);
  };

  for (let hop = 0; hop < 6; hop++) {
    const reqHeaders = {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      'Cache-Control': 'no-cache'
    };
    const cookieStr = buildCookieHeader_(cookieJar);
    if (cookieStr) reqHeaders.Cookie = cookieStr;
    if (prevUrl) reqHeaders.Referer = prevUrl;

    try {
      resp = doFetch(currentUrl, reqHeaders, false);
    } catch (fetchErr) {
      const msg = String(fetchErr && fetchErr.message ? fetchErr.message : fetchErr);
      if (/certificate|ssl|handshake|pkix|tls/i.test(msg)) {
        // Portais SEFAZ estaduais frequentemente usam cadeia ICP-Brasil não presente no truststore padrão da JVM
        resp = doFetch(currentUrl, reqHeaders, true);
      } else {
        throw fetchErr;
      }
    }

    const allHeaders = (typeof resp.getAllHeaders === 'function' ? resp.getAllHeaders() : resp.getHeaders()) || {};
    extractSetCookies_(allHeaders, cookieJar);

    const code = resp.getResponseCode();
    if (code >= 300 && code < 400) {
      const rawLoc = allHeaders.Location || allHeaders.location || '';
      const locStr = Array.isArray(rawLoc) ? String(rawLoc[0] || '') : String(rawLoc || '');
      if (!locStr) break;
      let next = resolveRelativeUrl_(currentUrl, locStr);
      if (!next) break;
      if (/^http:\/\//i.test(next)) next = next.replace(/^http:\/\//i, 'https://');
      next = next.replace(/\|/g, '%7C').replace(/ /g, '%20');
      if (!isAllowedNfceUrl_(next)) throw new Error('Redirecionamento não permitido.');
      prevUrl = currentUrl;
      currentUrl = next;
      continue;
    }
    break;
  }

  const finalCode = resp.getResponseCode();
  const finalHeaders = resp.getHeaders() || {};
  const contentType = String(finalHeaders['Content-Type'] || finalHeaders['content-type'] || '');
  const charsetMatch = contentType.match(/charset=([a-zA-Z0-9._-]+)/i);
  const charset = charsetMatch ? charsetMatch[1].toUpperCase() : 'UTF-8';
  let text = '';
  try {
    text = resp.getContentText(charset);
  } catch (encErr) {
    text = resp.getContentText('UTF-8');
  }
  if (finalCode >= 300) throw new Error('SEFAZ_HTTP_' + finalCode);
  if (isCaptchaHtml_(text)) throw new Error('SEFAZ_CAPTCHA');
  return text;
}

function classifyNfceError_(err) {
  const msg = String(err && err.message ? err.message : err || '');
  if (/SEFAZ_CAPTCHA/i.test(msg)) {
    return {
      code: 'SEFAZ_CAPTCHA',
      error: 'A SEFAZ pediu verificação humana (CAPTCHA). Abra a nota na SEFAZ, copie os dados e toque em Colar da SEFAZ.'
    };
  }
  if (/permission|script\.external_request|não tem permissão|permiss[aã]o/i.test(msg)) {
    return {
      code: 'SEFAZ_AUTH_REQUIRED',
      error: 'Apps Script sem permissão externa. Execute a função autorizarNfce uma vez no editor do Apps Script.'
    };
  }
  const httpM = msg.match(/SEFAZ_HTTP_(\d{3})/);
  if (httpM) {
    return {
      code: 'SEFAZ_HTTP_' + httpM[1],
      error: 'A SEFAZ respondeu com erro HTTP ' + httpM[1] + '.'
    };
  }
  if (/timed?\s*out|timeout|tempo/i.test(msg)) {
    return {
      code: 'SEFAZ_TIMEOUT',
      error: 'A SEFAZ demorou demais para responder (timeout).'
    };
  }
  if (/apenas urls oficiais|redirecionamento não permitido/i.test(msg)) {
    return {
      code: 'SEFAZ_INVALID_URL',
      error: msg
    };
  }
  return {
    code: 'SEFAZ_FETCH_FAILED',
    error: 'Não foi possível buscar a NFC-e na SEFAZ.'
  };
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

function escapeHtml_(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail_(email) {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(email || '').trim());
}

function formatBRLCents_(cents) {
  var val = Math.round(Number(cents) || 0) / 100;
  var fixed = Math.abs(val).toFixed(2).split('.');
  var intPart = fixed[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (val < 0 ? '-' : '') + 'R$ ' + intPart + ',' + fixed[1];
}

function formatDateBr_(iso) {
  var p = String(iso || '').split('-');
  return p.length === 3 ? (p[2] + '/' + p[1] + '/' + p[0]) : iso;
}

function resolveBillForMonth_(bill, monthKey) {
  if (!bill || typeof bill !== 'object') return bill;
  var revMap = bill.revisions;
  if (!revMap || typeof revMap !== 'object') return bill;
  var keys = Object.keys(revMap).filter(function (k) { return /^\d{4}-\d{2}$/.test(k) && (!monthKey || k <= monthKey); }).sort();
  if (!keys.length) return bill;
  var patch = revMap[keys[keys.length - 1]];
  if (!patch || typeof patch !== 'object') return bill;
  var merged = {};
  Object.keys(bill).forEach(function (k) { merged[k] = bill[k]; });
  Object.keys(patch).forEach(function (k) { merged[k] = patch[k]; });
  return merged;
}

function localDateISO_(dt) {
  var y = dt.getFullYear();
  var m = dt.getMonth() + 1;
  var d = dt.getDate();
  return y + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d);
}

function getEasterDate_(year) {
  var a = year % 19;
  var b = Math.floor(year / 100);
  var c = year % 100;
  var d = Math.floor(b / 4);
  var e = b % 4;
  var f = Math.floor((b + 8) / 25);
  var g = Math.floor((b - f + 1) / 3);
  var h = (19 * a + b - d - g + 15) % 30;
  var i = Math.floor(c / 4);
  var k = c % 4;
  var l = (32 + 2 * e + 2 * i - h - k) % 7;
  var m = Math.floor((a + 11 * h + 22 * l) / 451);
  var month = Math.floor((h + l - 7 * m + 114) / 31);
  var day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function getNationalBankingHolidays_(year) {
  var map = {};
  var pad = function (n) { return n < 10 ? '0' + n : String(n); };
  var add = function (m, d) { map[year + '-' + pad(m) + '-' + pad(d)] = true; };
  add(1, 1); add(4, 21); add(5, 1); add(9, 7); add(10, 12);
  add(11, 2); add(11, 15); add(11, 20); add(12, 25);
  var easter = getEasterDate_(year);
  [-47, -2, 60].forEach(function (off) {
    var dt = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + off);
    map[localDateISO_(dt)] = true;
  });
  return map;
}

function resolveBillDueISO_(bill, year, monthIdx) {
  var rule = bill && bill.dueRule === 'business_day' ? 'business_day' : 'fixed';
  var daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  if (rule === 'business_day') {
    var targetN = Math.max(1, Math.min(23, Math.floor(Number(bill.dueDay) || 1)));
    var holidays = getNationalBankingHolidays_(year);
    var count = 0;
    var lastISO = localDateISO_(new Date(year, monthIdx, 1));
    for (var d = 1; d <= daysInMonth; d++) {
      var dt = new Date(year, monthIdx, d);
      var dow = dt.getDay();
      var iso = localDateISO_(dt);
      if (dow !== 0 && dow !== 6 && !holidays[iso]) {
        count++;
        lastISO = iso;
        if (count === targetN) return iso;
      }
    }
    return lastISO;
  }
  var clamped = Math.max(1, Math.min(daysInMonth, Math.floor(Number(bill.dueDay) || 1)));
  var dtFixed = new Date(year, monthIdx, clamped);
  var dowFixed = dtFixed.getDay();
  if (dowFixed === 6) dtFixed.setDate(dtFixed.getDate() - 1);
  else if (dowFixed === 0) dtFixed.setDate(dtFixed.getDate() - 2);
  return localDateISO_(dtFixed);
}

function collectDueBillsForEmail_(payload, nowDate) {
  var tz = Session.getScriptTimeZone() || 'America/Sao_Paulo';
  var today = nowDate || new Date();
  var tomorrow = new Date(today.getTime() + 86400000);
  var lookAhead = new Date(tomorrow.getTime() + 3 * 86400000);
  var todayISO = Utilities.formatDate(today, tz, 'yyyy-MM-dd');
  var tomorrowISO = Utilities.formatDate(tomorrow, tz, 'yyyy-MM-dd');
  var months = [];
  var addMk = function (mk) { if (months.indexOf(mk) === -1) months.push(mk); };
  addMk(todayISO.slice(0, 7));
  addMk(tomorrowISO.slice(0, 7));
  addMk(Utilities.formatDate(lookAhead, tz, 'yyyy-MM-dd').slice(0, 7));

  var bills = Array.isArray(payload && payload.bills) ? payload.bills : [];
  var payments = (payload && payload.billPayments) || {};
  var dueTomorrow = [];
  var dueToday = [];
  var overdue = [];
  var seen = {};

  for (var m = 0; m < months.length; m++) {
    var mk = months[m];
    var y = Number(mk.slice(0, 4));
    var mo = Number(mk.slice(5, 7));
    var paidMap = payments[mk] || {};

    for (var i = 0; i < bills.length; i++) {
      var b = bills[i];
      if (!b || b.active === false || paidMap[b.id]) continue;
      var isRecurring = b.recurring !== false;
      if (b.startMonth) {
        if (!isRecurring && mk !== b.startMonth) continue;
        if (mk < b.startMonth) continue;
      }
      if (isRecurring && b.endMonth && mk > b.endMonth) continue;
      var resolved = resolveBillForMonth_(b, mk);
      if (resolved.type === 'income') continue;
      var dueISO = resolveBillDueISO_(resolved, y, mo - 1);
      var key = b.id + '|' + dueISO;
      if (seen[key]) continue;
      seen[key] = true;
      var entry = {
        id: b.id,
        name: String(resolved.name || 'Conta'),
        amountCents: Number(resolved.amountCents) || 0,
        owner: resolved.owner || 'casal',
        dueISO: dueISO
      };
      if (dueISO === tomorrowISO) dueTomorrow.push(entry);
      else if (dueISO === todayISO) dueToday.push(entry);
      else if (dueISO < todayISO) overdue.push(entry);
    }
  }
  return { todayISO: todayISO, tomorrowISO: tomorrowISO, dueTomorrow: dueTomorrow, dueToday: dueToday, overdue: overdue };
}

function cleanEmailAddr_(raw) {
  var em = String(raw || '').trim().toLowerCase();
  return isValidEmail_(em) ? em : '';
}

function resolveAlertPlans_(payload, overrideCfg) {
  var props = PropertiesService.getScriptProperties();
  var baseCfg = (payload && payload.billAlerts && typeof payload.billAlerts === 'object') ? payload.billAlerts : {};
  var cfg = {};
  Object.keys(baseCfg).forEach(function (k) { cfg[k] = baseCfg[k]; });
  var overrideExtras = [];
  if (Array.isArray(overrideCfg)) {
    overrideExtras = overrideCfg;
  } else if (overrideCfg && typeof overrideCfg === 'object') {
    Object.keys(overrideCfg).forEach(function (k) { cfg[k] = overrideCfg[k]; });
  }

  var allScope = [];
  var scarletOwn = [];
  var seenAll = {};
  var seenScarlet = {};
  var addAll = function (raw) {
    var em = cleanEmailAddr_(raw);
    if (!em || seenAll[em]) return;
    seenAll[em] = true;
    allScope.push(em);
  };
  var addScarletOwn = function (raw) {
    var em = cleanEmailAddr_(raw);
    if (!em || seenAll[em] || seenScarlet[em]) return;
    seenScarlet[em] = true;
    scarletOwn.push(em);
  };

  // Matheus (padrão: ativo; usa matheusEmail, propriedade MATHEUS_ALERT_EMAIL ou conta Google dona da planilha)
  if (cfg.matheusEnabled !== false) {
    var matheusEm = cleanEmailAddr_(cfg.matheusEmail) || cleanEmailAddr_(props.getProperty(PROP_MATHEUS_EMAIL));
    if (!matheusEm) {
      try {
        matheusEm = cleanEmailAddr_(Session.getEffectiveUser().getEmail());
      } catch (e) {}
    }
    if (matheusEm) addAll(matheusEm);
  }

  // Scarlet (usa scarletEmail do app ou propriedade SCARLET_ALERT_EMAIL)
  if (cfg.scarletEnabled !== false) {
    var scarletEm = cleanEmailAddr_(cfg.scarletEmail) || cleanEmailAddr_(props.getProperty(PROP_SCARLET_EMAIL));
    if (scarletEm) {
      if (cfg.scarletScope === 'own_and_casal') addScarletOwn(scarletEm);
      else addAll(scarletEm);
    }
  }

  // E-mails extras do app, do teste legado e da propriedade BILL_ALERT_EMAILS
  var extraCandidates = [];
  if (Array.isArray(cfg.emails)) extraCandidates = extraCandidates.concat(cfg.emails);
  if (overrideExtras.length) extraCandidates = extraCandidates.concat(overrideExtras);
  var propRaw = props.getProperty(PROP_ALERT_EMAILS) || '';
  if (propRaw) extraCandidates = extraCandidates.concat(propRaw.split(/[,;\s]+/));
  for (var i = 0; i < extraCandidates.length; i++) {
    addAll(extraCandidates[i]);
    if (allScope.length >= 10) break;
  }

  // Remove de scarletOwn quem já recebeu no grupo allScope
  scarletOwn = scarletOwn.filter(function (em) { return !seenAll[em]; });

  return {
    allScopeEmails: allScope.slice(0, 10),
    scarletOwnEmails: scarletOwn.slice(0, 5),
    allRecipients: allScope.concat(scarletOwn).slice(0, 12)
  };
}

function filterBillsByScope_(res, scope) {
  if (scope !== 'own_and_casal') return res;
  var keep = function (it) {
    var ow = String(it && it.owner || 'casal').toLowerCase();
    return ow === 'casal' || ow === 'scarlet';
  };
  return {
    todayISO: res.todayISO,
    tomorrowISO: res.tomorrowISO,
    dueTomorrow: res.dueTomorrow.filter(keep),
    dueToday: res.dueToday.filter(keep),
    overdue: res.overdue.filter(keep)
  };
}

function buildBillAlertEmailContent_(res, scopeLabel) {
  var ownerMap = { casal: 'Casal', matheus: 'Matheus', scarlet: 'Scarlet' };
  var totalCount = res.dueTomorrow.length + res.dueToday.length + res.overdue.length;
  var formatSectionText = function (title, items) {
    if (!items.length) return '';
    return title + ':\n' + items.map(function (it) {
      return '- ' + it.name + ' (' + (ownerMap[it.owner] || 'Casal') + ') · Vencimento: ' + formatDateBr_(it.dueISO) + ' · ' + formatBRLCents_(it.amountCents);
    }).join('\n') + '\n\n';
  };
  var formatSectionHtml = function (title, items, color) {
    if (!items.length) return '';
    return '<h3 style="margin:14px 0 6px;color:' + color + ';font-size:15px;">' + escapeHtml_(title) + '</h3><ul style="padding-left:18px;margin:0 0 10px;">' +
      items.map(function (it) {
        return '<li style="margin:4px 0;"><strong>' + escapeHtml_(it.name) + '</strong> (' + escapeHtml_(ownerMap[it.owner] || 'Casal') + ') · Vence em ' + escapeHtml_(formatDateBr_(it.dueISO)) + ' · <strong>' + escapeHtml_(formatBRLCents_(it.amountCents)) + '</strong></li>';
      }).join('') + '</ul>';
  };

  var prefix = scopeLabel ? '[Finanças · ' + scopeLabel + '] ' : '[Finanças] ';
  var subject = totalCount === 0
    ? prefix + 'Teste de alertas de vencimento configurado'
    : (res.dueTomorrow.length
      ? prefix + res.dueTomorrow.length + (res.dueTomorrow.length === 1 ? ' conta vence amanhã (' + formatDateBr_(res.tomorrowISO) + ')' : ' contas vencem amanhã (' + formatDateBr_(res.tomorrowISO) + ')')
      : prefix + 'Lembrete de contas a pagar (' + formatDateBr_(res.todayISO) + ')');

  var bodyText = totalCount === 0
    ? 'Teste concluído! Os avisos de contas do app Finanças (Scarlet e Matheus) estão conectados ao seu e-mail.\nQuando alguma conta estiver a 1 dia do vencimento, você receberá este lembrete automaticamente.'
    : (formatSectionText('Vencem amanhã (' + formatDateBr_(res.tomorrowISO) + ')', res.dueTomorrow) +
       formatSectionText('Vencem hoje (' + formatDateBr_(res.todayISO) + ')', res.dueToday) +
       formatSectionText('Em atraso', res.overdue) +
       'Acesse o app Finanças para conferir ou marcar como paga: https://matheusdochapeu-hub.github.io/Financas/');

  var bodyHtml = '<div style="font-family:Arial,sans-serif;color:#2D201A;max-width:560px;">' +
    '<h2 style="margin:0 0 8px;color:#A64526;">Finanças · Scarlet &amp; Matheus</h2>' +
    (scopeLabel ? '<p style="margin:0 0 10px;color:#6E5A4F;font-size:13px;">Resumo: ' + escapeHtml_(scopeLabel) + '</p>' : '') +
    (totalCount === 0
      ? '<p>Teste concluído! Seu aviso automático por e-mail está funcionando. Quando alguma conta estiver a <strong>1 dia do vencimento</strong>, enviaremos um resumo automático.</p>'
      : (formatSectionHtml('Vencem amanhã (' + formatDateBr_(res.tomorrowISO) + ')', res.dueTomorrow, '#B45309') +
         formatSectionHtml('Vencem hoje (' + formatDateBr_(res.todayISO) + ')', res.dueToday, '#B91C1C') +
         formatSectionHtml('Em atraso', res.overdue, '#991B1B'))) +
    '<p style="margin-top:16px;"><a href="https://matheusdochapeu-hub.github.io/Financas/" style="background:#A64526;color:#fff;padding:10px 14px;border-radius:8px;text-decoration:none;font-weight:bold;">Abrir app Finanças</a></p>' +
    '</div>';

  return { subject: subject, bodyText: bodyText, bodyHtml: bodyHtml, totalCount: totalCount };
}

function sendBillAlerts_(forceSend, overrideCfg) {
  var sh = getBackupSheet_();
  var full = readBackupSheet_(sh);
  if (!full.hasData) return { ok: false, error: 'Ainda não há backup salvo na planilha.' };
  var payload = stripProto_(JSON.parse(full.jsonStr));
  var alertsCfg = (payload && payload.billAlerts) || {};
  if (!forceSend && alertsCfg.emailEnabled === false) {
    return { ok: true, skipped: true, reason: 'email_disabled' };
  }
  var plans = resolveAlertPlans_(payload, overrideCfg);
  if (!plans.allRecipients.length) {
    return { ok: false, error: 'Nenhum e-mail válido configurado para alertas.' };
  }

  var allRes = collectDueBillsForEmail_(payload, new Date());
  var groups = [];
  if (plans.allScopeEmails.length) {
    groups.push({ recipients: plans.allScopeEmails, res: allRes, scopeLabel: '' });
  }
  if (plans.scarletOwnEmails.length) {
    groups.push({ recipients: plans.scarletOwnEmails, res: filterBillsByScope_(allRes, 'own_and_casal'), scopeLabel: 'Casal e Scarlet' });
  }

  var toSend = [];
  for (var g = 0; g < groups.length; g++) {
    var grp = groups[g];
    var cnt = grp.res.dueTomorrow.length + grp.res.dueToday.length + grp.res.overdue.length;
    if (forceSend || cnt > 0) toSend.push(grp);
  }
  if (!toSend.length) {
    return { ok: true, skipped: true, reason: 'no_due_bills' };
  }

  var dedupeParts = toSend.map(function (grp) {
    return grp.recipients.join(',') + '#' +
      grp.res.dueTomorrow.map(function (b) { return b.id; }).join(',') + '|' +
      grp.res.dueToday.map(function (b) { return b.id; }).join(',');
  });
  var dedupeKey = allRes.todayISO + '::' + dedupeParts.join(';');
  var props = PropertiesService.getScriptProperties();
  if (!forceSend && props.getProperty(PROP_LAST_ALERT_SENT) === dedupeKey) {
    return { ok: true, skipped: true, reason: 'already_sent_today' };
  }

  var sentTo = [];
  for (var s = 0; s < toSend.length; s++) {
    var batch = toSend[s];
    var content = buildBillAlertEmailContent_(batch.res, batch.scopeLabel);
    MailApp.sendEmail({
      to: batch.recipients.join(','),
      subject: content.subject,
      body: content.bodyText,
      htmlBody: content.bodyHtml
    });
    sentTo = sentTo.concat(batch.recipients);
  }

  if (!forceSend) props.setProperty(PROP_LAST_ALERT_SENT, dedupeKey);
  return {
    ok: true,
    sentTo: sentTo,
    dueTomorrowCount: allRes.dueTomorrow.length,
    dueTodayCount: allRes.dueToday.length,
    overdueCount: allRes.overdue.length
  };
}

function configurarEmailsAlertas(emailMatheus, emailScarlet) {
  var props = PropertiesService.getScriptProperties();
  var m = cleanEmailAddr_(emailMatheus);
  var s = cleanEmailAddr_(emailScarlet);
  if (m) props.setProperty(PROP_MATHEUS_EMAIL, m);
  if (s) props.setProperty(PROP_SCARLET_EMAIL, s);
  Logger.log('E-mails configurados! Matheus: ' + (m || '(conta padrão)') + ' | Scarlet: ' + (s || '(não informado)'));
  return { ok: true, matheus: m, scarlet: s };
}

function verificarContasEVencimentos() {
  return sendBillAlerts_(false);
}

function ativarAlertasDiarios() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'verificarContasEVencimentos') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('verificarContasEVencimentos')
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .inTimezone('America/Sao_Paulo')
    .create();
  MailApp.getRemainingDailyQuota();
  Logger.log('Gatilho diário às 08h ativado para verificarContasEVencimentos!');
  return 'OK';
}

function toGoogleFinanceSymbol_(ticker) {
  var t = String(ticker || '').trim().toUpperCase().replace(/[^A-Z0-9.:-]/g, '');
  if (!t) return '';
  if (t.indexOf(':') !== -1) return t;
  if (/^[A-Z]{2,6}-BRL$/.test(t)) return 'CURRENCY:' + t.replace('-', '');
  if (/^(BTC|ETH|SOL|BNB|XRP|ADA|DOGE|USDT|USDC|LTC|MATIC)$/.test(t)) return 'CURRENCY:' + t + 'BRL';
  if (/^[A-Z]{4}\d{1,2}[A-Z]?$/.test(t)) return 'BVMF:' + t;
  return t;
}

function fetchGoogleFinanceQuotes_(rawTickers) {
  var list = Array.isArray(rawTickers) ? rawTickers : [];
  var clean = [];
  var seen = {};
  for (var i = 0; i < list.length && clean.length < 30; i++) {
    var t = String(list[i] || '').trim().toUpperCase().replace(/[^A-Z0-9.:-]/g, '').slice(0, 20);
    if (!t || seen[t]) continue;
    seen[t] = true;
    clean.push(t);
  }
  if (!clean.length) return { ok: false, error: 'Nenhum ticker informado.' };

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shName = '_Cotacoes_GF';
  var sh = ss.getSheetByName(shName);
  if (!sh) {
    sh = ss.insertSheet(shName);
    try { sh.hideSheet(); } catch (e) {}
  }

  var rows = [['Ticker', 'Symbol', 'Price', 'PrevClose', 'ChangePct']];
  for (var j = 0; j < clean.length; j++) {
    var sym = toGoogleFinanceSymbol_(clean[j]);
    var safeSym = sym.replace(/"/g, '');
    rows.push([
      clean[j],
      sym,
      '=IFERROR(GOOGLEFINANCE("' + safeSym + '","price"),"")',
      '=IFERROR(GOOGLEFINANCE("' + safeSym + '","closeyest"),"")',
      '=IFERROR(GOOGLEFINANCE("' + safeSym + '","changepct"),"")'
    ]);
  }
  sh.clearContents();
  sh.getRange(1, 1, rows.length, 5).setValues(rows);
  SpreadsheetApp.flush();

  var values = sh.getRange(2, 1, clean.length, 5).getValues();
  var needsWait = values.some(function (r) {
    return r[2] === '' || String(r[2]).indexOf('Loading') !== -1 || String(r[2]).indexOf('#N/A') !== -1;
  });
  if (needsWait) {
    Utilities.sleep(1800);
    SpreadsheetApp.flush();
    values = sh.getRange(2, 1, clean.length, 5).getValues();
  }

  var quotes = {};
  var nowIso = new Date().toISOString();
  for (var k = 0; k < values.length; k++) {
    var tk = String(values[k][0] || '');
    var symOut = String(values[k][1] || '');
    var price = Number(values[k][2]);
    var prev = Number(values[k][3]);
    var chg = Number(values[k][4]);
    if (isFinite(price) && price > 0) {
      var rPrice = Math.round(price * 100) / 100;
      var rPrev = isFinite(prev) && prev > 0 ? Math.round(prev * 100) / 100 : null;
      var rChg = isFinite(chg)
        ? Math.round(chg * 100) / 100
        : (rPrev ? Math.round(((rPrice - rPrev) / rPrev) * 10000) / 100 : 0);
      quotes[tk] = {
        ticker: tk,
        symbol: symOut,
        ok: true,
        price: rPrice,
        prevClose: rPrev,
        changePct: rChg,
        currency: symOut.indexOf('BVMF:') === 0 || symOut.indexOf('BRL') !== -1 ? 'BRL' : 'USD',
        updatedAt: nowIso,
        source: 'Google Finance'
      };
    } else {
      quotes[tk] = { ticker: tk, symbol: symOut, ok: false, error: 'Cotação indisponível no Google Finance.' };
    }
  }
  return { ok: true, source: 'Google Finance', updatedAt: nowIso, quotes: quotes };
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
        const info = classifyNfceError_(nfceErr);
        return jsonOut_({ ok: false, code: info.code, error: info.error });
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
        const info = classifyNfceError_(nfceErr);
        return jsonOut_({ ok: false, code: info.code, error: info.error });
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

    if (body.action === 'fetchQuotes') {
      const qRes = fetchGoogleFinanceQuotes_(body.tickers);
      return jsonOut_(qRes);
    }

    if (body.action === 'sendBillAlertTest') {
      const overrideCfg = (body.billAlerts && typeof body.billAlerts === 'object')
        ? body.billAlerts
        : (Array.isArray(body.emails) ? body.emails : []);
      const testRes = sendBillAlerts_(true, overrideCfg);
      return jsonOut_(testRes);
    }

    return jsonOut_({ ok: false, error: 'Ação desconhecida.' });
  } catch (err) {
    Logger.log(err);
    return jsonOut_({ ok: false, error: 'Erro interno ao processar backup.' });
  }
}
