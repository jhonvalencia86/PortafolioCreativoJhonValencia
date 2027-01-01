// Skate Bogotá Pro en línea. Sala: hasta 8 personas que se ven en vivo. Plaza: cuántos hay y quiénes han pasado.
// Solo se guarda apodo, personaje y fecha. El chat se filtra, se reparte y no se guarda.
import { DurableObject } from 'cloudflare:workers'
import { apodo, recado, cifras } from './filtro.js'
const CUPO = 8, SALAS = 6, FRASES = 12, NIVEL = /^[a-z0-9]{2,12}$/, ID = /^[a-z0-9]{16,40}$/
const ORIGEN = /^(https:\/\/jhonvalencia86\.github\.io|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/
const ent = (v, a, b, d = 0) => Number.isInteger(v) && v >= a && v <= b ? v : d
// Ropa: solo claves cortas con texto corto o números.
const pinta = l => { const o = {}; if (l && typeof l === 'object') for (const k of Object.keys(l).slice(0, 30)) { const v = l[k]; if (/^[a-zA-Z0-9]{1,8}$/.test(k) && (typeof v === 'string' && /^[a-zA-Z0-9_-]{0,16}$/.test(v) || Number.isInteger(v) && v >= 0 && v < 100)) o[k] = v } o.quien = ent(o.quien, 0, 9); return o }

export default {
  async fetch(q, env) {
    const u = new URL(q.url), o = q.headers.get('Origin') || '', bien = ORIGEN.test(o), h = { 'Access-Control-Allow-Origin': bien ? o : 'null', 'Vary': 'Origin', 'Cache-Control': 'no-store' }
    if (u.pathname === '/') return new Response('Skate Bogotá Pro: servidor en línea funcionando.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    if (!bien) return new Response('No permitido', { status: 403 })
    const plaza = env.PLAZA.get(env.PLAZA.idFromName('bogota'))
    if (q.method === 'GET' && u.pathname === '/gente') return Response.json(await plaza.gente(), { headers: h })
    if (q.method === 'POST' && u.pathname === '/olvida') { const id = u.searchParams.get('id') || ''; if (ID.test(id)) await plaza.olvida(id); return Response.json({ ok: 1 }, { headers: h }) }
    const m = u.pathname.match(/^\/sala\/([a-z0-9]+)\/(\d)$/)
    if (m && NIVEL.test(m[1]) && +m[2] < SALAS && q.headers.get('Upgrade') === 'websocket') return env.SALA.get(env.SALA.idFromName(m[1] + '/' + m[2])).fetch(q)
    return new Response('No existe', { status: 404, headers: h })
  }
}

export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); this.uso = new Map(); this.charla = new Map(); this.votos = new Map(); this.castigo = new Map(); this.aviso = 0 }
  async fetch(q) {
    const par = new WebSocketPair(), s = par[1], nombre = new URL(q.url).pathname.slice(6)
    this.ctx.acceptWebSocket(s); s.serializeAttachment({ sala: nombre, t: Date.now() })
    this.barre()
    return new Response(null, { status: 101, webSocket: par[0] })
  }
  // Saca a quien no se presentó en 15 s y a quien lleva 75 s sin dar señales (celular apagado o sin red).
  barre() { const a = Date.now(); for (const w of this.ctx.getWebSockets()) { const d = w.deserializeAttachment(); if (!d?.t) continue; const v = Math.max(d.t, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)); if (!d.n ? a - d.t > 15000 : a - v > 75000) { this.sale(w); try { w.close(4000, 'sin señal') } catch { } } } }
  dentro() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.n) }
  todos(m, menos) { const t = typeof m === 'string' ? m : JSON.stringify(m); for (const w of this.dentro()) if (w !== menos) try { w.send(t) } catch { } }
  avisa(sala, fuerza) { const a = Date.now(); if (!fuerza && a - this.aviso < 240000) return; this.aviso = a; if (!fuerza) this.barre(); this.ctx.waitUntil(this.env.PLAZA.get(this.env.PLAZA.idFromName('bogota')).cuenta(sala, this.dentro().length).catch(() => { })) }
  // Máximo 16 mensajes por segundo por persona, con algo de aguante.
  lento(w) { const a = Date.now(), u = this.uso.get(w) || { k: 32, a }; u.k = Math.min(32, u.k + (a - u.a) * .016); u.a = a; u.k--; this.uso.set(w, u); return u.k < 0 ? (u.k < -200 && w.close(4001, 'demasiados mensajes'), true) : false }
  async webSocketMessage(w, t) {
    if (typeof t !== 'string' || t.length > 1200 || this.lento(w)) return
    let m; try { m = JSON.parse(t) } catch { return }
    const d = w.deserializeAttachment(); if (!d || !m) return
    if (Array.isArray(m)) { // movimiento
      if (!d.n || m.length > 40 || !m.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 1e5)) return
      this.todos('[' + d.i + ',' + m.map(x => Math.round(x * 1000) / 1000).join() + ']', w); this.avisa(d.sala); return
    }
    if (m.t === 'hola' && !d.n) {
      let n = apodo(m.n); if (!n) { w.send('{"t":"apodo"}'); w.close(4002, 'apodo'); return }
      const g = this.dentro(); if (g.length >= CUPO) { w.send('{"t":"llena"}'); w.close(4003, 'llena'); return }
      const ya = new Set(), ids = new Set(); for (const x of g) { const e = x.deserializeAttachment(); ya.add(e.n.toLowerCase()); ids.add(e.i) }
      for (let k = 2, b = n; ya.has(n.toLowerCase()); k++) n = b.slice(0, 12) + ' ' + k
      let i = 1; while (ids.has(i)) i++
      const e = { ...d, n, i, l: pinta(m.l), f: 0, k: ID.test(m.id || '') ? m.id : 'x' + Date.now() + i }; w.serializeAttachment(e)
      w.send(JSON.stringify({ t: 'tu', c: 1, i, n, g: g.map(x => { const e = x.deserializeAttachment(); return { i: e.i, n: e.n, l: e.l } }) }))
      this.todos({ t: 'entra', i, n, l: e.l }, w); this.avisa(d.sala, true)
      if (ID.test(m.id || '')) this.ctx.waitUntil(this.env.PLAZA.get(this.env.PLAZA.idFromName('bogota')).anota(m.id, n, e.l.quien).catch(() => { }))
    } else if (m.t === 'f' && d.n) { const a = Date.now(); if (a - (d.f || 0) < 1200) return; d.f = a; w.serializeAttachment(d); this.todos({ t: 'f', i: d.i, f: ent(m.f, 0, FRASES - 1) }, w) }
    else if (m.t === 'c' && d.n) this.chat(w, d, m.x)
    else if (m.t === 'rep' && d.n) this.reporta(w, d, m.i)
    else if (m.t === 'ropa' && d.n) { d.l = pinta(m.l); w.serializeAttachment(d); this.todos({ t: 'ropa', i: d.i, l: d.l }, w) }
  }
  // Chat: uno cada segundo y medio, máximo 8 en 30 s, sin repetir. Seis rechazos seguidos o dos reportes dejan sin chat 10 minutos.
  chat(w, d, x) {
    const a = Date.now(), no = r => { try { w.send(JSON.stringify({ t: 'no', r })) } catch { } }
    if ((this.castigo.get(d.k) || 0) > a) return no('castigo')
    const h = this.charla.get(d.k) || { v: [], n: [], m: 0, u: '' }; this.charla.set(d.k, h); h.v = h.v.filter(t => a - t < 30000); h.n = h.n.filter(q => a - q[0] < 60000)
    if (h.v.length >= 8 || a - (h.v.at(-1) || 0) < 1400) return no('rapido')
    const r = recado(x); if (r.no === 'vacio') return
    // Un teléfono partido en varios mensajes también se frena.
    const c = r.x ? cifras(r.x) : 0; if (r.x && c && h.n.reduce((s, q) => s + q[1], c) > 7) r.no = 'dato'
    if (r.no) { h.v.push(a); if (++h.m >= 6) { h.m = 0; this.castigo.set(d.k, a + 6e5) } return no(r.no) }
    if (r.x.toLowerCase() === h.u) return no('repetido')
    h.u = r.x.toLowerCase(); h.v.push(a); if (c) h.n.push([a, c]); h.m = Math.max(0, h.m - .5)
    this.todos({ t: 'c', i: d.i, x: r.x })
  }
  reporta(w, d, i) {
    const q = this.dentro().map(x => x.deserializeAttachment()).find(e => e.i === i); if (!q || q.k === d.k) return
    const v = this.votos.get(q.k) || new Set(); v.add(d.k); this.votos.set(q.k, v)
    if (v.size >= 2) { this.castigo.set(q.k, Date.now() + 6e5); this.votos.delete(q.k) }
  }
  sale(w) { const d = w.deserializeAttachment(); this.uso.delete(w); if (!this.dentro().length) { this.charla.clear(); this.votos.clear() } if (d?.n) { w.serializeAttachment({ sala: d.sala, t: 0 }); this.todos({ t: 'sale', i: d.i }, w); this.avisa(d.sala, true) } }
  async webSocketClose(w, c) { this.sale(w); try { w.close(c > 999 && c < 5000 && c !== 1005 && c !== 1006 ? c : 1000) } catch { } }
  async webSocketError(w) { this.sale(w) }
}

