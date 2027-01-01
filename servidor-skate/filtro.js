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

// Mensajes del chat: hasta 80 letras. Devuelve {x} si pasa, o {no:'dato'|'feo'|'vacio'}.
const LIBRES = new Set(['chimba', 'moderador']), PC = P.filter(m => !LIBRES.has(m)), SC = new Set([...S].filter(w => !['admin', 'coca', 'hp'].includes(w)))
const NUM = /\b(cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g
export const cifras = s => s.replace(/\P{N}/gu, '').length + (s.toLowerCase().match(NUM) || []).length
export function recado(t) {
  if (typeof t !== 'string') return { no: 'vacio' }
  const s = [...t.normalize('NFC').replace(/[\p{C}<>]/gu, ' ').replace(/\p{M}{2,}/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 80).join('').trim()
  if (!/[\p{L}\p{N}\p{Extended_Pictographic}?!]/u.test(s)) return { no: 'vacio' }
  if (/https?:|www\.|@|\w\s*[.]\s*(com|co|net|org|io|gg|me|ly|app|link|tv|xyz)\b|wa\.me|\b(whats?app|wasap|telegram|snapchat|discord|onlyfans)\b/i.test(s) || cifras(s) > 5) return { no: 'dato' }
  const ps = llano(s).split(/[^a-zñ]+/).filter(Boolean)
  // Letras sueltas seguidas ("p u t a") se leen como una sola palabra.
  let suelta = ''; const todas = []
  for (const w of [...ps, '--']) { if (w.length === 1) suelta += w; else { if (suelta.length > 2) todas.push(suelta); suelta = ''; if (w !== '--') todas.push(w) } }
  for (const w of todas) { const q = junta(w).replace(/(com|di|dis|re|im)puta/g, ''); if (PC.some(m => q.includes(m)) || SC.has(w) || SC.has(q)) return { no: 'feo' } }
  return /\bh\W*p\b/i.test(s) ? { no: 'feo' } : { x: s }
}
