// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:5322-5362 (module 5803)
// Source module names: t7 (lerp), wQ (absolute modulo).
export function lerp(a: number, b: number, n: number) {
  return (1 - n) * a + n * b;
}

export function absoluteModulo(t: number, e: number) {
  return Math.abs(t) % e;
}
