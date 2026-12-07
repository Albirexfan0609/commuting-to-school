/** カテゴリーの色の上に置く文字・アイコンの色（明るい色には濃い文字、暗い色には白）。
 *  カテゴリーの色はライト / ダークで変わらないので、ここも固定の色にする */
export function textOn(hex: string): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return '#FFFFFF';
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#0E1726' : '#FFFFFF';
}
