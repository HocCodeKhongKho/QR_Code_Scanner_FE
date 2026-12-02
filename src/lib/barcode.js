// Mã hóa EAN-8, EAN-13, UPC-A, UPC-E thành chuỗi bit 0/1 để vẽ vạch.
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R = L.map((s) => s.split('').map((c) => (c === '0' ? '1' : '0')).join(''));
const G = R.map((s) => s.split('').reverse().join(''));
const EAN13_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const UPCE_PARITY0 = ['GGGLLL', 'GGLGLL', 'GGLLGL', 'GGLLLG', 'GLGGLL', 'GLLGGL', 'GLLLGG', 'GLGLGL', 'GLGLLG', 'GLLGLG'];
const pick = (t, d) => (t === 'L' ? L[d] : t === 'G' ? G[d] : R[d]);
const dig = (s) => s.split('').map(Number);

export function encode(format, number) {
  const d = dig(number);
  if (format === 'ean13') {
    const par = EAN13_PARITY[d[0]];
    let b = '101';
    for (let i = 1; i <= 6; i++) b += pick(par[i - 1], d[i]);
    b += '01010';
    for (let i = 7; i <= 12; i++) b += R[d[i]];
    return b + '101';
  }
  if (format === 'upca') return encode('ean13', '0' + number);
  if (format === 'ean8') {
    let b = '101';
    for (let i = 0; i < 4; i++) b += L[d[i]];
    b += '01010';
    for (let i = 4; i < 8; i++) b += R[d[i]];
    return b + '101';
  }
  if (format === 'upce') {
    const ns = d[0], check = d[7];
    let par = UPCE_PARITY0[check];
    if (ns === 1) par = par.split('').map((c) => (c === 'G' ? 'L' : 'G')).join('');
    let b = '101';
    for (let i = 1; i <= 6; i++) b += pick(par[i - 1], d[i]);
    return b + '010101';
  }
  return '';
}
