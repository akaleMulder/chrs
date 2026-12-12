export function fmt(n) {
  return '$' + Number(n || 0).toFixed(2);
}

export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } finally {
    ta.remove();
  }
}

export function generateQrMatrix(text) {
  const cells = 21;
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const isFinder = (r, c) => {
    const inBox = (br, bc) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
    return inBox(0, 0) || inBox(0, cells - 7) || inBox(cells - 7, 0);
  };
  const finderFill = (r, c) => {
    const lr = r >= cells - 7 ? r - (cells - 7) : r;
    const lc = c >= cells - 7 ? c - (cells - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    return lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
  };
  const grid = [];
  for (let r = 0; r < cells; r++) {
    const row = [];
    for (let c = 0; c < cells; c++) {
      if (isFinder(r, c)) {
        row.push(finderFill(r, c));
      } else {
        const bit = ((hash >>> ((r * 7 + c * 13) % 31)) ^ (r * 31 + c * 17)) & 1;
        row.push(bit === 1);
      }
    }
    grid.push(row);
  }
  return grid;
}