export class Plaza extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.q = ctx.storage.sql; this.q.exec('CREATE TABLE IF NOT EXISTS sala(id TEXT PRIMARY KEY,n INT,t INT)'); this.q.exec('CREATE TABLE IF NOT EXISTS gente(id TEXT PRIMARY KEY,n TEXT,quien INT,desde INT,t INT,veces INT)'); this.q.exec('CREATE INDEX IF NOT EXISTS gt ON gente(t)') }
  cuenta(id, n) { const a = Date.now(); if (n) this.q.exec('INSERT OR REPLACE INTO sala VALUES(?,?,?)', id, n, a); else this.q.exec('DELETE FROM sala WHERE id=?', id) }
  // Los apodos sin volver en 180 días se borran solos.
  anota(id, n, quien) { const a = Date.now(); this.q.exec('INSERT INTO gente VALUES(?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET n=excluded.n,quien=excluded.quien,t=excluded.t,veces=veces+1', id, n, quien, a, a); this.q.exec('DELETE FROM gente WHERE t<?', a - 15552e6) }
  olvida(id) { this.q.exec('DELETE FROM gente WHERE id=?', id) }
  gente() { const o = {}; let hay = 0; for (const r of this.q.exec('SELECT id,n FROM sala WHERE t>?', Date.now() - 6e5)) { const k = r.id.split('/')[0]; o[k] = (o[k] || 0) + r.n; hay += r.n } return { hay, salas: o, total: this.q.exec('SELECT COUNT(*) c FROM gente').one().c, ultimos: [...this.q.exec('SELECT n,quien,t FROM gente ORDER BY t DESC LIMIT 24')] } }
}
