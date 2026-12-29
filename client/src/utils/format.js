export const date = (d) => (d ? new Date(d).toLocaleString() : '—');
export const pct = (n) => (n == null ? '—' : `${Number(n).toFixed(2)}%`);
