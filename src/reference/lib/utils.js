// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:5322-5362 (module 5803)
// t7 = lerp, wQ = abs modulo, m0 = 坐标→度分秒, Ue = array move
export function t7(a, b, n) {
  return (1 - n) * a + n * b;
}

export function wQ(t, e) {
  return Math.abs(t) % e;
}

function toDMS(t) {
  let e = 0 | t,
    n = ((t - e) * 60) | 0,
    r = (t - e - n / 60) * 3600;
  return `${e}° ${n}' ${r.toFixed(2)}"`;
}

export function m0(t) {
  let [e, n] = t.split(',').map(parseFloat);
  return ` ${n > 0 ? 'N' : 'S'} ${toDMS(e)} - ${n > 0 ? 'E' : 'W'} ${toDMS(n)} `;
}

export function Ue(t, e, n) {
  n >= t.length && (n = t.length - 1);
  return (t.splice(n, 0, t.splice(e, 1)[0]), t);
}
