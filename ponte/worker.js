// Ponte Santa Jantinha: recebe os pedidos do iFood e grava no banco do app (Firestore).
// Roda na Cloudflare (Workers, plano grátis). Não tem senha aqui: tudo vem de "Secrets".
//
// Secrets (Settings > Variables and Secrets, tipo Secret):
//   IFOOD_CLIENT_ID, IFOOD_CLIENT_SECRET   códigos do aplicativo no portal do iFood
//   FIREBASE_CONTA                         conteúdo inteiro do arquivo .json da conta de serviço
// Gatilho (Settings > Trigger events > Cron): * * * * *  busca os pedidos a cada 30 segundos, mesmo com o app fechado.
// Variáveis opcionais (texto):
//   INICIO = data e hora da ligação, ex. 2026-12-22T20:00:00-03:00: pedidos feitos antes dela não entram (já foram lançados à mão)
//   PRESENCA = "sim"  a ponte mantém a loja online no iFood (padrão: quem mantém é o Gestor de Pedidos)

const IFOOD = 'https://merchant-api.ifood.com.br';
const ORIGENS = ['https://moniquesmc.github.io'];
const DONA_HASH = '5713f8ba233cb34daa4790ee37dbe3c4fbf880f7c2ae99c0e68f0838ac866c24';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class Erro extends Error { constructor(status, msg) { super(msg); this.status = status; } }

/* ---------- utilidades ---------- */
const enc = new TextEncoder();
const b64u = b => btoa(typeof b === 'string' ? b : String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const texto = b => new TextDecoder().decode(b);
const n = v => (isFinite(+v) ? +v : 0);
const r2 = v => Math.round(v * 100) / 100;
const ms = d => { const t = Date.parse(d || ''); return isFinite(t) ? t : 0; };
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...h } });

/* ---------- Firestore (REST, com conta de serviço) ---------- */
let gTok = null;
function conta(env) { try { return JSON.parse(env.FIREBASE_CONTA); } catch { throw new Erro(503, 'Falta o segredo FIREBASE_CONTA ou ele foi colado incompleto.'); } }
async function tokenGoogle(env) {
  if (gTok && gTok.exp > Date.now() + 60e3) return gTok.v;
  const c = conta(env), agora = Math.floor(Date.now() / 1000), aud = env.GOOGLE_TOKEN || 'https://oauth2.googleapis.com/token';
  const corpo = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 }));
  const der = Uint8Array.from(atob(c.private_key.replace(/-----[^-]+-----|\s/g, '')), x => x.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const jwt = corpo + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, enc.encode(corpo)));
  const r = await fetch(aud, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  if (!r.ok) throw new Erro(502, 'O Google não aceitou a conta de serviço.');
  const j = await r.json();
  gTok = { v: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return gTok.v;
}
const cod = v => v == null ? { nullValue: null } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v }
  : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
  : Array.isArray(v) ? { arrayValue: { values: v.map(cod) } } : { mapValue: { fields: campos(v) } };
