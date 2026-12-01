/* Puerto Máncora · Gestión de Cocina (KDS + POS + comanda móvil + pase + tablero)
   Grupo 6 · Arquitectura Empresarial · Demostración académica del flujo POS → KDS → RPA.
   No reemplaza a INFOREST ni emite comprobantes electrónicos ante SUNAT. */
'use strict';
const APP_VER = '3.0';

/* ================================================================ utilidades */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const soles = n => 'S/ ' + (Math.round((n || 0) * 100) / 100).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
const hhmm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fechaHora = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const fecha = t => fechaHora(t).slice(0, 10);
const mmss = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); return (s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + pad(s % 60); };
const minDe = ms => ms / 60000;
const fmt1 = n => n == null || isNaN(n) ? '—' : (Math.round(n * 10) / 10).toLocaleString('es-PE');
const pctTxt = n => n == null || isNaN(n) ? '—' : fmt1(n) + ' %';
const sum = (a, f = x => x) => a.reduce((s, x) => s + (f(x) || 0), 0);
const prom = (a, f = x => x) => a.length ? sum(a, f) / a.length : null;
const agrupar = (a, f) => a.reduce((m, x) => ((m[f(x)] ||= []).push(x), m), {});
const ICON = {
  chef: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.9V20h12v-6.1"/><path d="M6 14a4 4 0 0 1 .6-7.9 5 5 0 0 1 9.8-.9A4 4 0 1 1 18 14"/><path d="M6 17h12"/></svg>',
  mozo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
  caja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V5h10v5M7 14h2M11 14h2M15 14h2M7 17h10"/></svg>',
  pase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 7V5M10 5h4"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  screen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4M9 8v5M14 8v5"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
  wave: '<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#0a5c7a"/><path d="M10 38c6 0 6-5 12-5s6 5 12 5 6-5 12-5 6 5 8 5" fill="none" stroke="#7fe0f0" stroke-width="4" stroke-linecap="round"/><path d="M10 47c6 0 6-5 12-5s6 5 12 5 6-5 12-5 6 5 8 5" fill="none" stroke="#ff8a65" stroke-width="4" stroke-linecap="round"/><text x="32" y="27" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="17" fill="#fff">PM</text></svg>',
};

/* ================================================================ datos base */
const ESTACIONES = [
  { id: 'fria', nombre: 'Cocina fría', corto: 'Fría', color: '#16a5c4' },
  { id: 'caliente', nombre: 'Cocina caliente', corto: 'Caliente', color: '#f0642f' },
  { id: 'bar', nombre: 'Barra', corto: 'Barra', color: '#8b5cf6' },
];
const est = id => ESTACIONES.find(e => e.id === id);
const M_CEV = ['Sin ají', 'Poco picante', 'Bien picante', 'Sin cebolla', 'Choclo extra', 'Camote extra', 'Sin culantro'];
const M_FRI = ['Con yuca', 'Con camote', 'Salsa criolla aparte', 'Sin sal extra', 'Poco picante'];
const M_ARR = ['Poco picante', 'Sin conchas', 'Bien graneado', 'Salsa criolla aparte'];
const M_GUI = ['Poco picante', 'Con frejoles', 'Con yuca', 'Sin culantro', 'Arroz aparte'];
const M_SOP = ['Poco picante', 'Sin huevo', 'Sin leche', 'Bien caliente'];
const M_BEB = ['Sin hielo', 'Poca azúcar', 'Bien helada', 'Hielo aparte'];
const CARTA0 = [
  ['p01', 'Ceviche clásico de pescado', 'Ceviches', 38, 'fria', 8, M_CEV],
  ['p02', 'Ceviche mixto', 'Ceviches', 45, 'fria', 9, M_CEV],
  ['p03', 'Ceviche de conchas negras', 'Ceviches', 48, 'fria', 9, M_CEV],
  ['p04', 'Tiradito al ají amarillo', 'Ceviches', 36, 'fria', 8, M_CEV],
  ['p05', 'Leche de tigre', 'Entradas', 22, 'fria', 5, M_CEV],
  ['p06', 'Causa de langostinos', 'Entradas', 32, 'fria', 7, ['Sin palta', 'Sin mayonesa', 'Poco ají']],
  ['p07', 'Choritos a la chalaca', 'Entradas', 28, 'fria', 6, ['Sin cebolla', 'Poco picante', 'Sin choclo']],
  ['p08', 'Pulpo al olivo', 'Entradas', 40, 'fria', 8, ['Sin palta', 'Salsa aparte']],
  ['p09', 'Chicharrón de pescado', 'Fondos', 39, 'caliente', 11, M_FRI],
  ['p10', 'Jalea mixta', 'Fondos', 48, 'caliente', 14, M_FRI],
  ['p11', 'Sudado de mero', 'Fondos', 52, 'caliente', 15, M_GUI],
  ['p12', 'Seco de cabrito norteño', 'Fondos', 45, 'caliente', 12, M_GUI],
  ['p13', 'Tortilla de raya', 'Fondos', 34, 'caliente', 10, ['Con arroz', 'Con yuca', 'Poco aceite']],
  ['p14', 'Arroz con mariscos', 'Arroces', 42, 'caliente', 13, M_ARR],
  ['p15', 'Chaufa de mariscos', 'Arroces', 38, 'caliente', 12, M_ARR],
  ['p16', 'Parihuela', 'Sopas', 46, 'caliente', 16, M_SOP],
  ['p17', 'Chupe de langostinos', 'Sopas', 44, 'caliente', 15, M_SOP],
  ['p18', 'Chicha morada (jarra)', 'Bebidas', 18, 'bar', 3, M_BEB],
  ['p19', 'Limonada frozen', 'Bebidas', 12, 'bar', 4, M_BEB],
  ['p20', 'Pisco sour', 'Bebidas', 22, 'bar', 5, ['Sin amargo de angostura', 'Doble']],
  ['p21', 'Cerveza artesanal', 'Bebidas', 14, 'bar', 1, ['Bien helada']],
  ['p22', 'Gaseosa 1 L', 'Bebidas', 10, 'bar', 1, ['Helada', 'Sin helar']],
  ['p23', 'Agua mineral', 'Bebidas', 5, 'bar', 1, ['Con gas', 'Sin gas']],
].map(([id, nombre, cat, precio, est, std, mods]) => ({ id, nombre, cat, precio, est, std, mods, agotado: false }));
const PERSONAL0 = [
  ['u01', 'Carla Ríos', 'mozo'], ['u02', 'Jorge Huamán', 'mozo'], ['u03', 'Rosa Quispe', 'mozo'],
  ['u04', 'Miguel Sánchez', 'mozo'], ['u05', 'Lucía Flores', 'mozo'], ['u06', 'Pedro Castillo', 'mozo'],
  ['u07', 'Ana Torres', 'cocina', 'fria'], ['u08', 'Rocío Vargas', 'cocina', 'fria'],
  ['u09', 'Luis Paredes', 'cocina', 'caliente'], ['u10', 'Julio Chávez', 'cocina', 'caliente'],
  ['u11', 'Diego Ramos', 'cocina', 'bar'], ['u12', 'Manuel Ayala', 'jefe de cocina', ''],
  ['u13', 'Patricia León', 'caja'],
].map(([id, nombre, rol, est]) => ({ id, nombre, rol, est: est || '' }));
const MESAS0 = Array.from({ length: 16 }, (_, i) => ({ n: String(i + 1), zona: i < 12 ? 'Salón' : 'Terraza', cap: [2, 4, 4, 6][i % 4] }));
const MOTIVOS_DEV = ['No respetó el modificador', 'Plato equivocado', 'Punto o temperatura incorrectos', 'Demora excesiva', 'Presentación o porción', 'Otro'];
const MEDIOS = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];

function estadoBase() {
  const ahora = Date.now();
  return {
    v: 3, upd: 0,
    local: { nombre: 'Puerto Máncora E.I.R.L.', comercial: 'Puerto Máncora', ruc: '20000000001', dir: 'Lima, Perú', igv: 18, meta: 25, ambar: 5 },
    reloj: { real: ahora, virt: ahora, vel: 1 },
    carta: JSON.parse(JSON.stringify(CARTA0)),
    personal: JSON.parse(JSON.stringify(PERSONAL0)),
    mesas: JSON.parse(JSON.stringify(MESAS0)),
    cuentas: {}, pedidos: {}, items: {}, comprobantes: [], avisos: [],
    caja: { abierta: true, fondo: 200, tAbre: ahora, cajero: 'Patricia León' },
    corr: { pedido: 0, B: 0, F: 0, N: 0 },
  };
}

/* ================================================================ estado, reloj y sincronización */
const QS = new URLSearchParams(location.search);
if (QS.get('sala')) localStorage.setItem('pmgc.sala', QS.get('sala').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8));
let SALA = localStorage.getItem('pmgc.sala') || '';
const CLIENTE = uid();
const KEY = () => 'pmgc.estado.' + (SALA || 'LOCAL');
let S = cargar();
const VISTOS = new Set();
let bc = null, mq = null, red = 'local';

function cargar() {
  try { const t = localStorage.getItem(KEY()); if (t) { const s = JSON.parse(t); if (s && s.v === 3) return s; } } catch (e) { /* sin almacenamiento */ }
  return estadoBase();
}
let tGuardar = 0;
function guardar() { clearTimeout(tGuardar); tGuardar = setTimeout(() => { try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) { /* lleno o bloqueado */ } }, 120); }
const ahora = () => S.reloj.virt + (Date.now() - S.reloj.real) * (S.reloj.vel || 1);

function conectarCanal() {
  try { bc && bc.close(); } catch (e) { }
  try {
    bc = new BroadcastChannel('pmgc-' + (SALA || 'LOCAL'));
    bc.onmessage = ev => {
      const m = ev.data || {};
      if (m.k === 'ev') recibir(m.e, false);
      if (m.k === 'hola' && (S.upd || 0) > (m.upd || 0)) bc.postMessage({ k: 'foto', S });
      if (m.k === 'foto' && (m.S.upd || 0) > (S.upd || 0)) { S = m.S; guardar(); programarRender(); }
    };
    bc.postMessage({ k: 'hola', upd: S.upd || 0 });
  } catch (e) { bc = null; }
}
window.addEventListener('storage', ev => {
  if (ev.key === KEY() && ev.newValue) {
    try { const n = JSON.parse(ev.newValue); if ((n.upd || 0) > (S.upd || 0)) { S = n; programarRender(); } } catch (e) { }
  }
});

const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081'];
function conectarMQTT(i = 0) {
  if (!SALA || !window.mqtt || location.protocol === 'file:' || QS.get('red') === 'local') { red = SALA ? 'solo' : 'local'; pintarRed(); return; }
  if (i >= BROKERS.length) { red = 'solo'; pintarRed(); return; }
  red = 'conectando'; pintarRed();
  try {
    const c = window.mqtt.connect(BROKERS[i], { clientId: 'pmgc_' + CLIENTE, connectTimeout: 6000, reconnectPeriod: 4000, clean: true });
    let ok = false;
    const t = setTimeout(() => { if (!ok) { c.end(true); conectarMQTT(i + 1); } }, 7000);
    c.on('connect', () => {
      ok = true; clearTimeout(t); mq = c; red = 'online'; pintarRed();
      c.subscribe(['pmgc/' + SALA + '/ev', 'pmgc/' + SALA + '/st'], { qos: 0 });
    });
    c.on('message', (topic, buf) => {
      try {
        const m = JSON.parse(buf.toString());
        if (topic.endsWith('/ev') && m.from !== CLIENTE) recibir(m.e, false, true);
        if (topic.endsWith('/st') && m.from !== CLIENTE && (m.S.upd || 0) > (S.upd || 0)) { S = m.S; guardar(); programarRender(); }
      } catch (e) { }
    });
    c.on('close', () => { if (ok) { red = 'conectando'; pintarRed(); } });
    c.on('reconnect', () => { red = 'conectando'; pintarRed(); });
    c.on('connect', () => { red = 'online'; pintarRed(); });
  } catch (e) { conectarMQTT(i + 1); }
}
let tFoto = 0;
function publicarFoto() {
  if (!mq) return;
  clearTimeout(tFoto);
  tFoto = setTimeout(() => { try { mq.publish('pmgc/' + SALA + '/st', JSON.stringify({ from: CLIENTE, S }), { retain: true, qos: 0 }); } catch (e) { } }, 1500);
}
function pintarRed() {
  const txt = { online: 'En línea', conectando: 'Conectando…', solo: 'Solo este equipo', local: 'Modo local' }[red];
  $$('.red').forEach(el => { el.className = 'red red-' + red; el.innerHTML = `<i></i>${txt}${SALA ? ' · ' + SALA : ''}`; });
}

function despachar(type, p = {}) {
  const e = { id: uid(), type, p, t: ahora(), ts: Date.now(), from: CLIENTE };
  recibir(e, true);
  return e;
}
function recibir(e, local, porMqtt) {
  if (!e || VISTOS.has(e.id)) return;
  VISTOS.add(e.id);
  if (VISTOS.size > 4000) VISTOS.delete(VISTOS.values().next().value);
  try { S = aplicar(S, e); } catch (err) { console.error('Evento no aplicado', e, err); return; }
  guardar(); programarRender(); efectos(e, local);
  if (local) {
    try { bc && bc.postMessage({ k: 'ev', e }); } catch (err) { }
    if (mq) { try { mq.publish('pmgc/' + SALA + '/ev', JSON.stringify({ from: CLIENTE, e })); } catch (err) { } publicarFoto(); }
  } else if (porMqtt) { try { bc && bc.postMessage({ k: 'ev', e }); } catch (err) { } }
}

