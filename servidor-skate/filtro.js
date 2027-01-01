// Apodos: cortos, sin groserías, sin enlaces y sin números largos (teléfonos).
// PARTE: se rechaza aunque vaya pegada a otra cosa. SOLA: solo si es la palabra completa (Vergara, Penélope y Maricarmen sí pueden).
const PARTE = ['puta', 'mierda', 'malparid', 'hijuep', 'hijodep', 'hpta', 'gonorrea', 'maricon', 'pirob', 'carepich', 'culiad', 'culiar', 'pendej', 'vagina', 'porno', 'pedofil', 'nazi', 'hitler', 'fuck', 'bitch', 'nigger', 'nigga', 'faggot', 'suicid', 'violador', 'moderador', 'chimba']
const SOLA = ['puto', 'putos', 'putx', 'verga', 'marica', 'maricas', 'picha', 'culo', 'culos', 'pene', 'penes', 'tetas', 'teta', 'sexo', 'sexy', 'sex', 'porn', 'xxx', 'hp', 'shit', 'cunt', 'dick', 'pussy', 'rape', 'matate', 'admin', 'coño', 'coca', 'perico', 'bazuco', 'kkk']
const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/7/g, 't')
const junta = s => s.replace(/(.)\1+/g, '$1'), P = PARTE.map(junta), S = new Set(SOLA.map(llano))
export function apodo(t) {
  if (typeof t !== 'string') return null
  const s = t.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim()
  if ([...s].length < 2 || !/\p{L}/u.test(s)) return null
  if (s.replace(/\P{N}/gu, '').length > 4 || /[.](com|co|net|org|io|gg)\b/i.test(s)) return null
  const l = llano(s), p = l.replace(/[^a-z]/g, ''), q = junta(p).replace(/(com|di|dis|re)puta/g, '')
  if (P.some(m => q.includes(m)) || S.has(p) || S.has(q)) return null
  return l.split(/[^a-z]+/).some(w => S.has(w) || S.has(junta(w))) ? null : s
}