const campos = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, cod(v)]));
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : 'mapValue' in v ? decs(v.mapValue.fields) : 'timestampValue' in v ? v.timestampValue : null;
const decs = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));
const raiz = env => `projects/${conta(env).project_id}/databases/(default)/documents`;
const fsUrl = env => (env.FIRESTORE_URL || 'https://firestore.googleapis.com') + '/v1/';
async function ler(env, caminho) {
  const r = await fetch(fsUrl(env) + raiz(env) + '/' + caminho, { headers: { authorization: 'Bearer ' + await tokenGoogle(env) } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Erro(502, 'Não consegui ler o banco (' + r.status + ').');
  const j = await r.json();
  return { d: decs(j.fields), versao: j.updateTime };
}
// Grava o documento. `antes` = versão lida; se outro evento gravou no meio, devolve false para tentar de novo.
// Com `mascara`, só mexe nesses campos: o que o app gravou (ex.: "pedido") fica como está.
async function gravar(env, caminho, d, antes, mascara) {
  const w = { update: { name: raiz(env) + '/' + caminho, fields: campos(d) } };
  if (mascara) w.updateMask = { fieldPaths: mascara };
  if (antes !== undefined) w.currentDocument = antes ? { updateTime: antes } : { exists: false };
  const r = await fetch(fsUrl(env) + raiz(env) + ':commit', { method: 'POST', headers: { authorization: 'Bearer ' + await tokenGoogle(env), 'content-type': 'application/json' }, body: JSON.stringify({ writes: [w] }) });
  if (r.ok) return true;
  const e = await r.text();
  if (antes !== undefined && (r.status === 409 || /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(e))) return false;
  throw new Erro(502, 'Não consegui gravar no banco (' + r.status + ').');
}

/* ---------- iFood ---------- */
// O token guarda as lojas autorizadas na hora em que foi criado; renovar a cada 30 min faz uma autorização nova valer logo.
const MAX_TOKEN = 30 * 60e3;
let iTok = null;
async function tokenIfood(env, novo) {
  if (!novo && iTok && iTok.exp > Date.now() + 60e3) return iTok.v;
  if (!novo) { const g = await ler(env, 'ponte/ifood'); if (g && g.d.exp > Date.now() + 60e3 && g.d.exp <= Date.now() + MAX_TOKEN && g.d.cli === env.IFOOD_CLIENT_ID) { iTok = { v: g.d.token, exp: g.d.exp }; return iTok.v; } }
  if (!env.IFOOD_CLIENT_ID || !env.IFOOD_CLIENT_SECRET) throw new Erro(503, 'Faltam os códigos do iFood na Cloudflare.');
  const r = await fetch((env.IFOOD_URL || IFOOD) + '/authentication/v1.0/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grantType: 'client_credentials', clientId: env.IFOOD_CLIENT_ID, clientSecret: env.IFOOD_CLIENT_SECRET }) });
  if (!r.ok) {
    const e = await r.json().catch(() => null), m = String(e?.error?.message || e?.message || '').slice(0, 150);
    throw new Erro(502, 'O iFood não aceitou os códigos do aplicativo (' + r.status + (m ? ': ' + m : '') + ').');
  }
  const j = await r.json();
  iTok = { v: j.accessToken, exp: Date.now() + Math.min(n(j.expiresIn) * 1000, MAX_TOKEN) };
  await gravar(env, 'ponte/ifood', { token: iTok.v, exp: iTok.exp, cli: env.IFOOD_CLIENT_ID });
  return iTok.v;
}
async function ifood(env, metodo, caminho, corpo) {
  for (let i = 0; ; i++) {
    const r = await fetch((env.IFOOD_URL || IFOOD) + caminho, { method: metodo, headers: { authorization: 'Bearer ' + await tokenIfood(env, i > 0), ...(corpo !== undefined ? { 'content-type': 'application/json' } : {}) }, body: corpo !== undefined ? JSON.stringify(corpo) : undefined });
    if ((r.status === 401 || r.status === 403) && i === 0) continue;
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* resposta sem JSON */ }
    return { ok: r.ok, status: r.status, j };
  }
}
const METODO = { CASH: 'Dinheiro', CREDIT: 'Cartão de crédito', DEBIT: 'Cartão de débito', PIX: 'Pix', MEAL_VOUCHER: 'Vale-refeição', FOOD_VOUCHER: 'Vale-alimentação', GIFT_CARD: 'Cartão presente', DIGITAL_WALLET: 'Carteira digital', OTHER: 'Outro' };

// Traduz o pedido do iFood para o formato do app.
export function traduz(o) {
  const beneficios = (o.benefits || []).flatMap(b => (b.sponsorshipValues || []).filter(s => n(s.value) > 0).map(s => ({ quem: s.name || '', valor: n(s.value), alvo: b.target || '', nome: b.campaign?.name || '' })));
  const de = o.delivery || {}, ad = de.deliveryAddress, proprio = de.deliveredBy === 'MERCHANT';
  const loja = beneficios.filter(b => b.quem === 'MERCHANT' && (b.alvo !== 'DELIVERY_FEE' || proprio)).reduce((a, b) => a + b.valor, 0);
  const sub = n(o.total?.subTotal), taxa = proprio ? n(o.total?.deliveryFee) : 0;
  const quando = o.orderTiming === 'SCHEDULED' ? (o.schedule?.deliveryDateTimeStart || o.scheduled?.deliveryDateTimeStart || o.takeout?.takeoutDateTime || de.deliveryDateTime || '') : '';
  return {
    num: String(o.displayId || ''), t: ms(o.createdAt) || Date.now(), teste: !!o.isTest, tipo: o.orderType || '', entregaPor: de.deliveredBy || '',
    agendado: ms(quando), preparar: ms(o.preparationStartDateTime), loja: o.merchant?.id || '',
    cliente: { nome: o.customer?.name || '', tel: o.customer?.phone?.number || '', localizador: String(o.customer?.phone?.localizer || ''), doc: o.customer?.documentNumber || '' },
    end: ad ? [ad.formattedAddress || [ad.streetName, ad.streetNumber].filter(Boolean).join(', '), ad.complement, ad.neighborhood, ad.city, ad.reference && 'Ref.: ' + ad.reference].filter(Boolean).join(' · ') : '',
    obs: [de.observations, o.takeout?.observations, o.extraInfo].filter(Boolean).join(' · '), codColeta: String(de.pickupCode || ''),
    itens: (o.items || []).map(i => {
      const ops = (i.options || []).flatMap(x => [{ nome: x.name || '', q: n(x.quantity) || 1 }, ...(x.customizations || x.customization || []).map(c => ({ nome: c.name || '', q: n(c.quantity) || 1 }))]);
      const q = n(i.quantity) || 1;
      return { nome: i.name || '', cod: String(i.externalCode || ''), q, p: r2((i.totalPrice != null ? n(i.totalPrice) : n(i.price)) / q), obs: i.observations || '', ops };
    }),
    sub, taxa, descontos: beneficios, descLoja: r2(loja), taxasApp: n(o.total?.additionalFees), totalCliente: n(o.total?.orderAmount),
    total: r2(Math.max(0, sub + taxa - loja)), pago: n(o.payments?.prepaid), cobrar: n(o.payments?.pending),
    pags: (o.payments?.methods || []).map(m => ({ metodo: METODO[String(m.method || '').trim()] || m.method || '', online: m.type === 'ONLINE', band: m.card?.brand || m.wallet?.name || '', valor: n(m.value), troco: n(m.cash?.changeFor) })),
  };
}
const ORDEM = { novo: 0, confirmado: 1, pronto: 2, saiu: 3, concluido: 4, cancelado: 9 };
const MUDA = { PLC: 'novo', PLACED: 'novo', CFM: 'confirmado', CONFIRMED: 'confirmado', RTP: 'pronto', READY_TO_PICKUP: 'pronto', DSP: 'saiu', DISPATCHED: 'saiu', CON: 'concluido', CONCLUDED: 'concluido', CAN: 'cancelado', CANCELLED: 'cancelado' };

// Aplica um evento. Pode chegar repetido ou fora de ordem: o status só anda para a frente.
export function aplica(d, e) {
  const o = { ...d }, m = e.metadata || {}, st = MUDA[e.fullCode] || MUDA[e.code], c = e.fullCode || e.code;
  if (st && (d.status == null || ORDEM[st] > ORDEM[d.status])) {
    o.status = st; o.statusT = ms(e.createdAt) || Date.now();
    if (st === 'cancelado') { o.motivo = String(m.CANCEL_REASON || m.CANCEL_CODE_DESCRIPTION || ''); o.disputa = null; o.cancelando = false; }
  }
  if (o.status == null) { o.status = 'novo'; o.statusT = ms(e.createdAt) || Date.now(); }
  if (c === 'CANCELLATION_REQUESTED' && o.status !== 'cancelado') { o.cancelando = true; o.erroCancel = ''; }
  if (c === 'CANCELLATION_REQUEST_FAILED') { o.cancelando = false; o.erroCancel = String(m.CANCELLATION_REQUEST_FAILED_REASON || m.reason || 'recusado'); }
  if (c === 'HANDSHAKE_DISPUTE') { const id = m.disputeId || e.id; if (d.disputaFim !== id) o.disputa = { id, acao: m.action || '', tipo: m.handshakeType || '', ate: ms(m.expiresAt), msg: String(m.message || ''), alternativas: (m.alternatives || []).map(a => ({ tipo: a.type || '', max: String(a.metadata?.maxAmount?.value || ''), min: (a.metadata?.allowedsAdditionalTimeInMinutes || []).map(n), razoes: a.metadata?.allowedsAdditionalTimeReasons || [] })), razoes: m.metadata?.acceptCancellationReasons || m.acceptCancellationReasons || [] }; }
  if (c === 'HANDSHAKE_SETTLEMENT' && m.status !== 'ALTERNATIVE_REPLIED') { o.disputaFim = m.disputeId || d.disputa?.id || ''; o.disputaRes = String(m.status || ''); o.disputa = null; }
  if (c === 'ASSIGN_DRIVER') o.entregador = String(m.workerName || '');
  if (c === 'ARRIVED_AT_ORIGIN') o.entregadorChegou = true;
  return o;
}
async function trataEvento(env, e) {
  if (!UUID.test(e.orderId || '')) return;
  const cam = 'delivery/ifood_' + e.orderId, patch = (e.fullCode || e.code) === 'ORDER_PATCHED' || e.code === 'OPA';
  for (let i = 0; i < 5; i++) {
    const at = await ler(env, cam);
    if (at && patch && (at.d.patches || []).includes(e.id)) return;
    let base = at?.d;
    if (!at || patch) {
      const r = await ifood(env, 'GET', '/order/v1.0/orders/' + e.orderId);
      if (!r.ok) { if (r.status === 404 && Date.now() - ms(e.createdAt) > 20 * 60e3) return; throw new Erro(503, 'Pedido ainda não disponível no iFood (' + r.status + ').'); }
      if (!at && ms(r.j.createdAt) < ms(env.INICIO)) return;
      base = { ...(base || { id: 'ifood_' + e.orderId, canal: 'ifood', orderId: e.orderId }), ...traduz(r.j) };
      if (patch) { base.alterado = true; base.patches = [...(at?.d.patches || []), e.id].slice(-10); }
    }
    const novo = aplica(base, e);
    if (at && JSON.stringify(novo) === JSON.stringify(at.d)) return;
    delete novo.pedido;
    if (await gravar(env, cam, novo, at ? at.versao : null, at ? Object.keys(novo) : undefined)) return;
  }
  throw new Erro(503, 'Muitos eventos ao mesmo tempo; tente de novo.');
}
async function webhook(req, env) {
  const corpo = await req.arrayBuffer(), as = req.headers.get('x-ifood-signature') || '';
  if (!env.IFOOD_CLIENT_SECRET) return new Response(null, { status: 503 });
  const k = await crypto.subtle.importKey('raw', enc.encode(env.IFOOD_CLIENT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  if (!/^[0-9a-f]{64}$/i.test(as) || !await crypto.subtle.verify('HMAC', k, Uint8Array.from(as.match(/../g), x => parseInt(x, 16)), corpo)) return new Response(null, { status: 401 });
  let ev; try { ev = JSON.parse(texto(corpo)); } catch { return new Response(null, { status: 400 }); }
  if (ev.code === 'KEEPALIVE') return json({ merchantIds: env.PRESENCA === 'sim' ? ev.merchantIds || [] : [] }, 202);
  // Só responde 202 depois de gravar: se algo falhar, o iFood tenta de novo por 15 minutos.
  for (const e of Array.isArray(ev) ? ev : [ev]) await trataEvento(env, e);
  return new Response(null, { status: 202 });
}
// Busca os pedidos novos. Roda pelo gatilho da Cloudflare e quando o app abre (e a cada 5 minutos).
// excludeHeartbeat: a busca não conta como presença, então a ponte nunca abre a loja sozinha.
async function sincroniza(env) {
  const r = await ifood(env, 'GET', '/events/v1.0/events:polling' + (env.PRESENCA === 'sim' ? '' : '?excludeHeartbeat=true'));
  if (r.status === 204) return { eventos: 0 };
  if (!r.ok) throw new Erro(502, 'O iFood não respondeu à busca de pedidos (' + r.status + ').');
  const evs = (Array.isArray(r.j) ? r.j : []).sort((a, b) => ms(a.createdAt) - ms(b.createdAt)), feitos = [];
  for (const e of evs.slice(0, 12)) { try { await trataEvento(env, e); feitos.push({ id: e.id }); } catch (x) { console.error('evento', e.id, x.message); } }
  if (feitos.length) await ifood(env, 'POST', '/events/v1.0/events/acknowledgment', feitos);
  return { eventos: feitos.length };
}

/* ---------- quem pode mandar comandos (login do app) ---------- */
let chaves = null;
async function quem(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), [h, p, s] = t.split('.');
  if (!s) throw new Erro(401, 'Entre no app de novo.');
  let cab, d; try { cab = JSON.parse(texto(deB64u(h))); d = JSON.parse(texto(deB64u(p))); } catch { throw new Erro(401, 'Entre no app de novo.'); }
  const proj = conta(env).project_id, agora = Date.now() / 1000;
  if (cab.alg !== 'RS256' || d.aud !== proj || d.iss !== 'https://securetoken.google.com/' + proj || !(d.exp > agora) || !d.sub || !d.email || d.email_verified !== true) throw new Erro(401, 'Entre no app de novo.');
  if (!chaves || chaves.exp < Date.now() || !chaves.k.some(k => k.kid === cab.kid)) { const r = await fetch(env.CHAVES_URL || 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); if (!r.ok) throw new Erro(502, 'Não consegui conferir o login.'); chaves = { k: (await r.json()).keys, exp: Date.now() + 3600e3 }; }
  const jwk = chaves.k.find(k => k.kid === cab.kid); if (!jwk) throw new Erro(401, 'Entre no app de novo.');
  const k = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, deB64u(s), enc.encode(h + '.' + p))) throw new Erro(401, 'Entre no app de novo.');
  const email = d.email.toLowerCase(), hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(email)))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (hash === DONA_HASH) return email;
  const a = await ler(env, 'cfg/acesso');
  if (!(a?.d.emails || []).includes(email)) throw new Erro(403, 'Seu e-mail não tem acesso.');
  return email;
}
const PASSO = { confirmar: 'confirm', preparar: 'startPreparation', pronto: 'readyToPickup', saiu: 'dispatch' };
async function comando(req, env) {
  await quem(req, env);
  const b = await req.json().catch(() => ({})), id = String(b.id || '');
  if (b.acao === 'sincronizar') return sincroniza(env);
  if (!UUID.test(id)) throw new Erro(400, 'Pedido inválido.');
  const base = '/order/v1.0/orders/' + id; let r;
  if (Object.hasOwn(PASSO, b.acao)) r = await ifood(env, 'POST', `${base}/${PASSO[b.acao]}`, b.acao === 'saiu' ? { deliveredBy: 'MERCHANT' } : undefined);
  else if (b.acao === 'motivos') {
    r = await ifood(env, 'GET', base + '/cancellationReasons');
    if (r.ok) return { motivos: (Array.isArray(r.j) ? r.j : r.j?.reasons || []).map(x => ({ cod: String(x.code || x.cancelCodeId || ''), txt: String(x.description || '') })) };
  } else if (b.acao === 'cancelar') r = await ifood(env, 'POST', base + '/requestCancellation', { reason: String(b.motivo || ''), cancellationCode: String(b.motivo || '') });
  else if (b.acao === 'disputa') {
    if (!UUID.test(b.disputa || '')) throw new Erro(400, 'Negociação inválida.');
    const dp = '/order/v1.0/disputes/' + b.disputa;
    if (b.resposta === 'aceitar') r = await ifood(env, 'POST', dp + '/accept', b.razao ? { reason: String(b.razao) } : {});
    else if (b.resposta === 'recusar') r = await ifood(env, 'POST', dp + '/reject', { reason: String(b.razao || 'Loja não concorda') });
    else if (b.resposta === 'tempo') r = await ifood(env, 'POST', dp + '/alternative', { type: 'ADDITIONAL_TIME', metadata: { additionalTimeInMinutes: n(b.min), additionalTimeReason: String(b.razao || 'HIGH_STORE_DEMAND') } });
    else throw new Erro(400, 'Resposta inválida.');
  } else throw new Erro(400, 'Comando desconhecido.');
  if (!r.ok) throw new Erro(502, 'O iFood recusou: ' + (r.j?.message || r.j?.error?.message || 'erro ' + r.status));
  return { ok: true };
}

export default {
  async scheduled(_ev, env) {
    for (let i = 0; i < 2; i++) {
      if (i) await new Promise(r => setTimeout(r, env.ESPERA_MS ? +env.ESPERA_MS : 30e3));
      try { await sincroniza(env); } catch (e) { console.error('agendado', e.message); }
    }
  },
  async fetch(req, env) {
    const u = new URL(req.url), o = req.headers.get('origin') || '', ori = [...ORIGENS, ...(env.ORIGEM_TESTE ? [env.ORIGEM_TESTE] : [])];
    const cors = ori.includes(o) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400', vary: 'Origin' } : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (req.method === 'POST' && u.pathname === '/ifood') return await webhook(req, env);
      if (req.method === 'POST' && u.pathname === '/app') return json(await comando(req, env), 200, cors);
      if (u.pathname === '/') return new Response('Ponte Santa Jantinha ligada.');
      return new Response('Não encontrado', { status: 404 });
    } catch (e) {
      console.error(u.pathname, e.message);
      return json({ erro: e instanceof Erro ? e.message : 'Erro na ponte.' }, e.status || 500, cors);
    }
  },
};