/* ================================================================ reductor de eventos */
function aplicar(S, e) {
  const p = e.p, t = e.t;
  const it = id => S.items[id];
  switch (e.type) {
    case 'pedido': {
      if (p.cta && !S.cuentas[p.cta.id]) S.cuentas[p.cta.id] = p.cta;
      const c = S.cuentas[p.ped.cta];
      if (!c) break;
      S.pedidos[p.ped.id] = p.ped;
      c.peds = [...new Set([...(c.peds || []), p.ped.id])];
      if (c.estado === 'cuenta') c.estado = 'abierta';
      p.items.forEach(x => { S.items[x.id] = x; });
      S.corr.pedido = Math.max(S.corr.pedido || 0, p.ped.n);
      break;
    }
    case 'estado': {
      const listos = [];
      p.ids.forEach(id => {
        const x = it(id);
        if (!x || ['anulado', 'devuelto', 'sinruta'].includes(x.estado)) return;
        if (p.estado === 'preparando') { if (!x.tIni) x.tIni = t; x.estado = 'preparando'; x.tLis = null; if (p.quien) x.cocinero = p.quien; }
        else if (p.estado === 'listo') { if (!x.tIni) x.tIni = t; x.tLis = t; x.estado = 'listo'; if (p.quien && !x.cocinero) x.cocinero = p.quien; listos.push(x); }
        else if (p.estado === 'entregado') {
          if (!x.tIni) x.tIni = t; if (!x.tLis) x.tLis = t;
          x.tDes = t; x.estado = 'entregado'; if (p.quien) x.despacho = p.quien;
        }
      });
      if (listos.length) {
        Object.entries(agrupar(listos, x => x.ped)).forEach(([ped, xs]) => {
          const P = S.pedidos[ped];
          if (!P) return;
          S.avisos.push({ id: e.id + ped, t, mozo: P.mozo, mesa: P.mesa, ped, n: xs.length, texto: xs.map(x => x.nombre).join(', '), leido: false });
        });
        if (S.avisos.length > 150) S.avisos = S.avisos.slice(-150);
      }
      break;
    }
    case 'devolver': {
      const x = it(p.id); if (!x) break;
      x.dev = true; x.motivo = p.motivo; x.estado = 'devuelto'; x.tDev = t;
      S.items[p.nuevo.id] = p.nuevo;
      break;
    }
    case 'anular': { const x = it(p.id); if (x) { x.estado = 'anulado'; x.cambio = 'ANULADO'; x.visto = false; x.tAnu = t; x.motivoAnu = p.motivo || ''; } break; }
    case 'modificar': { const x = it(p.id); if (x) { x.mods = p.mods; x.nota = p.nota; x.cambio = 'MODIFICADO'; x.visto = false; } break; }
    case 'visto': p.ids.forEach(id => { const x = it(id); if (x) x.visto = true; }); break;
    case 'aviso-leido': S.avisos.forEach(a => { if (p.ids.includes(a.id)) a.leido = true; }); break;
    case 'pedir-cuenta': { const c = S.cuentas[p.cta]; if (c && c.estado === 'abierta') { c.estado = 'cuenta'; c.tCuenta = t; } break; }
    case 'descuento': { const c = S.cuentas[p.cta]; if (c) c.desc = p.desc; break; }
    case 'cobrar': {
      const c = S.cuentas[p.cta]; if (!c) break;
      S.comprobantes.push(p.comp);
      S.corr[p.comp.letra] = Math.max(S.corr[p.comp.letra] || 0, p.comp.num);
      c.estado = 'pagada'; c.tPago = t; c.comp = p.comp.id;
      break;
    }
    case 'agotado': { const x = S.carta.find(c => c.id === p.id); if (x) x.agotado = p.val; break; }
    case 'carta': S.carta = p.carta; break;
    case 'personal': S.personal = p.personal; break;
    case 'local': S.local = { ...S.local, ...p.local }; break;
    case 'reloj': S.reloj = p.reloj; break;
    case 'caja': S.caja = { ...S.caja, ...p.caja }; break;
    case 'reemplazar': { const n = p.S; n.upd = e.ts; return n; }
  }
  S.upd = Math.max(S.upd || 0, e.ts);
  return S;
}

/* ================================================================ efectos (sonido, avisos) */
let AC = null;
let SONIDO = localStorage.getItem('pmgc.sonido') !== 'no';
function beep(tipo = 'nuevo') {
  if (!SONIDO) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const notas = tipo === 'listo' ? [880, 1175, 1568] : tipo === 'alerta' ? [440, 330] : [660, 990];
    notas.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
      const t0 = AC.currentTime + i * 0.13;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      o.start(t0); o.stop(t0 + 0.14);
    });
  } catch (e) { }
}
function efectos(e, local) {
  const r = ruta();
  if (e.type === 'pedido' && r.vista === 'cocina') {
    const mias = e.p.items.filter(x => x.est && (r.arg === 'todas' || x.est === r.arg));
    if (mias.length) { beep('nuevo'); if (!local) toast(`Nueva comanda #${pad3(e.p.ped.n)} · ${lugar(e.p.ped.mesa)}`, 'info'); }
  }
  if ((e.type === 'anular' || e.type === 'modificar') && r.vista === 'cocina') beep('alerta');
  if (e.type === 'devolver' && r.vista === 'cocina') beep('alerta');
  if (e.type === 'estado' && e.p.estado === 'listo' && r.vista === 'mozo') {
    const yo = U.mozo;
    const mios = e.p.ids.map(id => S.items[id]).filter(x => x && S.pedidos[x.ped] && S.pedidos[x.ped].mozo === yo);
    if (mios.length) {
      beep('listo');
      try { navigator.vibrate && navigator.vibrate([180, 80, 180]); } catch (err) { }
      toast(`Listo para recoger · ${lugar(S.pedidos[mios[0].ped].mesa)} · ${mios.map(x => x.nombre).join(', ')}`, 'ok', 5000);
    }
  }
}

/* ================================================================ consultas sobre el estado */
const pad3 = n => String(n).padStart(3, '0');
const lugar = m => /^\d+$/.test(String(m)) ? 'Mesa ' + m : m === 'LLEVAR' ? 'Para llevar' : m === 'DELIVERY' ? 'Delivery' : (m || '—');
const itemsDe = pedId => Object.values(S.items).filter(x => x.ped === pedId);
const cuentaAbiertaDeMesa = n => Object.values(S.cuentas).find(c => c.mesa === String(n) && c.estado !== 'pagada');
const itemsCuenta = c => (c.peds || []).flatMap(itemsDe);
const cobrables = c => itemsCuenta(c).filter(x => !x.rehace && x.estado !== 'anulado');
function totales(c) {
  const bruto = sum(cobrables(c), x => x.precio);
  let desc = 0;
  if (c.desc) desc = c.desc.tipo === '%' ? bruto * c.desc.valor / 100 : Math.min(bruto, c.desc.valor);
  const total = Math.max(0, bruto - desc);
  const igv = S.local.igv || 18;
  const base = total / (1 + igv / 100);
  return { bruto, desc, total, base, igv: total - base, tasa: igv };
}
const activo = x => ['pendiente', 'preparando'].includes(x.estado);
const semaforo = (x, t = ahora()) => {
  const fin = x.tLis || t;
  const m = minDe(fin - x.tIng);
  return m <= x.std ? 'verde' : m <= x.std + (S.local.ambar || 5) ? 'ambar' : 'rojo';
};
const PESO = { verde: 0, ambar: 1, rojo: 2 };
function personasRol(rol, estacion) { return S.personal.filter(p => p.rol === rol && (!estacion || !p.est || p.est === estacion)); }

/* ================================================================ métricas (tablero y exportación) */
function metricas() {
  const items = Object.values(S.items);
  const vendidos = items.filter(x => !x.rehace && x.estado !== 'anulado');
  const ruteados = vendidos.filter(x => x.est);
  const P1 = vendidos.length ? 100 * ruteados.length / vendidos.length : null;
  const conTiempo = items.filter(x => x.tLis && x.est && x.estado !== 'anulado');
  const entregados = items.filter(x => x.tDes);
  const devueltos = items.filter(x => x.dev);
  const P2 = entregados.length ? 100 * (1 - devueltos.length / entregados.length) : null;
  const peds = Object.values(S.pedidos).map(P => {
    const xs = itemsDe(P.id).filter(x => x.est && x.estado !== 'anulado');
    const vivos = xs.filter(x => !x.dev);
    const ing = Math.min(...xs.map(x => x.tIng));
    const listo = vivos.length && vivos.every(x => x.tDes);
    const fin = listo ? Math.max(...xs.filter(x => x.tDes).map(x => x.tDes)) : null;
    return { P, xs, ing, fin, min: fin ? minDe(fin - ing) : null };
  }).filter(o => o.xs.length);
  const cerrados = peds.filter(o => o.min != null);
  const aTiempo = cerrados.filter(o => o.min <= (S.local.meta || 25));
  const C1 = cerrados.length ? 100 * aTiempo.length / cerrados.length : null;
  const porEst = ESTACIONES.map(E => {
    const xs = conTiempo.filter(x => x.est === E.id);
    return { E, n: xs.length, prep: prom(xs, x => minDe(x.tLis - x.tIng)), std: prom(xs, x => x.std), ok: xs.length ? 100 * xs.filter(x => minDe(x.tLis - x.tIng) <= x.std + (S.local.ambar || 5)).length / xs.length : null };
  });
  const porPlato = Object.values(agrupar(conTiempo, x => x.plato)).map(xs => ({
    nombre: xs[0].nombre, est: xs[0].est, n: xs.length, std: xs[0].std, prep: prom(xs, x => minDe(x.tLis - x.tIng)),
    ok: 100 * xs.filter(x => minDe(x.tLis - x.tIng) <= x.std).length / xs.length,
  })).sort((a, b) => (b.prep - b.std) - (a.prep - a.std));
  const porCocinero = Object.values(agrupar(conTiempo.filter(x => x.cocinero), x => x.cocinero)).map(xs => ({
    nombre: xs[0].cocinero, n: xs.length, ok: 100 * xs.filter(x => minDe(x.tLis - x.tIng) <= x.std + (S.local.ambar || 5)).length / xs.length,
  })).sort((a, b) => b.n - a.n);
  const pedsArr = Object.values(S.pedidos);
  const salon = pedsArr.filter(P => /^\d+$/.test(P.mesa));
  const movil = salon.filter(P => P.canal === 'COMANDA MOVIL').length;
  const talon = pedsArr.filter(P => P.canal === 'CAJA (TALONARIO)');
  const venta = sum(vendidos, x => x.precio);
  const cobrado = sum(S.comprobantes, c => c.total);
  const buckets = [[0, 10], [10, 15], [15, 20], [20, 25], [25, 30], [30, 999]].map(([a, b]) => ({ a, b, n: cerrados.filter(o => o.min > a && o.min <= b || (a === 0 && o.min <= b)).length }));
  const porHora = {};
  pedsArr.forEach(P => { const h = new Date(P.t).getHours(); porHora[h] = (porHora[h] || 0) + 1; });
  const enCola = items.filter(activo);
  return {
    P1, C1, P2, venta, cobrado, vendidos, ruteados, entregados, devueltos, peds, cerrados, aTiempo, porEst, porPlato, porCocinero,
    movil, talon, salonN: salon.length, pedsN: pedsArr.length, buckets, porHora, enCola,
    atrasados: enCola.filter(x => semaforo(x) === 'rojo').length,
    prepProm: prom(conTiempo, x => minDe(x.tLis - x.tIng)),
    leadProm: prom(cerrados, o => o.min),
    ticket: Object.values(S.cuentas).length ? venta / Object.values(S.cuentas).length : null,
  };
}

/* ================================================================ exportación CSV para el bot RPA */
function csv(filas, cols) {
  const q = v => { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return '﻿' + [cols.join(','), ...filas.map(f => cols.map(c => q(f[c])).join(','))].join('\r\n');
}
function descargar(nombre, texto, tipo = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function sello() { const d = new Date(); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`; }
function filasPOS() {
  const sala = SALA || 'LOCAL';
  return Object.values(S.items).filter(x => !x.rehace && x.estado !== 'anulado').sort((a, b) => a.tIng - b.tIng).map(x => {
    const P = S.pedidos[x.ped] || {}; const c = S.cuentas[x.cta] || {};
    const comp = S.comprobantes.find(k => k.id === c.comp);
    return {
      sesion: sala, fecha: fecha(x.tIng), pedido: P.n, mesa: P.mesa, item_id: x.id, plato: x.nombre, estacion: x.est, precio: x.precio.toFixed(2),
      canal: P.canal, mozo: P.mozo, hora_venta: fechaHora(P.t), comprobante: comp ? comp.serie + '-' + pad3(comp.num).padStart(6, '0') : '',
      medio_pago: comp ? comp.medio : '', pagado: c.estado === 'pagada' ? 'SI' : 'NO',
    };
  });
}
function filasKDS() {
  const sala = SALA || 'LOCAL';
  const est = x => x.estado === 'anulado' ? 'ANULADO' : x.dev ? 'DEVUELTO' : ({ entregado: 'ENTREGADO', listo: 'LISTO', preparando: 'EN PREPARACION', pendiente: 'PENDIENTE' }[x.estado] || x.estado.toUpperCase());
  return Object.values(S.items).filter(x => x.est).sort((a, b) => a.tIng - b.tIng).map(x => {
    const P = S.pedidos[x.ped] || {};
    return {
      sesion: sala, fecha: fecha(x.tIng), pedido: P.n, mesa: P.mesa, item_id: x.id, plato: x.nombre, estacion: x.est,
      modificadores: [...(x.mods || []), ...(x.nota ? ['Nota: ' + x.nota] : [])].join('; '), estandar_min: x.std,
      hora_ingreso: fechaHora(x.tIng), hora_inicio: x.tIni ? fechaHora(x.tIni) : '', hora_listo: x.tLis ? fechaHora(x.tLis) : '', hora_despacho: x.tDes ? fechaHora(x.tDes) : '',
      devuelto: x.dev ? 'SI' : 'NO', motivo_devolucion: x.motivo || '', rehace_item: x.rehace || '', cocinero: x.cocinero || '', mozo: P.mozo, estado: est(x),
    };
  });
}
function exportarRPA() {
  const s = sello(), sala = SALA || 'LOCAL';
  descargar(`PM_POS_${sala}_${s}.csv`, csv(filasPOS(), ['sesion', 'fecha', 'pedido', 'mesa', 'item_id', 'plato', 'estacion', 'precio', 'canal', 'mozo', 'hora_venta', 'comprobante', 'medio_pago', 'pagado']));
  setTimeout(() => descargar(`PM_KDS_${sala}_${s}.csv`, csv(filasKDS(), ['sesion', 'fecha', 'pedido', 'mesa', 'item_id', 'plato', 'estacion', 'modificadores', 'estandar_min', 'hora_ingreso', 'hora_inicio', 'hora_listo', 'hora_despacho', 'devuelto', 'motivo_devolucion', 'rehace_item', 'cocinero', 'mozo', 'estado'])), 700);
  toast('Se descargaron 2 reportes: PM_POS y PM_KDS. El bot RPA los detecta en Descargas.', 'ok', 5000);
}

/* ================================================================ acciones de negocio */
function nuevoPedido({ mesa, canal, mozo, comensales, draft, ctaId, cliente }) {
  const t = ahora();
  let cta = null;
  if (!ctaId) {
    cta = { id: uid(), mesa: String(mesa), mozo, comensales: comensales || 1, t, estado: 'abierta', peds: [], cliente: cliente || '' };
    ctaId = cta.id;
  }
  const c = S.cuentas[ctaId] || cta;
  const ped = { id: uid(), n: (S.corr.pedido || 0) + 1, cta: ctaId, mesa: c.mesa, canal, mozo: mozo || c.mozo, t };
  const items = [];
  draft.forEach(l => {
    const pl = S.carta.find(x => x.id === l.id);
    for (let i = 0; i < l.qty; i++) items.push({
      id: uid(), ped: ped.id, cta: ctaId, plato: pl.id, nombre: pl.nombre, est: pl.est, std: pl.std, precio: pl.precio,
      mods: [...l.mods], nota: l.nota || '', tIng: t, tIni: null, tLis: null, tDes: null, estado: pl.est ? 'pendiente' : 'sinruta',
      dev: false, motivo: '', rehace: '', cambio: '', visto: true, cocinero: '',
    });
  });
  despachar('pedido', { cta, ped, items });
  return ped;
}
function devolverItem(id, motivo) {
  const x = S.items[id]; if (!x) return;
  const nuevo = { ...x, id: uid(), tIng: ahora(), tIni: null, tLis: null, tDes: null, estado: 'pendiente', dev: false, motivo: '', rehace: x.id, cambio: '', visto: true, cocinero: '', motivoRehace: motivo };
  despachar('devolver', { id, motivo, nuevo });
}

/* ================================================================ interfaz general */
let U = { mozo: localStorage.getItem('pmgc.mozo') || '', cocinero: {}, escala: +(localStorage.getItem('pmgc.escala') || 1), canal: 'todos', resumen: localStorage.getItem('pmgc.resumen') !== 'no', sel: null, draft: [], cat: '', tabCaja: 'pos', tabG: 'tablero', tabMozo: 'mesas', modo: null, nuevos: new Set(), vistosTickets: new Set() };
function ruta() {
  const h = location.hash.replace(/^#\/?/, '');
  const [vista, arg] = h.split('/');
  return { vista: vista || 'inicio', arg: arg || '' };
}
let rafPend = false;
function programarRender() { if (rafPend) return; rafPend = true; requestAnimationFrame(() => { rafPend = false; render(); }); }
function render() {
  const app = $('#app');
  const a = document.activeElement;
  if (a && app.contains(a) && a.matches('input[type=text],input[type=number],input:not([type]),textarea') && !a.dataset.vivo) { app.dataset.pend = '1'; return; }
  const r = ruta();
  document.body.dataset.vista = r.vista;
  if (r.vista === 'demo' && app.querySelector('.demo')) { pintarRed(); tic(); return; } // los iframes se actualizan solos
  const fn ={ inicio: vInicio, mozo: vMozo, caja: vCaja, cocina: vCocina, pase: vPase, gestion: vGestion, demo: vDemo }[r.vista] || vInicio;
  const y = (app.querySelector('.scroll') || {}).scrollTop;
  app.innerHTML = fn(r);
  if (y && app.querySelector('.scroll')) app.querySelector('.scroll').scrollTop = y;
  pintarRed(); tic();
  if (r.vista === 'gestion' && U.tabG === 'dispositivos') pintarQR();
}
document.addEventListener('focusout', () => setTimeout(() => { if ($('#app').dataset.pend) { delete $('#app').dataset.pend; programarRender(); } }, 50));
window.addEventListener('hashchange', () => { U.sel = null; U.draft = []; U.modo = null; render(); });

function tic() {
  const t = ahora();
  $$('[data-t0]').forEach(el => { el.textContent = mmss(t - +el.dataset.t0); });
  $$('[data-sem]').forEach(el => {
    const [t0, std] = el.dataset.sem.split('|').map(Number);
    const m = minDe(t - t0);
    const s = m <= std ? 'verde' : m <= std + (S.local.ambar || 5) ? 'ambar' : 'rojo';
    el.classList.remove('s-verde', 's-ambar', 's-rojo'); el.classList.add('s-' + s);
  });
  // la tarjeta toma el color del plato más atrasado
  $$('article.tk').forEach(a => {
    const its = $$('.ti[data-sem]', a);
    if (!its.length) return;
    const w = its.some(i => i.classList.contains('s-rojo')) ? 'rojo' : its.some(i => i.classList.contains('s-ambar')) ? 'ambar' : 'verde';
    if (!a.classList.contains('s-' + w)) { a.classList.remove('s-verde', 's-ambar', 's-rojo'); a.classList.add('s-' + w); }
  });
  $$('.reloj').forEach(el => { el.textContent = hhmm(t) + (S.reloj.vel > 1 ? ` ×${S.reloj.vel}` : ''); });
}
setInterval(tic, 1000);

function toast(msg, tipo = 'info', ms = 3200) {
  let box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast t-' + tipo; el.innerHTML = esc(msg);
  box.appendChild(el);
  setTimeout(() => el.classList.add('fuera'), ms);
  setTimeout(() => el.remove(), ms + 400);
}
function modal(html, cls = '') {
  cerrarModal();
  const m = document.createElement('div');
  m.className = 'modal-fondo'; m.id = 'modal';
  m.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  m.addEventListener('click', ev => { if (ev.target === m) cerrarModal(); });
  document.body.appendChild(m);
  const f = m.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30);
  return m;
}
function cerrarModal() { const m = $('#modal'); if (m) m.remove(); if ($('#app').dataset.pend) { delete $('#app').dataset.pend; programarRender(); } }

function barra(titulo, sub, extra = '') {
  return `<header class="barra">
    <a class="marca" href="#inicio" title="Inicio">${ICON.wave}<span><b>${esc(S.local.comercial)}</b><small>${esc(titulo)}</small></span></a>
    ${sub ? `<div class="barra-sub">${sub}</div>` : ''}
    <div class="barra-der">${extra}<span class="red"></span><span class="reloj"></span></div>
  </header>`;
}

/* ================================================================ vista: inicio */
function vInicio() {
  const tarjetas = [
    ['mozo', ICON.mozo, 'Comanda móvil', 'Tablet o celular del mozo: mesas, pedido con modificadores y aviso de plato listo.', 'AP-08'],
    ['caja', ICON.caja, 'Caja · POS', 'Mesas, cuenta, precuenta, cobro, comprobantes y cierre de caja. Integrado con cocina.', 'AP-01 · AP-02'],
    ['cocina/fria', ICON.chef, 'Cocina fría', 'KDS de ceviches y entradas frías con semáforo de tiempos.', 'AP-03'],
    ['cocina/caliente', ICON.chef, 'Cocina caliente', 'KDS de fondos, arroces y sopas con semáforo de tiempos.', 'AP-03'],
    ['cocina/bar', ICON.chef, 'Barra', 'KDS de bebidas: chicha, limonada, pisco sour.', 'AP-03'],
    ['cocina/todas', ICON.screen, 'Todas las estaciones', 'Vista del Jefe de Cocina: todas las comandas y la producción.', 'AP-03'],
    ['pase', ICON.pase, 'Pase y despacho', 'Avance de cada comanda por estación y despacho a la mesa.', 'AP-03'],
    ['gestion', ICON.chart, 'Gestión de cocina', 'Tablero de tiempos, P1, C1, P2, carta, personal, QR y reportes para el bot RPA.', 'AP-05 · AP-10'],
    ['demo', ICON.screen, 'Todo en una pantalla', 'Mozo, cocina y pase lado a lado para presentar con el proyector.', 'Demo'],
  ];
  return `<div class="inicio">
    <div class="ini-hero">
      <div class="ini-logo">${ICON.wave}</div>
      <div>
        <h1>Gestión de cocina · ${esc(S.local.comercial)}</h1>
        <p>Del POS a la cocina sin papel: la comanda llega sola a su estación, el semáforo prioriza, el mozo recibe el aviso y el bot RPA mide cada plato.</p>
        <div class="ini-sala">
          <span class="red"></span>
          ${SALA ? `<span class="chip">Código del local: <b>${SALA}</b></span>
            <button class="btn btn-sm btn-ghost" data-a="salir-sala">Salir del local</button>` :
      `<button class="btn btn-prim" data-a="crear-sala">Crear mi local (código para enlazar equipos)</button>
            <button class="btn btn-ghost" data-a="unir-sala">Unirme con un código</button>`}
        </div>
      </div>
    </div>
    <div class="ini-grid">${tarjetas.map(([h, ic, t, d, tag]) => `<a class="ini-card" href="#${h}"><span class="ini-ic">${ic}</span><span class="ini-tx"><b>${t}</b><small>${d}</small></span><span class="tag">${tag}</span></a>`).join('')}</div>
    <p class="ini-pie">Demostración académica del flujo POS → KDS → RPA propuesto con TOGAF para Puerto Máncora E.I.R.L. · Grupo 6 · v${APP_VER}. No reemplaza a INFOREST ni emite comprobantes ante SUNAT.</p>
  </div>`;
}

/* ================================================================ componente: armador de pedido (mozo y caja) */
function armadorHTML(compacto) {
  const cats = [...new Set(S.carta.map(c => c.cat))];
  const cat = U.cat || cats[0];
  const tot = sum(U.draft, l => l.qty * S.carta.find(c => c.id === l.id).precio);
  const n = sum(U.draft, l => l.qty);
  return `<div class="armador ${compacto ? 'compacto' : ''}">
    <div class="cats">${cats.map(c => `<button class="cat ${c === cat ? 'on' : ''}" data-a="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="prods scroll">${S.carta.filter(c => c.cat === cat).map(p => {
    const q = sum(U.draft.filter(l => l.id === p.id), l => l.qty);
    return `<button class="prod ${p.agotado ? 'agotado' : ''}" data-a="prod" data-id="${p.id}" ${p.agotado ? 'disabled' : ''}>
        <span class="prod-est" style="background:${p.est ? est(p.est).color : '#94a3b8'}"></span>
        <span class="prod-tx"><b>${esc(p.nombre)}</b><small>${p.agotado ? 'Agotado' : (p.est ? est(p.est).corto + ' · ' + p.std + ' min' : 'Sin ruta a cocina')}</small></span>
        <span class="prod-pr">${soles(p.precio)}</span>${q ? `<span class="prod-q">${q}</span>` : ''}
      </button>`;
  }).join('')}</div>
    <div class="draft">
      <div class="draft-lista">${U.draft.length ? U.draft.map((l, i) => {
    const p = S.carta.find(c => c.id === l.id);
    return `<div class="dl"><span class="dl-q">${l.qty}×</span><span class="dl-tx"><b>${esc(p.nombre)}</b>${l.mods.length ? `<em>${l.mods.map(esc).join(' · ')}</em>` : ''}${l.nota ? `<i>“${esc(l.nota)}”</i>` : ''}</span>
          <span class="dl-acc"><button class="ib" data-a="dl-edit" data-i="${i}" title="Modificadores">✎</button><button class="ib" data-a="dl-del" data-i="${i}" title="Quitar">✕</button></span></div>`;
  }).join('') : '<p class="vacio">Toca un plato para agregarlo. Puedes marcar modificadores y una nota.</p>'}</div>
      <div class="draft-pie"><span><b>${n}</b> ${n === 1 ? 'plato' : 'platos'} · ${soles(tot)}</span>
        <button class="btn btn-prim btn-lg" data-a="enviar" ${n ? '' : 'disabled'}>Enviar a cocina</button></div>
    </div>
  </div>`;
}
function hojaPlato(id, idx) {
  const p = S.carta.find(c => c.id === id);
  const l = idx != null ? U.draft[idx] : { id, qty: 1, mods: [], nota: '' };
  const m = modal(`<div class="m-cab"><div><h3>${esc(p.nombre)}</h3><small>${soles(p.precio)} · ${p.est ? est(p.est).nombre + ' · estándar ' + p.std + ' min' : 'Sin ruta: no llega a cocina'}</small></div><button class="ib" data-a="cerrar">✕</button></div>
    <div class="m-cuerpo">
      <label class="lbl">Modificadores</label>
      <div class="mods">${p.mods.map(md => `<button class="mod ${l.mods.includes(md) ? 'on' : ''}" data-m="${esc(md)}">${esc(md)}</button>`).join('')}</div>
      <label class="lbl" for="nota">Nota para cocina</label>
      <input id="nota" type="text" maxlength="80" placeholder="Ej.: para compartir, alérgico al maní" value="${esc(l.nota)}">
      <label class="lbl">Cantidad</label>
      <div class="qty"><button class="ib" data-q="-1">−</button><b id="q">${l.qty}</b><button class="ib" data-q="1">+</button></div>
    </div>
    <div class="m-pie"><button class="btn btn-ghost" data-a="cerrar">Cancelar</button><button class="btn btn-prim" id="ok-plato">${idx != null ? 'Guardar' : 'Agregar al pedido'}</button></div>`, 'hoja');
  const sel = new Set(l.mods); let q = l.qty;
  m.querySelectorAll('.mod').forEach(b => b.onclick = () => { const v = b.dataset.m; sel.has(v) ? sel.delete(v) : sel.add(v); b.classList.toggle('on'); });
  m.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { q = Math.max(1, Math.min(20, q + +b.dataset.q)); $('#q', m).textContent = q; });
  $('#ok-plato', m).onclick = () => {
    const nl = { id, qty: q, mods: p.mods.filter(x => sel.has(x)), nota: $('#nota', m).value.trim() };
    if (idx != null) U.draft[idx] = nl;
    else {
      const igual = U.draft.find(d => d.id === id && d.nota === nl.nota && d.mods.join() === nl.mods.join());
      igual ? igual.qty += q : U.draft.push(nl);
    }
    cerrarModal(); render();
  };
}

/* ================================================================ vista: comanda móvil (mozo) */
function vMozo() {
  const mozos = personasRol('mozo');
  if (!U.mozo || !mozos.some(m => m.nombre === U.mozo)) {
    return `<div class="movil">${barra('Comanda móvil')}
      <div class="login scroll"><h2>¿Quién eres?</h2><p class="muted">Cada mozo entra con su nombre (RF11). Toca el tuyo.</p>
      <div class="login-grid">${mozos.map(m => `<button class="login-b" data-a="soy" data-v="${esc(m.nombre)}"><span class="av">${esc(m.nombre.split(' ').map(x => x[0]).join(''))}</span>${esc(m.nombre)}</button>`).join('')}</div></div></div>`;
  }
  const avisos = S.avisos.filter(a => a.mozo === U.mozo && !a.leido);
  let cuerpo = '';
  if (U.modo === 'pedido') {
    const c = U.sel && S.cuentas[U.sel];
    const mesaTxt = c ? lugar(c.mesa) : lugar(U.mesaNueva);
    cuerpo = `<div class="sub-cab"><button class="ib" data-a="volver">${ICON.back}</button><div><b>${mesaTxt}</b><small>${c ? 'Agregar al pedido' : 'Pedido nuevo'}</small></div>
      ${!c ? `<div class="comensales">Comensales <button class="ib" data-a="com" data-v="-1">−</button><b>${U.comensales || 2}</b><button class="ib" data-a="com" data-v="1">+</button></div>` : ''}</div>
      ${armadorHTML(true)}`;
  } else if (U.modo === 'mesa' && U.sel && S.cuentas[U.sel]) {
    cuerpo = detalleMesaMozo(S.cuentas[U.sel]);
  } else if (U.tabMozo === 'avisos') {
    const todos = S.avisos.filter(a => a.mozo === U.mozo).slice(-30).reverse();
    cuerpo = `<div class="scroll pad">${todos.length ? todos.map(a => `<div class="aviso ${a.leido ? '' : 'nuevo'}" data-a="ir-mesa" data-v="${esc(a.mesa)}"><span class="av-ok">✓</span><div><b>Listo para recoger · ${lugar(a.mesa)}</b><small>${esc(a.texto)} · ${hhmm(a.t)}</small></div></div>`).join('') : '<p class="vacio">Aquí aparecen los platos que la cocina marca como listos.</p>'}</div>`;
  } else {
    cuerpo = `<div class="scroll pad">${mesasGridHTML('mozo')}
      <div class="llevar-fila"><button class="btn btn-ghost" data-a="nueva-llevar" data-v="LLEVAR">+ Para llevar</button></div></div>`;
  }
  const tabs = !U.modo ? `<nav class="tabs-pie">
      <button class="${U.tabMozo !== 'avisos' ? 'on' : ''}" data-a="tab-mozo" data-v="mesas">${ICON.home}<span>Mesas</span></button>
      <button class="${U.tabMozo === 'avisos' ? 'on' : ''}" data-a="tab-mozo" data-v="avisos">${ICON.bell}<span>Avisos${avisos.length ? ` <i class="badge">${avisos.length}</i>` : ''}</span></button>
    </nav>` : '';
  return `<div class="movil">${barra('Comanda móvil', `<span class="yo">${esc(U.mozo)} <button class="lnk" data-a="no-soy">cambiar</button></span>`)}
    ${avisos.length && U.tabMozo !== 'avisos' && !U.modo ? `<button class="banda-listo" data-a="ir-mesa" data-v="${esc(avisos[avisos.length - 1].mesa)}">${ICON.bell} ${avisos.length === 1 ? 'Un pedido listo' : avisos.length + ' pedidos listos'} para recoger · ${lugar(avisos[avisos.length - 1].mesa)}</button>` : ''}
    <main class="movil-main">${cuerpo}</main>${tabs}</div>`;
}
function mesasGridHTML(quien) {
  const zonas = agrupar(S.mesas, m => m.zona);
  const t = ahora();
  const html = Object.entries(zonas).map(([z, ms]) => `<h4 class="zona">${esc(z)}</h4><div class="mesas">${ms.map(m => {
    const c = cuentaAbiertaDeMesa(m.n);
    let cls = 'libre', info = `<small>${m.cap} pers.</small>`, extra = '';
    if (c) {
      const xs = itemsCuenta(c).filter(x => x.estado !== 'anulado');
      const listos = xs.filter(x => x.estado === 'listo').length;
      const pend = xs.filter(activo).length;
      cls = c.estado === 'cuenta' ? 'cuenta' : listos ? 'listo' : 'ocupada';
      info = `<small><span data-t0="${c.t}">${mmss(t - c.t)}</span> · ${esc(c.mozo.split(' ')[0])}</small>`;
      extra = listos ? `<span class="m-badge ok">${listos} listo${listos > 1 ? 's' : ''}</span>` : pend ? `<span class="m-badge">${pend} en cocina</span>` : c.estado === 'cuenta' ? '<span class="m-badge warn">Cuenta</span>' : '';
    }
    return `<button class="mesa m-${cls}" data-a="mesa" data-v="${m.n}" data-q="${quien}"><b>${m.n}</b>${info}${extra}</button>`;
  }).join('')}</div>`).join('');
  return html;
}
function chipEstado(x) {
  if (x.estado === 'sinruta') return '<span class="ce ce-gris">Sin ruta</span>';
  if (x.dev) return '<span class="ce ce-rojo">Devuelto</span>';
  return { pendiente: '<span class="ce">En cola</span>', preparando: '<span class="ce ce-azul">Preparando</span>', listo: '<span class="ce ce-verde">Listo</span>', entregado: '<span class="ce ce-gris">Entregado</span>', anulado: '<span class="ce ce-rojo">Anulado</span>' }[x.estado] || '';
}
function detalleMesaMozo(c) {
  const peds = (c.peds || []).map(id => S.pedidos[id]).filter(Boolean).sort((a, b) => a.t - b.t);
  const xs = itemsCuenta(c);
  const listos = xs.filter(x => x.estado === 'listo');
  const tot = totales(c);
  return `<div class="sub-cab"><button class="ib" data-a="volver">${ICON.back}</button><div><b>${lugar(c.mesa)}</b><small>${c.comensales} comensales · desde ${hhmm(c.t)} · <span data-t0="${c.t}"></span></small></div><b class="tot">${soles(tot.total)}</b></div>
  <div class="scroll pad">
    ${peds.map(P => `<div class="bloque"><div class="bloque-cab">Comanda #${pad3(P.n)} · ${hhmm(P.t)}${P.canal !== 'COMANDA MOVIL' ? ` · <span class="ce ce-warn">${esc(P.canal)}</span>` : ''}</div>
      ${itemsDe(P.id).sort((a, b) => a.tIng - b.tIng).map(x => `<div class="li ${x.estado}">
        <div class="li-tx"><b>${x.rehace ? '↻ ' : ''}${esc(x.nombre)}</b>${x.mods.length ? `<em>${x.mods.map(esc).join(' · ')}</em>` : ''}${x.nota ? `<i>“${esc(x.nota)}”</i>` : ''}${x.dev ? `<i class="rojo">Devuelto: ${esc(x.motivo)}</i>` : ''}</div>
        ${chipEstado(x)}
        <div class="li-acc">
          ${x.estado === 'listo' ? `<button class="btn btn-sm btn-ok" data-a="entregar" data-v="${x.id}">Entregar</button>` : ''}
          ${x.estado === 'entregado' && !x.dev && !x.rehace ? `<button class="btn btn-sm btn-ghost" data-a="devolver" data-v="${x.id}">Devolver</button>` : ''}
          ${x.estado === 'pendiente' ? `<button class="btn btn-sm btn-ghost" data-a="editar-item" data-v="${x.id}">Editar</button>` : ''}
          ${['pendiente', 'preparando'].includes(x.estado) ? `<button class="btn btn-sm btn-ghost rojo" data-a="anular" data-v="${x.id}">Anular</button>` : ''}
        </div></div>`).join('')}</div>`).join('')}
  </div>
  <div class="acc-pie">
    ${listos.length ? `<button class="btn btn-ok" data-a="entregar-todo" data-v="${c.id}">Entregar listos (${listos.length})</button>` : ''}
    <button class="btn btn-ghost" data-a="agregar" data-v="${c.id}">+ Agregar platos</button>
    ${c.estado === 'abierta' ? `<button class="btn btn-warn" data-a="pedir-cuenta" data-v="${c.id}">Pedir la cuenta</button>` : '<span class="ce ce-warn">Cuenta pedida a caja</span>'}
  </div>`;
}

/* ================================================================ vista: caja · POS */
function vCaja() {
  const tabs = [['pos', 'Punto de venta'], ['comprobantes', 'Comprobantes'], ['caja', 'Apertura y cierre']];
  let main = '';
  if (U.tabCaja === 'comprobantes') main = cajaComprobantes();
  else if (U.tabCaja === 'caja') main = cajaCierre();
  else {
    const c = U.sel && S.cuentas[U.sel];
    const pendientes = Object.values(S.cuentas).filter(c => c.estado !== 'pagada' && !/^\d+$/.test(c.mesa));
    let der;
    if (U.modo === 'pedido') {
      der = `<div class="panel-cab"><button class="ib" data-a="volver">${ICON.back}</button><div><b>${c ? lugar(c.mesa) : lugar(U.mesaNueva)}</b><small>${c ? 'Agregar al pedido' : 'Pedido nuevo desde caja'}</small></div></div>
        <div class="origen">
          <label><input type="radio" name="org" value="CAJA" ${U.origen !== 'TAL' ? 'checked' : ''} data-a="origen" data-v="CAJA"> Venta en caja</label>
          <label title="El mozo trajo el pedido escrito en papel"><input type="radio" name="org" value="TAL" ${U.origen === 'TAL' ? 'checked' : ''} data-a="origen" data-v="TAL"> Pedido desde talonario</label>
          ${U.origen === 'TAL' || /^\d+$/.test(U.mesaNueva || (c && c.mesa) || '') ? `<select data-a="mozo-caja" class="sel-sm">${personasRol('mozo').map(m => `<option ${U.mozoCaja === m.nombre ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select>` : ''}
        </div>
        ${armadorHTML(false)}`;
    } else if (c) der = cuentaCaja(c);
    else der = `<div class="panel-vacio">${ICON.caja}<p>Elige una mesa para ver su cuenta, o crea un pedido para llevar o delivery.</p></div>`;
    main = `<div class="pos">
      <section class="pos-izq scroll">
        <div class="pos-res">${resumenSalon()}</div>
        ${mesasGridHTML('caja')}
        <h4 class="zona">Para llevar y delivery</h4>
        <div class="mesas">${pendientes.map(c => `<button class="mesa m-${c.estado === 'cuenta' ? 'cuenta' : 'ocupada'}" data-a="cuenta" data-v="${c.id}"><b>${c.mesa === 'LLEVAR' ? 'LL' : 'DL'}</b><small>${esc(c.cliente || lugar(c.mesa))}</small></button>`).join('')}
          <button class="mesa m-nueva" data-a="nueva-llevar" data-v="LLEVAR"><b>+</b><small>Para llevar</small></button>
          <button class="mesa m-nueva" data-a="nueva-llevar" data-v="DELIVERY"><b>+</b><small>Delivery propio</small></button></div>
      </section>
      <section class="pos-der">${der}</section></div>`;
  }
  return `<div class="desk">${barra('Caja · POS', `<nav class="tabs">${tabs.map(([k, v]) => `<button class="${U.tabCaja === k ? 'on' : ''}" data-a="tab-caja" data-v="${k}">${v}</button>`).join('')}</nav>`)}
    <main class="desk-main">${main}</main></div>`;
}
function resumenSalon() {
  const cs = Object.values(S.cuentas).filter(c => c.estado !== 'pagada');
  const m = metricas();
  return `<div class="mini"><b>${cs.filter(c => /^\d+$/.test(c.mesa)).length}/${S.mesas.length}</b><small>mesas ocupadas</small></div>
    <div class="mini"><b>${cs.filter(c => c.estado === 'cuenta').length}</b><small>piden cuenta</small></div>
    <div class="mini"><b>${m.enCola.length}</b><small>platos en cocina</small></div>
    <div class="mini"><b>${soles(m.cobrado)}</b><small>cobrado hoy</small></div>`;
}
function cuentaCaja(c) {
  const xs = cobrables(c);
  const g = Object.values(agrupar(xs, x => x.nombre + '|' + x.mods.join() + '|' + x.nota));
  const tot = totales(c);
  const peds = (c.peds || []).map(id => S.pedidos[id]);
  const talon = peds.some(P => P && P.canal === 'CAJA (TALONARIO)');
  return `<div class="panel-cab"><div><b>${lugar(c.mesa)}</b><small>${esc(c.mozo)} · ${c.comensales} pers. · abierta ${hhmm(c.t)} · <span data-t0="${c.t}"></span></small></div>
      ${c.estado === 'cuenta' ? '<span class="ce ce-warn">Pidió la cuenta</span>' : ''}${talon ? '<span class="ce ce-rojo" title="El bot RPA lo reporta">Talonario</span>' : ''}</div>
    <div class="cuenta scroll">${g.map(xs => {
    const x = xs[0];
    return `<div class="cl"><span class="cl-q">${xs.length}</span><span class="cl-tx"><b>${esc(x.nombre)}</b>${x.mods.length ? `<em>${x.mods.map(esc).join(' · ')}</em>` : ''}<span class="cl-est">${xs.map(chipEstado).join('')}</span></span><span class="cl-pr">${soles(sum(xs, y => y.precio))}</span></div>`;
  }).join('') || '<p class="vacio">Sin platos.</p>'}</div>
    <div class="totales">
      <div><span>Op. gravada</span><span>${soles(tot.base)}</span></div>
      <div><span>IGV ${tot.tasa} %</span><span>${soles(tot.igv)}</span></div>
      ${tot.desc ? `<div class="rojo"><span>Descuento${c.desc.motivo ? ' · ' + esc(c.desc.motivo) : ''}</span><span>− ${soles(tot.desc)}</span></div>` : ''}
      <div class="total"><span>Total</span><span>${soles(tot.total)}</span></div>
    </div>
    <div class="acc-pie">
      <button class="btn btn-ghost" data-a="agregar" data-v="${c.id}">+ Pedido</button>
      <button class="btn btn-ghost" data-a="precuenta" data-v="${c.id}">${ICON.print} Precuenta</button>
      <button class="btn btn-ghost" data-a="descuento" data-v="${c.id}">Descuento</button>
      <button class="btn btn-prim btn-lg" data-a="cobrar" data-v="${c.id}" ${xs.length ? '' : 'disabled'}>Cobrar ${soles(tot.total)}</button>
    </div>`;
}
function cajaComprobantes() {
  const cs = [...S.comprobantes].reverse();
  return `<div class="pad scroll full"><div class="tabla-box"><table class="tabla"><thead><tr><th>Comprobante</th><th>Hora</th><th>Lugar</th><th>Cliente</th><th>Medio</th><th class="r">Total</th><th></th></tr></thead><tbody>
    ${cs.map(k => `<tr><td><b>${esc(k.serie)}-${String(k.num).padStart(6, '0')}</b> <small class="muted">${esc(k.tipo)}</small></td><td>${hhmm(k.t)}</td><td>${esc(lugar(k.mesa))}</td><td>${esc(k.cliente || 'Clientes varios')}</td><td>${esc(k.medio)}</td><td class="r">${soles(k.total)}</td><td><button class="btn btn-sm btn-ghost" data-a="reimprimir" data-v="${k.id}">${ICON.print}</button></td></tr>`).join('') || '<tr><td colspan="7" class="vacio">Todavía no hay comprobantes.</td></tr>'}
  </tbody></table></div></div>`;
}
function resumenCaja() {
  const ks = S.comprobantes;
  const porMedio = MEDIOS.map(m => [m, sum(ks.filter(k => k.medio === m), k => k.total)]);
  const porTipo = ['Boleta', 'Factura', 'Nota de venta'].map(t => [t, ks.filter(k => k.tipo === t).length, sum(ks.filter(k => k.tipo === t), k => k.total)]);
  const efectivo = (S.caja.fondo || 0) + sum(ks.filter(k => k.medio === 'Efectivo'), k => k.total);
  return { ks, porMedio, porTipo, efectivo, total: sum(ks, k => k.total), desc: sum(ks, k => k.desc || 0) };
}
function cajaCierre() {
  const r = resumenCaja();
  return `<div class="pad scroll full"><div class="cierre">
    <div class="card"><h3>Caja ${S.caja.abierta ? '<span class="ce ce-verde">Abierta</span>' : '<span class="ce ce-gris">Cerrada</span>'}</h3>
      <p class="muted">Cajero: ${esc(S.caja.cajero)} · apertura ${hhmm(S.caja.tAbre)} · fondo ${soles(S.caja.fondo)}</p>
      <div class="kv"><span>Comprobantes emitidos</span><b>${r.ks.length}</b></div>
      <div class="kv"><span>Total cobrado</span><b>${soles(r.total)}</b></div>
      <div class="kv"><span>Descuentos</span><b>${soles(r.desc)}</b></div>
      <div class="kv"><span>Efectivo esperado en caja</span><b>${soles(r.efectivo)}</b></div>
      <div class="fila-btn"><button class="btn btn-ghost" data-a="reporte-x">${ICON.print} Reporte X</button>
      ${S.caja.abierta ? '<button class="btn btn-warn" data-a="cerrar-caja">Cerrar caja (reporte Z)</button>' : '<button class="btn btn-prim" data-a="abrir-caja">Abrir caja</button>'}
      <button class="btn btn-ghost" data-a="cierre-csv">${ICON.download} Cierre en CSV</button></div></div>
    <div class="card"><h3>Por medio de pago</h3>${r.porMedio.map(([m, v]) => `<div class="kv"><span>${m}</span><b>${soles(v)}</b></div>`).join('')}</div>
    <div class="card"><h3>Por comprobante</h3>${r.porTipo.map(([t, n, v]) => `<div class="kv"><span>${t} (${n})</span><b>${soles(v)}</b></div>`).join('')}</div>
  </div></div>`;
}
function abrirCobro(cid) {
  const c = S.cuentas[cid]; const tot = totales(c);
  if (!S.caja.abierta) { toast('Abre la caja antes de cobrar (Apertura y cierre).', 'warn'); return; }
  const m = modal(`<div class="m-cab"><div><h3>Cobrar ${lugar(c.mesa)}</h3><small>${cobrables(c).length} platos · total ${soles(tot.total)}</small></div><button class="ib" data-a="cerrar">✕</button></div>
    <div class="m-cuerpo">
      <label class="lbl">Comprobante</label>
      <div class="seg" id="tipo">${['Boleta', 'Factura', 'Nota de venta'].map((t, i) => `<button class="${i === 0 ? 'on' : ''}" data-v="${t}">${t}</button>`).join('')}</div>
      <div id="doc" class="doc"><input id="doc-n" type="text" placeholder="DNI (opcional hasta S/ 700)" maxlength="11"><input id="doc-r" type="text" placeholder="Nombre del cliente (opcional)"></div>
      <label class="lbl">Medio de pago</label>
      <div class="seg" id="medio">${MEDIOS.map((t, i) => `<button class="${i === 0 ? 'on' : ''}" data-v="${t}">${t}</button>`).join('')}</div>
      <div id="efe" class="efe"><label>Recibido <input id="rec" type="number" step="0.10" min="0" value="${Math.ceil(tot.total / 10) * 10}"></label><span>Vuelto <b id="vuelto"></b></span></div>
      <div class="total-grande">${soles(tot.total)}</div>
    </div>
    <div class="m-pie"><button class="btn btn-ghost" data-a="cerrar">Cancelar</button><button class="btn btn-prim btn-lg" id="emitir">Emitir y cobrar</button></div>`);
  let tipo = 'Boleta', medio = 'Efectivo';
  const vuelto = () => { const v = +$('#rec', m).value - tot.total; $('#vuelto', m).textContent = v >= 0 ? soles(v) : 'falta ' + soles(-v); };
  vuelto(); $('#rec', m).oninput = vuelto;
  $$('#tipo button', m).forEach(b => b.onclick = () => {
    $$('#tipo button', m).forEach(x => x.classList.remove('on')); b.classList.add('on'); tipo = b.dataset.v;
    $('#doc-n', m).placeholder = tipo === 'Factura' ? 'RUC (11 dígitos)' : tipo === 'Boleta' ? 'DNI (obligatorio desde S/ 700)' : 'Documento (opcional)';
    $('#doc-r', m).placeholder = tipo === 'Factura' ? 'Razón social' : 'Nombre del cliente (opcional)';
  });
  $$('#medio button', m).forEach(b => b.onclick = () => { $$('#medio button', m).forEach(x => x.classList.remove('on')); b.classList.add('on'); medio = b.dataset.v; $('#efe', m).style.display = medio === 'Efectivo' ? '' : 'none'; });
  $('#emitir', m).onclick = () => {
    const doc = $('#doc-n', m).value.trim(), rs = $('#doc-r', m).value.trim();
    if (tipo === 'Factura' && (!/^\d{11}$/.test(doc) || !rs)) { toast('La factura necesita RUC de 11 dígitos y razón social.', 'warn'); return; }
    if (tipo === 'Boleta' && tot.total > 700 && !/^\d{8}$/.test(doc)) { toast('Desde S/ 700 la boleta lleva DNI del cliente.', 'warn'); return; }
    if (medio === 'Efectivo' && +$('#rec', m).value < tot.total) { toast('El monto recibido no alcanza.', 'warn'); return; }
    const letra = tipo === 'Factura' ? 'F' : tipo === 'Boleta' ? 'B' : 'N';
    const comp = { id: uid(), tipo, letra, serie: letra === 'F' ? 'F001' : letra === 'B' ? 'B001' : 'NV01', num: (S.corr[letra] || 0) + 1, t: ahora(), mesa: c.mesa, cta: c.id, doc, cliente: rs, medio, total: tot.total, base: tot.base, igv: tot.igv, desc: tot.desc, recibido: medio === 'Efectivo' ? +$('#rec', m).value : tot.total, items: cobrables(c).map(x => ({ n: x.nombre, p: x.precio })) };
    despachar('cobrar', { cta: c.id, comp });
    cerrarModal(); U.sel = null; render();
    imprimir(ticketComprobante(comp));
    toast(`${tipo} ${comp.serie}-${String(comp.num).padStart(6, '0')} emitida. Mesa liberada en todos los equipos.`, 'ok', 4500);
  };
}
function ticketBase(titulo, cuerpo) {
  return `<div class="tk"><div class="tk-c"><b>${esc(S.local.nombre)}</b><br>RUC ${esc(S.local.ruc)}<br>${esc(S.local.dir)}</div><div class="tk-t">${titulo}</div>${cuerpo}<div class="tk-c tk-pie">Demostración académica · no válido ante SUNAT<br>Gracias por su visita</div></div>`;
}
function ticketComprobante(k) {
  const g = Object.values(agrupar(k.items, i => i.n + i.p));
  return ticketBase(`${esc(k.tipo).toUpperCase()} ELECTRÓNICA<br>${k.serie}-${String(k.num).padStart(6, '0')}`,
    `<div class="tk-l">${fechaHora(k.t)} · ${esc(lugar(k.mesa))}</div>${k.doc ? `<div class="tk-l">${k.tipo === 'Factura' ? 'RUC' : 'DOC'}: ${esc(k.doc)} ${esc(k.cliente)}</div>` : ''}<hr>
    ${g.map(xs => `<div class="tk-r"><span>${xs.length} ${esc(xs[0].n)}</span><span>${(xs.length * xs[0].p).toFixed(2)}</span></div>`).join('')}<hr>
    <div class="tk-r"><span>Op. gravada</span><span>${k.base.toFixed(2)}</span></div><div class="tk-r"><span>IGV</span><span>${k.igv.toFixed(2)}</span></div>
    ${k.desc ? `<div class="tk-r"><span>Descuento</span><span>-${k.desc.toFixed(2)}</span></div>` : ''}
    <div class="tk-r tk-tot"><span>TOTAL S/</span><span>${k.total.toFixed(2)}</span></div><div class="tk-r"><span>${esc(k.medio)}</span><span>${k.recibido.toFixed(2)}</span></div>
    ${k.medio === 'Efectivo' ? `<div class="tk-r"><span>Vuelto</span><span>${(k.recibido - k.total).toFixed(2)}</span></div>` : ''}`);
}
function imprimir(html) {
  const m = modal(`<div class="m-cab"><h3>Vista de impresión</h3><button class="ib" data-a="cerrar">✕</button></div><div class="m-cuerpo prev">${html}</div>
    <div class="m-pie"><button class="btn btn-ghost" data-a="cerrar">Cerrar</button><button class="btn btn-prim" id="imp">${ICON.print} Imprimir</button></div>`, 'chico');
  $('#imp', m).onclick = () => { $('#print').innerHTML = html; window.print(); };
}

/* ================================================================ vista: KDS (cocina) */
function ticketsEstacion(estId) {
  const items = Object.values(S.items).filter(x => x.est && (estId === 'todas' || x.est === estId));
  const porPed = agrupar(items, x => x.ped);
  const ts = [];
  Object.entries(porPed).forEach(([ped, xs]) => {
    const P = S.pedidos[ped]; if (!P) return;
    if (U.canal !== 'todos' && ((U.canal === 'salon' && !/^\d+$/.test(P.mesa)) || (U.canal === 'llevar' && P.mesa !== 'LLEVAR') || (U.canal === 'delivery' && P.mesa !== 'DELIVERY'))) return;
    const vivos = xs.filter(x => activo(x) || (x.cambio && !x.visto));
    if (!vivos.length) return;
    const act = xs.filter(activo);
    const t0 = act.length ? Math.min(...act.map(x => x.tIng)) : Math.min(...vivos.map(x => x.tIng));
    const peor = act.reduce((w, x) => PESO[semaforo(x)] > PESO[w] ? semaforo(x) : w, 'verde');
    const mostrar = xs.filter(x => activo(x) || (x.cambio && !x.visto) || (x.estado === 'listo' && act.length));
    ts.push({ P, xs: mostrar, t0, peor, act });
  });
  return ts.sort((a, b) => a.t0 - b.t0);
}
function terminadas(estId) {
  const items = Object.values(S.items).filter(x => x.est && (estId === 'todas' || x.est === estId) && x.tLis && !['anulado', 'devuelto'].includes(x.estado));
  return Object.entries(agrupar(items, x => x.ped)).map(([ped, xs]) => ({ P: S.pedidos[ped], xs, tLis: Math.max(...xs.map(x => x.tLis)) }))
    .filter(o => o.P && !Object.values(S.items).some(x => x.ped === o.P.id && x.est && (estId === 'todas' || x.est === estId) && activo(x)))
    .sort((a, b) => b.tLis - a.tLis).slice(0, 12);
}
function vCocina(r) {
  const estId = ['fria', 'caliente', 'bar', 'todas'].includes(r.arg) ? r.arg : 'todas';
  const E = est(estId);
  const tickets = ticketsEstacion(estId);
  const conteo = id => ticketsEstacion(id).length;
  const items = Object.values(S.items).filter(x => x.est && (estId === 'todas' || x.est === estId));
  const cola = items.filter(x => x.estado === 'pendiente').length, prep = items.filter(x => x.estado === 'preparando').length;
  const atras = items.filter(x => activo(x) && semaforo(x) === 'rojo').length;
  const hechos = items.filter(x => x.tLis);
  const pr = prom(hechos.slice(-40), x => minDe(x.tLis - x.tIng));
  const cocineros = estId === 'todas' ? personasRol('jefe de cocina').concat(personasRol('cocina')) : personasRol('cocina', estId);
  const yo = U.cocinero[estId] || (cocineros[0] && cocineros[0].nombre) || '';
  U.cocinero[estId] = yo;
  const resumen = Object.values(agrupar(items.filter(activo), x => x.nombre + '|' + x.estado)).map(xs => ({ n: xs.length, nombre: xs[0].nombre, estado: xs[0].estado, est: xs[0].est }))
    .sort((a, b) => b.n - a.n);
  const resumenPlatos = Object.values(agrupar(resumen, x => x.nombre)).map(g => ({ nombre: g[0].nombre, est: g[0].est, cola: sum(g.filter(x => x.estado === 'pendiente'), x => x.n), prep: sum(g.filter(x => x.estado === 'preparando'), x => x.n) })).sort((a, b) => (b.cola + b.prep) - (a.cola + a.prep));
  const t = ahora();
  const nuevo = [];
  tickets.forEach(tk => { const k = tk.P.id + estId; if (!U.vistosTickets.has(k)) { U.vistosTickets.add(k); if (performance.now() > 2500) nuevo.push(k); } });
  return `<div class="kds" style="--esc:${U.escala}">
    <header class="kds-barra">
      <a class="marca" href="#inicio">${ICON.wave}<span><b>KDS · ${esc(E ? E.nombre : 'Todas las estaciones')}</b><small>Gestión de cocina · ${esc(S.local.comercial)}</small></span></a>
      <nav class="kds-est">${[['todas', 'Todas'], ...ESTACIONES.map(e => [e.id, e.corto])].map(([id, n]) => `<a href="#cocina/${id}" class="${id === estId ? 'on' : ''}" ${id !== 'todas' ? `style="--c:${est(id).color}"` : ''}>${n}<i>${conteo(id)}</i></a>`).join('')}</nav>
      <nav class="kds-canal">${[['todos', 'Todo'], ['salon', 'Salón'], ['llevar', 'Llevar'], ['delivery', 'Delivery']].map(([k, n]) => `<button class="${U.canal === k ? 'on' : ''}" data-a="canal" data-v="${k}">${n}</button>`).join('')}</nav>
      <div class="kds-stats"><span><b>${cola}</b> en cola</span><span><b>${prep}</b> preparando</span><span class="${atras ? 'rojo' : ''}"><b>${atras}</b> atrasados</span><span><b>${pr == null ? '—' : fmt1(pr)}</b> min prom.</span></div>
      <div class="kds-acc">
        <select class="kds-yo" data-a="cocinero" data-v="${estId}" title="Cocinero en turno (RF11)">${cocineros.map(c => `<option ${c.nombre === yo ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select>
        <button class="kb ${U.resumen ? 'on' : ''}" data-a="resumen" title="Resumen de producción">${ICON.list}</button>
        <button class="kb" data-a="agotados" data-v="${estId}" title="Agotados">${ICON.ban}</button>
        <button class="kb" data-a="recuperar" data-v="${estId}" title="Recuperar comanda terminada">${ICON.undo}</button>
        <button class="kb" data-a="letra" data-v="-1" title="Letra más chica">A−</button><button class="kb" data-a="letra" data-v="1" title="Letra más grande">A+</button>
        <button class="kb" data-a="sonido" title="Sonido">${SONIDO ? ICON.sound : ICON.mute}</button>
        <button class="kb" data-a="pantalla" title="Pantalla completa">${ICON.full}</button>
        <span class="red"></span><span class="reloj kds-reloj"></span>
      </div>
    </header>
    <div class="kds-cuerpo ${U.resumen ? 'con-res' : ''}">
      <main class="tickets">${tickets.length ? tickets.map(tk => ticketHTML(tk, estId, t, nuevo.includes(tk.P.id + estId))).join('') : `<div class="kds-vacio">${ICON.chef}<p>Sin comandas pendientes en ${esc(E ? E.nombre.toLowerCase() : 'cocina')}.</p><small>Los pedidos de la comanda móvil y de la caja aparecen aquí en segundos.</small></div>`}</main>
      ${U.resumen ? `<aside class="kds-res"><h4>Producción pendiente</h4>${resumenPlatos.length ? resumenPlatos.map(x => `<div class="rp"><span class="rp-n">${x.cola + x.prep}</span><span class="rp-tx">${esc(x.nombre)}<small>${x.cola ? x.cola + ' en cola' : ''}${x.cola && x.prep ? ' · ' : ''}${x.prep ? x.prep + ' preparando' : ''}</small></span>${estId === 'todas' ? `<i style="background:${est(x.est).color}"></i>` : ''}</div>`).join('') : '<p class="vacio">Nada pendiente.</p>'}
        <h4>Agotados</h4>${S.carta.filter(c => c.agotado && (estId === 'todas' || c.est === estId)).map(c => `<div class="rp agot">${esc(c.nombre)}</div>`).join('') || '<p class="vacio">Ninguno.</p>'}</aside>` : ''}
    </div>
    <footer class="kds-pie"><span class="ley"><i class="s-verde"></i>Dentro del estándar</span><span class="ley"><i class="s-ambar"></i>Hasta ${S.local.ambar} min más</span><span class="ley"><i class="s-rojo"></i>Atrasado</span><span class="sep"></span><span>Toca un plato para avanzar: en cola → preparando → listo</span></footer>
  </div>`;
}
function ticketHTML(tk, estId, t, esNuevo) {
  const P = tk.P;
  const grupos = Object.values(agrupar(tk.xs, x => [x.nombre, x.mods.join(), x.nota, x.estado, x.rehace ? 'R' : '', x.cambio && !x.visto ? x.cambio : '', x.est].join('|')));
  const cambios = tk.xs.filter(x => x.cambio && !x.visto);
  const hayPend = tk.act.some(x => x.estado === 'pendiente');
  const canal = P.mesa === 'LLEVAR' ? '<span class="tk-canal llevar">Para llevar</span>' : P.mesa === 'DELIVERY' ? '<span class="tk-canal delivery">Delivery</span>' : '';
  const origen = P.canal === 'CAJA (TALONARIO)' ? '<span class="tk-canal talon">Talonario</span>' : P.canal === 'CAJA' ? '<span class="tk-canal caja">Caja</span>' : '';
  return `<article class="tk s-${tk.peor} ${esNuevo ? 'nuevo' : ''}">
    <div class="tk-cab">
      <div class="tk-mesa"><b>${/^\d+$/.test(P.mesa) ? 'Mesa ' + P.mesa : P.mesa === 'LLEVAR' ? 'Llevar' : 'Delivery'}</b><span>#${pad3(P.n)}</span></div>
      <div class="tk-tiempo" data-t0="${tk.t0}">${mmss(t - tk.t0)}</div>
      <div class="tk-meta">${esc(P.mozo)} · ${hhmm(P.t)} ${canal}${origen}</div>
    </div>
    <ul class="tk-items">${grupos.map(g => {
    const x = g[0];
    const ids = g.map(y => y.id).join(',');
    const cls = x.cambio === 'ANULADO' && !x.visto ? 'anulado' : x.estado;
    return `<li class="ti ti-${cls}" ${activo(x) ? `data-a="avanzar" data-v="${ids}"` : ''} ${activo(x) ? `data-sem="${x.tIng}|${x.std}"` : ''}>
        <span class="ti-q">${g.length}</span>
        <span class="ti-tx"><b>${esc(x.nombre)}</b>
          ${x.rehace ? `<span class="flag rehacer">Rehacer · ${esc(x.motivoRehace || '')}</span>` : ''}
          ${x.cambio && !x.visto ? `<span class="flag ${x.cambio === 'ANULADO' ? 'anul' : 'modif'}">${x.cambio === 'ANULADO' ? 'Anulado' : 'Modificado'}</span>` : ''}
          ${x.mods.length ? `<span class="ti-mods">${x.mods.map(esc).join(' · ')}</span>` : ''}
          ${x.nota ? `<span class="ti-nota">“${esc(x.nota)}”</span>` : ''}
        </span>
        ${estId === 'todas' ? `<i class="ti-est" style="background:${est(x.est).color}" title="${est(x.est).nombre}"></i>` : ''}
        <span class="ti-st">${x.estado === 'pendiente' ? '○' : x.estado === 'preparando' ? '◐' : x.estado === 'listo' ? '●' : ''}</span>
      </li>`;
  }).join('')}</ul>
    <div class="tk-acc">
      ${cambios.length ? `<button class="tb tb-warn" data-a="visto" data-v="${cambios.map(x => x.id).join(',')}">Entendido</button>` : ''}
      ${hayPend ? `<button class="tb" data-a="iniciar" data-v="${tk.act.filter(x => x.estado === 'pendiente').map(x => x.id).join(',')}">Iniciar</button>` : ''}
      ${tk.act.length ? `<button class="tb tb-ok" data-a="listo" data-v="${tk.act.map(x => x.id).join(',')}">Listo ✓</button>` : ''}
    </div>
  </article>`;
}

/* ================================================================ vista: pase */
function vPase() {
  const t = ahora();
  const activos = Object.values(S.pedidos).map(P => ({ P, xs: itemsDe(P.id).filter(x => x.est && !['anulado', 'devuelto'].includes(x.estado)) }))
    .filter(o => o.xs.some(x => x.estado !== 'entregado')).sort((a, b) => a.P.t - b.P.t);
  return `<div class="desk pase">${barra('Pase y despacho', `<span class="muted">${activos.length} comandas en curso</span>`)}
    <main class="pad scroll full"><div class="pase-grid">${activos.map(({ P, xs }) => {
    const listos = xs.filter(x => x.estado === 'listo');
    const completo = xs.every(x => ['listo', 'entregado'].includes(x.estado));
    const t0 = Math.min(...xs.map(x => x.tIng));
    return `<article class="pc ${completo ? 'completo' : ''}">
        <div class="pc-cab"><div><b>${lugar(P.mesa)}</b><small>#${pad3(P.n)} · ${esc(P.mozo)}</small></div><span class="pc-t" data-t0="${t0}">${mmss(t - t0)}</span></div>
        <div class="pc-est">${ESTACIONES.map(E => { const ys = xs.filter(x => x.est === E.id); if (!ys.length) return ''; const ok = ys.filter(x => ['listo', 'entregado'].includes(x.estado)).length; return `<span class="pe ${ok === ys.length ? 'ok' : ''}" style="--c:${E.color}">${E.corto} ${ok}/${ys.length}</span>`; }).join('')}</div>
        <ul>${xs.map(x => `<li class="${x.estado}"><span>${esc(x.nombre)}${x.rehace ? ' <em>(rehacer)</em>' : ''}</span>${chipEstado(x)}</li>`).join('')}</ul>
        ${listos.length ? `<button class="btn ${completo ? 'btn-ok' : 'btn-ghost'} btn-blk" data-a="despachar" data-v="${listos.map(x => x.id).join(',')}">${completo ? 'Despachar todo' : 'Despachar listos'} (${listos.length})</button>` : '<div class="pc-esp">Esperando cocina…</div>'}
      </article>`;
  }).join('') || '<p class="vacio">No hay comandas en curso.</p>'}</div></main></div>`;
}

/* ================================================================ vista: gestión de cocina (tablero) */
function vGestion() {
  const tabs = [['tablero', 'Tablero'], ['carta', 'Carta y estaciones'], ['personal', 'Personal y mesas'], ['dispositivos', 'Dispositivos (QR)'], ['ajustes', 'Ajustes']];
  const cont = { tablero: gTablero, carta: gCarta, personal: gPersonal, dispositivos: gDispositivos, ajustes: gAjustes }[U.tabG] || gTablero;
  return `<div class="desk">${barra('Gestión de cocina', `<nav class="tabs">${tabs.map(([k, v]) => `<button class="${U.tabG === k ? 'on' : ''}" data-a="tab-g" data-v="${k}">${v}</button>`).join('')}</nav>`)}
    <main class="desk-main"><div class="pad scroll full">${cont()}</div></main></div>`;
}
function kpi(titulo, valor, meta, sub, bueno) {
  const est = valor == null ? 'gris' : bueno ? 'ok' : 'warn';
  return `<div class="kpi k-${est}"><small>${titulo}</small><b>${valor == null ? '—' : valor}</b>${meta ? `<span class="meta">${meta}</span>` : ''}<em>${sub || ''}</em></div>`;
}
function gTablero() {
  const m = metricas();
  const maxB = Math.max(1, ...m.buckets.map(b => b.n));
  const maxE = Math.max(1, ...m.porEst.map(e => Math.max(e.prep || 0, e.std || 0)));
  const horas = Object.keys(m.porHora).map(Number).sort((a, b) => a - b);
  const maxH = Math.max(1, ...Object.values(m.porHora));
  return `<div class="g-acc">
      <button class="btn btn-prim" data-a="exportar">${ICON.download} Reportes para el bot RPA (POS + KDS)</button>
      <button class="btn btn-ghost" data-a="simular">Cargar día de ejemplo (hora punta)</button>
      <button class="btn btn-ghost" data-a="nuevo-dia">Empezar día nuevo</button>
    </div>
    <div class="kpis">
      ${kpi('P1 · Comandas ruteadas por el KDS', pctTxt(m.P1), 'Meta 100 %', `${m.ruteados.length} de ${m.vendidos.length} platos vendidos`, m.P1 >= 100)}
      ${kpi('C1 · Pedidos en 25 min o menos', pctTxt(m.C1), 'Meta 95 %', `${m.aTiempo.length} de ${m.cerrados.length} pedidos atendidos`, m.C1 >= 95)}
      ${kpi('P2 · Platos sin devolución', pctTxt(m.P2), 'Meta 98 %', `${m.devueltos.length} devueltos de ${m.entregados.length} entregados`, m.P2 >= 98)}
      ${kpi('Preparación promedio', m.prepProm == null ? null : fmt1(m.prepProm) + ' min', '', 'del ingreso al plato listo', true)}
      ${kpi('Tiempo por pedido', m.leadProm == null ? null : fmt1(m.leadProm) + ' min', 'Meta ≤ 25', 'del pedido al último plato entregado', m.leadProm != null && m.leadProm <= 25)}
      ${kpi('Pedidos de salón por comanda móvil', m.salonN ? pctTxt(100 * m.movil / m.salonN) : null, 'Sin talonario', `${m.talon.length} pedido(s) digitado(s) desde talonario`, !m.talon.length)}
      ${kpi('Venta del día', soles(m.venta), '', `${m.pedsN} comandas · cobrado ${soles(m.cobrado)}`, true)}
      ${kpi('En cocina ahora', String(m.enCola.length), '', `${m.atrasados} atrasado(s)`, !m.atrasados)}
    </div>
    <div class="graf-grid">
      <div class="card"><h3>Tiempo de preparación por estación</h3><p class="muted">Promedio del ingreso al plato listo frente al estándar de la carta.</p>
        ${m.porEst.map(e => `<div class="hb"><span class="hb-l">${e.E.nombre}<small>${e.n} platos · ${pctTxt(e.ok)} a tiempo</small></span>
          <span class="hb-bar"><i style="width:${100 * (e.prep || 0) / maxE}%;background:${e.E.color}"></i><u style="left:${100 * (e.std || 0) / maxE}%" title="Estándar"></u></span>
          <b>${e.prep == null ? '—' : fmt1(e.prep) + ' min'}</b></div>`).join('')}
        <p class="nota-g"><u class="std-ej"></u> línea = estándar promedio de los platos preparados</p></div>
      <div class="card"><h3>Pedidos por tiempo total de atención</h3><p class="muted">Del pedido al último plato entregado. La meta es 25 minutos.</p>
        <div class="vb">${m.buckets.map(b => `<div class="vb-c ${b.a >= 25 ? 'fuera' : ''}"><span class="vb-n">${b.n}</span><i style="height:${100 * b.n / maxB}%"></i><small>${b.a === 0 ? '≤10' : b.b === 999 ? '>30' : b.a + '–' + b.b}</small></div>`).join('')}</div>
        <p class="nota-g">minutos · ${m.aTiempo.length} pedidos dentro de la meta, ${m.cerrados.length - m.aTiempo.length} fuera</p></div>
      <div class="card"><h3>Comandas por hora</h3><p class="muted">Carga de la cocina a lo largo del día.</p>
        <div class="vb">${horas.map(h => `<div class="vb-c"><span class="vb-n">${m.porHora[h]}</span><i style="height:${100 * m.porHora[h] / maxH}%"></i><small>${h}:00</small></div>`).join('') || '<p class="vacio">Sin comandas.</p>'}</div></div>
    </div>
    <div class="graf-grid dos">
      <div class="card"><h3>Platos frente a su tiempo estándar</h3><div class="tabla-box"><table class="tabla"><thead><tr><th>Plato</th><th>Estación</th><th class="r">Platos</th><th class="r">Estándar</th><th class="r">Promedio</th><th class="r">A tiempo</th></tr></thead><tbody>
        ${m.porPlato.slice(0, 12).map(p => `<tr><td>${esc(p.nombre)}</td><td><span class="dot" style="background:${est(p.est).color}"></span>${est(p.est).corto}</td><td class="r">${p.n}</td><td class="r">${p.std} min</td><td class="r ${p.prep > p.std + S.local.ambar ? 'rojo' : p.prep > p.std ? 'ambar' : ''}">${fmt1(p.prep)} min</td><td class="r">${pctTxt(p.ok)}</td></tr>`).join('') || '<tr><td colspan="6" class="vacio">Sin datos todavía.</td></tr>'}
      </tbody></table></div></div>
      <div class="card"><h3>Equipo de cocina</h3><div class="tabla-box"><table class="tabla"><thead><tr><th>Cocinero</th><th class="r">Platos</th><th class="r">Antes del rojo</th></tr></thead><tbody>
        ${m.porCocinero.map(c => `<tr><td>${esc(c.nombre)}</td><td class="r">${c.n}</td><td class="r">${pctTxt(c.ok)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Sin datos todavía.</td></tr>'}
      </tbody></table></div>
      <h3 class="mt">Alertas para el bot RPA</h3>
      <ul class="alertas">${[
      ...m.talon.map(P => `${lugar(P.mesa)} · comanda #${pad3(P.n)} digitada en caja desde talonario (${esc(P.mozo)}).`),
      ...m.vendidos.filter(x => !x.est).map(x => `${esc(x.nombre)} se vendió sin estación: no llegó a cocina.`),
      ...m.devueltos.map(x => `${lugar((S.pedidos[x.ped] || {}).mesa)} · devolvieron ${esc(x.nombre)} (${esc(x.motivo)}).`),
    ].slice(0, 8).map(a => `<li>${a}</li>`).join('') || '<li class="ok">Sin alertas: todo pasó por el KDS.</li>'}</ul></div>
    </div>`;
}
function gCarta() {
  return `<div class="card"><h3>Carta, estación y tiempo estándar</h3><p class="muted">Cada plato debe tener su estación. Si queda «Sin ruta», se vende pero no llega a cocina y el bot RPA lo reporta (riesgo ED1). La carta es referencial.</p>
    <div class="tabla-box"><table class="tabla edit"><thead><tr><th>Plato</th><th>Categoría</th><th class="r">Precio S/</th><th>Estación</th><th class="r">Estándar (min)</th><th>Agotado</th></tr></thead><tbody>
    ${S.carta.map((c, i) => `<tr><td><input type="text" data-c="${i}" data-k="nombre" value="${esc(c.nombre)}"></td><td><input type="text" data-c="${i}" data-k="cat" value="${esc(c.cat)}"></td>
      <td class="r"><input type="number" step="0.5" data-c="${i}" data-k="precio" value="${c.precio}"></td>
      <td><select data-c="${i}" data-k="est"><option value="">Sin ruta</option>${ESTACIONES.map(e => `<option value="${e.id}" ${c.est === e.id ? 'selected' : ''}>${e.nombre}</option>`).join('')}</select></td>
      <td class="r"><input type="number" min="1" data-c="${i}" data-k="std" value="${c.std}"></td><td><input type="checkbox" data-c="${i}" data-k="agotado" ${c.agotado ? 'checked' : ''}></td></tr>`).join('')}
    </tbody></table></div>
    <div class="fila-btn"><button class="btn btn-ghost" data-a="plato-nuevo">+ Plato</button><button class="btn btn-prim" data-a="guardar-carta">Guardar y enviar a todos los equipos</button></div></div>`;
}
function gPersonal() {
  return `<div class="graf-grid dos"><div class="card"><h3>Personal</h3><p class="muted">Cada persona entra con su nombre (RF11). Los cocineros se asignan a su estación.</p>
    <div class="tabla-box"><table class="tabla edit"><thead><tr><th>Nombre</th><th>Rol</th><th>Estación</th></tr></thead><tbody>
    ${S.personal.map((p, i) => `<tr><td><input type="text" data-p="${i}" data-k="nombre" value="${esc(p.nombre)}"></td>
      <td><select data-p="${i}" data-k="rol">${['mozo', 'cocina', 'jefe de cocina', 'caja'].map(r => `<option ${p.rol === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
      <td><select data-p="${i}" data-k="est"><option value="">—</option>${ESTACIONES.map(e => `<option value="${e.id}" ${p.est === e.id ? 'selected' : ''}>${e.nombre}</option>`).join('')}</select></td></tr>`).join('')}
    </tbody></table></div><div class="fila-btn"><button class="btn btn-ghost" data-a="persona-nueva">+ Persona</button><button class="btn btn-prim" data-a="guardar-personal">Guardar</button></div></div>
    <div class="card"><h3>Mesas</h3><p class="muted">${S.mesas.length} mesas: ${Object.entries(agrupar(S.mesas, m => m.zona)).map(([z, ms]) => `${ms.length} en ${z.toLowerCase()}`).join(' y ')}.</p>
    <div class="mesas chicas">${S.mesas.map(m => `<span class="mesa m-libre"><b>${m.n}</b><small>${m.cap} pers.</small></span>`).join('')}</div></div></div>`;
}
function gDispositivos() {
  if (!SALA) return `<div class="card"><h3>Dispositivos</h3><p>Para enlazar tablets, celulares y monitores primero crea el código del local.</p><button class="btn btn-prim" data-a="crear-sala">Crear mi local</button></div>`;
  const base = location.origin + location.pathname + '?sala=' + SALA;
  const ds = [['mozo', 'Comanda móvil (mozos)'], ['cocina/fria', 'Cocina fría'], ['cocina/caliente', 'Cocina caliente'], ['cocina/bar', 'Barra'], ['pase', 'Pase'], ['caja', 'Caja · POS']];
  return `<div class="card"><h3>Enlazar equipos con QR · local ${SALA}</h3><p class="muted">Escanea cada código con el equipo que corresponde. Arriba debe decir «En línea». ${location.protocol === 'file:' ? '<b class="rojo">Abriste la app como archivo: publícala (GitHub Pages) para usar los QR.</b>' : ''}</p>
    <div class="qr-grid">${ds.map(([h, n]) => `<div class="qr"><div class="qr-img" data-qr="${esc(base + '#' + h)}"></div><b>${n}</b><a href="${esc(base + '#' + h)}" target="_blank" rel="noopener">${esc(h)}</a></div>`).join('')}</div></div>`;
}
function pintarQR() {
  $$('[data-qr]').forEach(el => {
    try { const q = window.qrcode(0, 'M'); q.addData(el.dataset.qr); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { el.textContent = 'QR no disponible'; }
  });
}
function gAjustes() {
  const L = S.local;
  return `<div class="graf-grid dos"><div class="card"><h3>Datos del local</h3>
    <label class="lbl">Razón social<input type="text" id="aj-nombre" value="${esc(L.nombre)}"></label>
    <label class="lbl">Nombre comercial<input type="text" id="aj-com" value="${esc(L.comercial)}"></label>
    <label class="lbl">RUC<input type="text" id="aj-ruc" value="${esc(L.ruc)}" maxlength="11"></label>
    <label class="lbl">Dirección<input type="text" id="aj-dir" value="${esc(L.dir)}"></label>
    <div class="dos-col"><label class="lbl">IGV %<input type="number" id="aj-igv" value="${L.igv}"></label><label class="lbl">Meta por mesa (min)<input type="number" id="aj-meta" value="${L.meta}"></label><label class="lbl">Margen ámbar (min)<input type="number" id="aj-ambar" value="${L.ambar}"></label></div>
    <div class="fila-btn"><button class="btn btn-prim" data-a="guardar-local">Guardar</button></div></div>
    <div class="card"><h3>Velocidad del reloj (para demostraciones)</h3><p class="muted">Con ×10 cada minuto real son 10 minutos del restaurante: el semáforo cambia de color en segundos. En el servicio real se usa ×1.</p>
    <div class="seg">${[1, 5, 10, 20, 30].map(v => `<button class="${S.reloj.vel === v ? 'on' : ''}" data-a="velocidad" data-v="${v}">×${v}</button>`).join('')}</div>
    <label class="lbl">Hora del restaurante para el simulacro<span class="fila-btn" style="margin:0"><input type="time" id="aj-hora" value="${hhmm(ahora())}" style="max-width:140px"><button class="btn btn-ghost" data-a="fijar-hora">Fijar hora</button><button class="btn btn-ghost" data-a="hora-real">Hora real</button></span></label>
    <h3 class="mt">Respaldo</h3><p class="muted">Descarga o restaura todo el estado del local (carta, personal, pedidos del día).</p>
    <div class="fila-btn"><button class="btn btn-ghost" data-a="respaldo">${ICON.download} Descargar respaldo</button><label class="btn btn-ghost">Restaurar<input type="file" accept=".json" id="restaurar" hidden></label></div></div></div>`;
}

/* ================================================================ vista: todo en una pantalla */
function vDemo() {
  const q = location.search || (SALA ? '?sala=' + SALA : '');
  const src = h => location.pathname + q + '#' + h;
  return `<div class="demo">${barra('Todo en una pantalla', '<span class="muted">Mozo, cocina y pase sincronizados en vivo</span>')}
    <div class="demo-grid"><div class="tel"><iframe src="${src('mozo')}" title="Comanda móvil"></iframe></div>
    <iframe class="d-kds" src="${src('cocina/todas')}" title="KDS"></iframe>
    <iframe class="d-pase" src="${src('pase')}" title="Pase"></iframe></div></div>`;
}

/* ================================================================ simulación de un día de hora punta */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function simularDia(seed = 7) {
  const r = mulberry(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  const N = 46;
  const n = estadoBase();
  n.local = S.local; n.carta = S.carta.map(c => ({ ...c, agotado: false })); n.personal = S.personal; n.mesas = S.mesas; n.reloj = S.reloj;
  const d = new Date(ahora());
  if (d.getHours() * 60 + d.getMinutes() < 15 * 60 + 50) d.setDate(d.getDate() - 1); // el día de ejemplo siempre queda en el pasado
  d.setHours(12, 50, 0, 0);
  const base = d.getTime();
  const mozos = n.personal.filter(p => p.rol === 'mozo').map(p => p.nombre);
  const coc = id => n.personal.filter(p => p.rol === 'cocina' && p.est === id).map(p => p.nombre);
  const food = n.carta.filter(c => c.est && c.est !== 'bar'), beb = n.carta.filter(c => c.est === 'bar');
  const libreDesde = {};
  let corr = 0, nb = 0, nf = 0, nn = 0;
  const M = 60000;
  for (let i = 0; i < N; i++) {
    const tIng = base + Math.round((i / N) * 160 * M + r() * 3 * M);
    const hora = (tIng - base) / M; // 0..165
    const carga = Math.exp(-Math.pow((hora - 75) / 40, 2)); // pico 14:05
    let mesa = null;
    const llevar = r() < 0.1;
    if (!llevar) {
      const libres = n.mesas.map(m => m.n).filter(m => !(libreDesde[m] > tIng));
      mesa = libres.length ? pick(libres) : pick(n.mesas).n;
    } else mesa = r() < 0.6 ? 'LLEVAR' : 'DELIVERY';
    const mozo = /^\d+$/.test(mesa) ? mozos[(+mesa - 1) % mozos.length] : 'Patricia León';
    const canal = i === 21 ? 'CAJA (TALONARIO)' : /^\d+$/.test(mesa) ? 'COMANDA MOVIL' : 'CAJA';
    const com = 1 + Math.floor(r() * 4);
    const cta = { id: uid(), mesa: String(mesa), mozo, comensales: com, t: tIng, estado: 'abierta', peds: [], cliente: '' };
    const ped = { id: uid(), n: ++corr, cta: cta.id, mesa: cta.mesa, canal, mozo, t: tIng };
    n.cuentas[cta.id] = cta; n.pedidos[ped.id] = ped; cta.peds.push(ped.id);
    const platos = [];
    const nf2 = Math.max(1, Math.min(4, com + (r() < 0.3 ? -1 : 0)));
    for (let k = 0; k < nf2; k++) platos.push(pick(food));
    for (let k = 0; k < Math.floor(r() * 2.2); k++) platos.push(pick(beb));
    let finPed = tIng;
    const lentoMesa = r() < 0.14 ? 9 + r() * 7 : 0;
    platos.forEach((pl, k) => {
      const espera = (0.2 + r() * 1.6 + carga * (1 + r() * 3)) * M;
      const prep = pl.std * (0.62 + r() * 0.5 + carga * 0.12) * M + (k === 0 ? lentoMesa * M : 0);
      const tIni = tIng + espera, tLis = tIni + prep, tDes = tLis + (0.4 + r() * 2.2) * M;
      const mods = r() < 0.4 ? [pick(pl.mods)] : [];
      const x = {
        id: uid(), ped: ped.id, cta: cta.id, plato: pl.id, nombre: pl.nombre, est: pl.est, std: pl.std, precio: pl.precio, mods, nota: r() < 0.08 ? 'Para compartir' : '',
        tIng, tIni, tLis, tDes, estado: 'entregado', dev: false, motivo: '', rehace: '', cambio: '', visto: true, cocinero: pick(coc(pl.est)),
      };
      n.items[x.id] = x; finPed = Math.max(finPed, tDes);
      if (pl.est !== 'bar' && r() < 0.025) {
        x.dev = true; x.motivo = pick(MOTIVOS_DEV.slice(0, 3)); x.estado = 'devuelto'; x.tDev = tDes + M;
        const ti = tDes + 1.5 * M, tl = ti + pl.std * 0.7 * M + M;
        const y = { ...x, id: uid(), dev: false, motivo: '', estado: 'entregado', rehace: x.id, motivoRehace: x.motivo, tIng: ti, tIni: ti + 0.5 * M, tLis: tl, tDes: tl + M, cocinero: pick(coc(pl.est)) };
        n.items[y.id] = y; finPed = Math.max(finPed, y.tDes);
      }
    });
    libreDesde[mesa] = finPed + 22 * M;
    // cobro
    const tot = sum(Object.values(n.items).filter(x => x.ped === ped.id && !x.rehace), x => x.precio);
    const tipo = r() < 0.18 ? 'Factura' : r() < 0.9 ? 'Boleta' : 'Nota de venta';
    const letra = tipo === 'Factura' ? 'F' : tipo === 'Boleta' ? 'B' : 'N';
    const num = letra === 'F' ? ++nf : letra === 'B' ? ++nb : ++nn;
    const medio = pick(['Efectivo', 'Tarjeta', 'Tarjeta', 'Yape', 'Yape', 'Plin']);
    const tasa = n.local.igv || 18;
    const comp = { id: uid(), tipo, letra, serie: letra === 'F' ? 'F001' : letra === 'B' ? 'B001' : 'NV01', num, t: finPed + (8 + r() * 15) * M, mesa: cta.mesa, cta: cta.id, doc: letra === 'F' ? '20' + String(Math.floor(r() * 1e9)).padStart(9, '0') : '', cliente: letra === 'F' ? 'Empresa cliente S.A.C.' : '', medio, total: tot, base: tot / (1 + tasa / 100), igv: tot - tot / (1 + tasa / 100), desc: 0, recibido: medio === 'Efectivo' ? Math.ceil(tot / 10) * 10 : tot, items: [] };
    n.comprobantes.push(comp); cta.estado = 'pagada'; cta.tPago = comp.t; cta.comp = comp.id;
  }
  n.comprobantes.sort((a, b) => a.t - b.t);
  n.corr = { pedido: corr, B: nb, F: nf, N: nn };
  despachar('reemplazar', { S: n });
  toast(`Día de ejemplo cargado (${fecha(base)}): ${N} comandas de hora punta entre las 12:50 y las 15:35.`, 'ok', 4500);
}

/* ================================================================ acciones de la interfaz */
const ACC = {
  'crear-sala': () => { const c = 'PM' + Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join(''); cambiarSala(c); toast('Local creado: ' + c + '. Enlaza los equipos desde Gestión → Dispositivos.', 'ok', 5000); },
  'unir-sala': () => {
    const m = modal(`<div class="m-cab"><h3>Unirme a un local</h3><button class="ib" data-a="cerrar">✕</button></div><div class="m-cuerpo"><label class="lbl">Código del local<input id="cod" type="text" placeholder="PM4K7Q" autofocus></label></div><div class="m-pie"><button class="btn btn-prim" id="ok">Unirme</button></div>`, 'chico');
    $('#ok', m).onclick = () => { const v = $('#cod', m).value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length >= 4) { cerrarModal(); cambiarSala(v); } };
  },
  'salir-sala': () => cambiarSala(''),
  cerrar: () => cerrarModal(),
  soy: el => { U.mozo = el.dataset.v; localStorage.setItem('pmgc.mozo', U.mozo); render(); },
  'no-soy': () => { U.mozo = ''; localStorage.removeItem('pmgc.mozo'); render(); },
  'tab-mozo': el => { U.tabMozo = el.dataset.v; if (U.tabMozo === 'avisos') { const ids = S.avisos.filter(a => a.mozo === U.mozo && !a.leido).map(a => a.id); if (ids.length) despachar('aviso-leido', { ids }); } render(); },
  'ir-mesa': el => { const c = cuentaAbiertaDeMesa(el.dataset.v); const ids = S.avisos.filter(a => a.mozo === U.mozo && !a.leido).map(a => a.id); if (ids.length) despachar('aviso-leido', { ids }); if (c) { U.sel = c.id; U.modo = 'mesa'; U.tabMozo = 'mesas'; } render(); },
  mesa: el => {
    const c = cuentaAbiertaDeMesa(el.dataset.v);
    if (el.dataset.q === 'mozo') {
      if (c) { U.sel = c.id; U.modo = 'mesa'; } else { U.sel = null; U.mesaNueva = el.dataset.v; U.modo = 'pedido'; U.draft = []; U.comensales = 2; }
    } else {
      if (c) { U.sel = c.id; U.modo = null; } else { U.sel = null; U.mesaNueva = el.dataset.v; U.modo = 'pedido'; U.draft = []; U.origen = 'TAL'; U.mozoCaja = personasRol('mozo')[0].nombre; }
    }
    render();
  },
  cuenta: el => { U.sel = el.dataset.v; U.modo = null; render(); },
  'nueva-llevar': el => { U.sel = null; U.mesaNueva = el.dataset.v; U.modo = 'pedido'; U.draft = []; U.origen = 'CAJA'; U.comensales = 1; render(); },
  volver: () => { U.modo = U.modo === 'pedido' && U.sel ? (ruta().vista === 'mozo' ? 'mesa' : null) : null; if (!U.modo && ruta().vista === 'mozo') U.sel = null; U.draft = []; render(); },
  com: el => { U.comensales = Math.max(1, Math.min(12, (U.comensales || 2) + +el.dataset.v)); render(); },
  cat: el => { U.cat = el.dataset.v; render(); },
  prod: el => hojaPlato(el.dataset.id),
  'dl-edit': el => hojaPlato(U.draft[+el.dataset.i].id, +el.dataset.i),
  'dl-del': el => { U.draft.splice(+el.dataset.i, 1); render(); },
  origen: el => { U.origen = el.dataset.v; render(); },
  enviar: () => {
    if (!U.draft.length) return;
    const v = ruta().vista;
    const c = U.sel && S.cuentas[U.sel];
    let canal = 'COMANDA MOVIL', mozo = U.mozo;
    if (v === 'caja') { canal = U.origen === 'TAL' ? 'CAJA (TALONARIO)' : 'CAJA'; mozo = U.origen === 'TAL' || /^\d+$/.test((c && c.mesa) || U.mesaNueva) ? (U.mozoCaja || personasRol('mozo')[0].nombre) : (S.caja.cajero || 'Caja'); }
    const sinRuta = U.draft.filter(l => !S.carta.find(p => p.id === l.id).est);
    const P = nuevoPedido({ mesa: c ? c.mesa : U.mesaNueva, canal, mozo, comensales: U.comensales || 1, draft: U.draft, ctaId: c ? c.id : null });
    toast(`Comanda #${pad3(P.n)} enviada a cocina · ${lugar(P.mesa)}${sinRuta.length ? ' · ' + sinRuta.length + ' plato(s) sin ruta no llegan a cocina' : ''}`, sinRuta.length ? 'warn' : 'ok');
    U.draft = []; U.sel = P.cta; U.modo = v === 'mozo' ? 'mesa' : null; render();
  },
  entregar: el => despachar('estado', { ids: [el.dataset.v], estado: 'entregado', quien: U.mozo }),
  'entregar-todo': el => { const ids = itemsCuenta(S.cuentas[el.dataset.v]).filter(x => x.estado === 'listo').map(x => x.id); despachar('estado', { ids, estado: 'entregado', quien: U.mozo }); toast('Platos entregados en la mesa.', 'ok'); },
  devolver: el => {
    const x = S.items[el.dataset.v];
    const m = modal(`<div class="m-cab"><div><h3>Devolver a cocina</h3><small>${esc(x.nombre)}</small></div><button class="ib" data-a="cerrar">✕</button></div>
      <div class="m-cuerpo"><label class="lbl">Motivo (RF09)</label><div class="mods">${MOTIVOS_DEV.map(mo => `<button class="mod" data-m="${esc(mo)}">${esc(mo)}</button>`).join('')}</div></div>`, 'hoja');
    m.querySelectorAll('.mod').forEach(b => b.onclick = () => { devolverItem(x.id, b.dataset.m); cerrarModal(); toast('El plato vuelve a cocina como «Rehacer».', 'warn'); });
  },
  anular: el => {
    const x = S.items[el.dataset.v];
    if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = '¿Seguro?'; setTimeout(() => { if (el.isConnected) { el.dataset.ok = ''; el.textContent = 'Anular'; } }, 2500); return; }
    despachar('anular', { id: x.id }); toast(`${x.nombre} anulado. Cocina lo ve tachado hasta confirmar.`, 'warn');
  },
  'editar-item': el => {
    const x = S.items[el.dataset.v]; const p = S.carta.find(c => c.id === x.plato);
    const m = modal(`<div class="m-cab"><div><h3>Editar ${esc(x.nombre)}</h3><small>La cocina lo verá como «Modificado» (RF08)</small></div><button class="ib" data-a="cerrar">✕</button></div>
      <div class="m-cuerpo"><div class="mods">${p.mods.map(md => `<button class="mod ${x.mods.includes(md) ? 'on' : ''}" data-m="${esc(md)}">${esc(md)}</button>`).join('')}</div>
      <label class="lbl">Nota<input id="nota" type="text" value="${esc(x.nota)}"></label></div>
      <div class="m-pie"><button class="btn btn-prim" id="ok">Guardar cambio</button></div>`, 'hoja');
    const sel = new Set(x.mods);
    m.querySelectorAll('.mod').forEach(b => b.onclick = () => { const v = b.dataset.m; sel.has(v) ? sel.delete(v) : sel.add(v); b.classList.toggle('on'); });
    $('#ok', m).onclick = () => { despachar('modificar', { id: x.id, mods: p.mods.filter(v => sel.has(v)), nota: $('#nota', m).value.trim() }); cerrarModal(); };
  },
  agregar: el => { U.sel = el.dataset.v; U.modo = 'pedido'; U.draft = []; const c = S.cuentas[U.sel]; U.origen = 'TAL'; U.mozoCaja = c.mozo; render(); },
  'pedir-cuenta': el => { despachar('pedir-cuenta', { cta: el.dataset.v }); toast('La caja recibió el pedido de cuenta.', 'ok'); },
  'tab-caja': el => { U.tabCaja = el.dataset.v; U.sel = null; U.modo = null; render(); },
  'mozo-caja': () => { },
  precuenta: el => {
    const c = S.cuentas[el.dataset.v]; const tot = totales(c);
    const g = Object.values(agrupar(cobrables(c), x => x.nombre));
    imprimir(ticketBase('PRECUENTA<br><small>No es comprobante de pago</small>', `<div class="tk-l">${fechaHora(ahora())} · ${esc(lugar(c.mesa))} · ${esc(c.mozo)}</div><hr>
      ${g.map(xs => `<div class="tk-r"><span>${xs.length} ${esc(xs[0].nombre)}</span><span>${sum(xs, x => x.precio).toFixed(2)}</span></div>`).join('')}<hr>
      ${tot.desc ? `<div class="tk-r"><span>Descuento</span><span>-${tot.desc.toFixed(2)}</span></div>` : ''}<div class="tk-r tk-tot"><span>TOTAL S/</span><span>${tot.total.toFixed(2)}</span></div>`));
  },
  descuento: el => {
    const c = S.cuentas[el.dataset.v];
    const m = modal(`<div class="m-cab"><h3>Descuento</h3><button class="ib" data-a="cerrar">✕</button></div><div class="m-cuerpo">
      <div class="dos-col"><label class="lbl">Tipo<select id="dt"><option value="%">Porcentaje</option><option value="S/">Monto S/</option></select></label><label class="lbl">Valor<input id="dv" type="number" min="0" value="10"></label></div>
      <label class="lbl">Motivo<select id="dm"><option>Cliente frecuente</option><option>Cortesía</option><option>Reclamo atendido</option><option>Promoción</option></select></label></div>
      <div class="m-pie"><button class="btn btn-ghost" id="quitar">Quitar descuento</button><button class="btn btn-prim" id="ok">Aplicar</button></div>`, 'chico');
    $('#ok', m).onclick = () => { despachar('descuento', { cta: c.id, desc: { tipo: $('#dt', m).value, valor: +$('#dv', m).value, motivo: $('#dm', m).value } }); cerrarModal(); };
    $('#quitar', m).onclick = () => { despachar('descuento', { cta: c.id, desc: null }); cerrarModal(); };
  },
  cobrar: el => abrirCobro(el.dataset.v),
  reimprimir: el => imprimir(ticketComprobante(S.comprobantes.find(k => k.id === el.dataset.v))),
  'reporte-x': () => { const r = resumenCaja(); imprimir(ticketBase('REPORTE X (parcial)', `<div class="tk-l">${fechaHora(ahora())} · ${esc(S.caja.cajero)}</div><hr>${r.porTipo.map(([t, n, v]) => `<div class="tk-r"><span>${t} (${n})</span><span>${v.toFixed(2)}</span></div>`).join('')}<hr>${r.porMedio.map(([m, v]) => `<div class="tk-r"><span>${m}</span><span>${v.toFixed(2)}</span></div>`).join('')}<hr><div class="tk-r tk-tot"><span>TOTAL</span><span>${r.total.toFixed(2)}</span></div><div class="tk-r"><span>Efectivo esperado</span><span>${r.efectivo.toFixed(2)}</span></div>`)); },
  'cerrar-caja': el => {
    if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Toca otra vez para confirmar'; return; }
    const r = resumenCaja(); despachar('caja', { caja: { abierta: false, tCierre: ahora() } });
    imprimir(ticketBase('REPORTE Z (cierre)', `<div class="tk-l">${fechaHora(ahora())}</div><hr>${r.porMedio.map(([m, v]) => `<div class="tk-r"><span>${m}</span><span>${v.toFixed(2)}</span></div>`).join('')}<hr><div class="tk-r tk-tot"><span>TOTAL</span><span>${r.total.toFixed(2)}</span></div>`));
  },
  'abrir-caja': () => despachar('caja', { caja: { abierta: true, tAbre: ahora() } }),
  'cierre-csv': () => descargar(`PM_CIERRE_CAJA_${SALA || 'LOCAL'}_${sello()}.csv`, csv(S.comprobantes.map(k => ({ comprobante: k.serie + '-' + String(k.num).padStart(6, '0'), tipo: k.tipo, hora: fechaHora(k.t), lugar: lugar(k.mesa), medio: k.medio, total: k.total.toFixed(2), igv: k.igv.toFixed(2), descuento: (k.desc || 0).toFixed(2) })), ['comprobante', 'tipo', 'hora', 'lugar', 'medio', 'total', 'igv', 'descuento'])),
  canal: el => { U.canal = el.dataset.v; render(); },
  avanzar: el => {
    const ids = el.dataset.v.split(','); const x = S.items[ids[0]];
    const sig = x.estado === 'pendiente' ? 'preparando' : 'listo';
    despachar('estado', { ids, estado: sig, quien: U.cocinero[ruta().arg] || '' });
  },
  iniciar: el => despachar('estado', { ids: el.dataset.v.split(','), estado: 'preparando', quien: U.cocinero[ruta().arg] || '' }),
  listo: el => { despachar('estado', { ids: el.dataset.v.split(','), estado: 'listo', quien: U.cocinero[ruta().arg] || '' }); },
  visto: el => despachar('visto', { ids: el.dataset.v.split(',') }),
  resumen: () => { U.resumen = !U.resumen; localStorage.setItem('pmgc.resumen', U.resumen ? 'si' : 'no'); render(); },
  letra: el => { U.escala = Math.max(0.8, Math.min(1.6, U.escala + 0.1 * +el.dataset.v)); localStorage.setItem('pmgc.escala', U.escala); render(); },
  sonido: () => { SONIDO = !SONIDO; localStorage.setItem('pmgc.sonido', SONIDO ? 'si' : 'no'); if (SONIDO) beep('nuevo'); render(); },
  pantalla: () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } },
  agotados: el => {
    const id = el.dataset.v;
    const m = modal(`<div class="m-cab"><div><h3>Agotados</h3><small>Se bloquean al instante en la comanda móvil y en la caja</small></div><button class="ib" data-a="cerrar">✕</button></div>
      <div class="m-cuerpo">${S.carta.filter(c => id === 'todas' || c.est === id).map(c => `<label class="ag"><input type="checkbox" data-id="${c.id}" ${c.agotado ? 'checked' : ''}> ${esc(c.nombre)}</label>`).join('')}</div>`, 'hoja');
    m.querySelectorAll('input').forEach(i => i.onchange = () => { despachar('agotado', { id: i.dataset.id, val: i.checked }); toast(`${S.carta.find(c => c.id === i.dataset.id).nombre}: ${i.checked ? 'agotado' : 'disponible'}`, i.checked ? 'warn' : 'ok'); });
  },
  recuperar: el => {
    const ts = terminadas(el.dataset.v);
    const m = modal(`<div class="m-cab"><div><h3>Recuperar comanda</h3><small>Vuelve a la pantalla si se marcó «Listo» por error</small></div><button class="ib" data-a="cerrar">✕</button></div>
      <div class="m-cuerpo">${ts.map(o => `<div class="rec"><div><b>${lugar(o.P.mesa)} · #${pad3(o.P.n)}</b><small>${o.xs.map(x => esc(x.nombre)).join(', ')} · listo ${hhmm(o.tLis)}</small></div>${o.xs.some(x => x.estado === 'listo') ? `<button class="btn btn-sm btn-ghost" data-ids="${o.xs.filter(x => x.estado === 'listo').map(x => x.id).join(',')}">Recuperar</button>` : '<span class="ce ce-gris">Entregado</span>'}</div>`).join('') || '<p class="vacio">No hay comandas terminadas.</p>'}</div>`, 'hoja');
    m.querySelectorAll('[data-ids]').forEach(b => b.onclick = () => { despachar('estado', { ids: b.dataset.ids.split(','), estado: 'preparando' }); cerrarModal(); });
  },
  despachar: el => { despachar('estado', { ids: el.dataset.v.split(','), estado: 'entregado', quien: 'Pase' }); toast('Despachado a la mesa.', 'ok'); },
  'tab-g': el => { U.tabG = el.dataset.v; render(); },
  exportar: () => exportarRPA(),
  simular: el => { if (el.dataset.ok !== '1' && Object.keys(S.pedidos).length) { el.dataset.ok = '1'; el.textContent = 'Reemplaza los pedidos de hoy. Toca otra vez'; return; } simularDia(); },
  'nuevo-dia': el => {
    if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Borra pedidos y comprobantes de hoy. Toca otra vez'; return; }
    const n = estadoBase(); n.local = S.local; n.carta = S.carta; n.personal = S.personal; n.mesas = S.mesas; n.reloj = S.reloj;
    despachar('reemplazar', { S: n }); toast('Día nuevo: pedidos y comprobantes en cero.', 'ok');
  },
  'guardar-carta': () => { despachar('carta', { carta: leerTabla('c', S.carta) }); toast('Carta guardada y enviada a todos los equipos.', 'ok'); },
  'plato-nuevo': () => { const c = leerTabla('c', S.carta); c.push({ id: 'p' + uid().slice(0, 5), nombre: 'Plato nuevo', cat: 'Fondos', precio: 30, est: 'caliente', std: 10, mods: ['Poco picante'], agotado: false }); despachar('carta', { carta: c }); },
  'guardar-personal': () => { despachar('personal', { personal: leerTabla('p', S.personal) }); toast('Personal guardado.', 'ok'); },
  'persona-nueva': () => { const p = leerTabla('p', S.personal); p.push({ id: 'u' + uid().slice(0, 5), nombre: 'Nueva persona', rol: 'mozo', est: '' }); despachar('personal', { personal: p }); },
  'guardar-local': () => { despachar('local', { local: { nombre: $('#aj-nombre').value, comercial: $('#aj-com').value, ruc: $('#aj-ruc').value, dir: $('#aj-dir').value, igv: +$('#aj-igv').value, meta: +$('#aj-meta').value, ambar: +$('#aj-ambar').value } }); toast('Datos del local guardados.', 'ok'); },
  velocidad: el => { const v = +el.dataset.v; despachar('reloj', { reloj: { real: Date.now(), virt: ahora(), vel: v } }); toast(v === 1 ? 'Reloj en tiempo real.' : `Reloj acelerado ×${v}.`, 'info'); },
  'fijar-hora': () => { const [h, mi] = ($('#aj-hora').value || '13:00').split(':').map(Number); const d = new Date(ahora()); d.setHours(h, mi, 0, 0); despachar('reloj', { reloj: { real: Date.now(), virt: d.getTime(), vel: S.reloj.vel } }); toast('Hora del restaurante: ' + hhmm(d.getTime()), 'info'); },
  'hora-real': () => { despachar('reloj', { reloj: { real: Date.now(), virt: Date.now(), vel: 1 } }); toast('Reloj en hora real.', 'info'); },
  respaldo: () => descargar(`PM_RESPALDO_${SALA || 'LOCAL'}_${sello()}.json`, JSON.stringify(S), 'application/json'),
};
function leerTabla(pref, arr) {
  const out = JSON.parse(JSON.stringify(arr));
  $$(`[data-${pref}]`).forEach(el => {
    const i = +el.dataset[pref], k = el.dataset.k;
    out[i][k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? +el.value : el.value;
  });
  return out;
}
function cambiarSala(c) {
  SALA = c; c ? localStorage.setItem('pmgc.sala', c) : localStorage.removeItem('pmgc.sala');
  const prev = S; S = cargar();
  if (c && !Object.keys(S.pedidos).length && Object.keys(prev.pedidos).length) S = prev;
  try { mq && mq.end(true); } catch (e) { } mq = null;
  const u = new URL(location.href); c ? u.searchParams.set('sala', c) : u.searchParams.delete('sala'); history.replaceState(null, '', u);
  conectarCanal(); conectarMQTT(); guardar(); render();
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'radio')) return;
  const f = ACC[el.dataset.a];
  if (f) { ev.preventDefault(); f(el, ev); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.a === 'cocinero') { U.cocinero[el.dataset.v] = el.value; }
  if (el.dataset.a === 'mozo-caja') { U.mozoCaja = el.value; }
  if (el.id === 'restaurar' && el.files[0]) {
    el.files[0].text().then(t => { try { const n = JSON.parse(t); if (n.v !== 3) throw 0; despachar('reemplazar', { S: n }); toast('Respaldo restaurado.', 'ok'); } catch (e) { toast('Ese archivo no es un respaldo válido.', 'warn'); } });
  }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrarModal(); });

/* ================================================================ arranque */
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !QS.has('nosw')) navigator.serviceWorker.register('sw.js').catch(() => { });
if (QS.get('hora')) {
  const [h, mi] = QS.get('hora').split(':').map(Number); const d = new Date(); d.setHours(h, mi || 0, 0, 0);
  S.reloj = { real: Date.now(), virt: d.getTime(), vel: +(QS.get('vel') || S.reloj.vel || 1) }; guardar();
}
conectarCanal();
render();
setTimeout(conectarMQTT, 50);
window.PMGC = { get S() { return S; }, despachar, simularDia, exportarRPA, filasPOS, filasKDS, metricas, nuevoPedido, U, render };
