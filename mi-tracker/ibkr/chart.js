// Geometría de las gráficas. Sin DOM.
const finite = v => typeof v === 'number' && Number.isFinite(v);
const round = n => Math.round(n * 100) / 100;

export function linePath(values, width, height, domain) {
  const known = values.filter(finite);
  if (known.length < 2) return '';
  const [min, max] = domain ?? [Math.min(...known), Math.max(...known)];
  let path = '';
  let pen = 'M';
  values.forEach((v, i) => {
    if (!finite(v)) { pen = 'M'; return; }
    const y = max > min ? height - (v - min) / (max - min) * height : height / 2;
    path += `${pen}${round(i * width / (values.length - 1))},${round(y)}`;
    pen = 'L';
  });
  return path;
}

export function compareSeries(account, spy) {
  const closes = (spy ?? []).map(p => ({ day: p.time.slice(0, 10).replaceAll('-', ''), close: p.close }));
  const closeAt = date => closes.findLast(c => c.day <= date)?.close;
  const base = account.dates.length ? closeAt(account.dates[0]) : undefined;
  return { dates: account.dates, nav: account.nav, mine: account.returns, spy: account.dates.map(d => base ? closeAt(d) / base - 1 : null) };
}

export function donutStops(items) {
  const list = items.filter(i => i.weight > 0);
  const total = list.reduce((t, i) => t + i.weight, 0);
  let sum = 0;
  return list.map(i => {
    const from = sum / total * 100;
    sum += i.weight;
    return { name: i.name, from: round(from), to: round(sum / total * 100) };
  });
}

// Puntos repartidos en círculo, empezando arriba.
export function radial(n, r, cx, cy) {
  return Array.from({ length: n }, (_, i) => {
    const a = i / n * 2 * Math.PI - Math.PI / 2;
    return { x: round(cx + r * Math.cos(a)), y: round(cy + r * Math.sin(a)) };
  });
}

// Divide el lado largo en dos grupos de valor parecido, hasta quedar uno por rectángulo.
export function treemap(positions, width, height) {
  const list = positions.filter(p => p.valueUsd > 0).sort((a, b) => b.valueUsd - a.valueUsd);
  const total = items => items.reduce((t, p) => t + p.valueUsd, 0);
  const place = (items, x, y, w, h) => {
    if (items.length === 1) return [{ id: items[0].id, symbol: items[0].symbol, changePct: items[0].changePct, x, y, w, h }];
    const all = total(items);
    let cut = 1;
    while (cut < items.length - 1 && total(items.slice(0, cut + 1)) <= all / 2) cut++;
    const share = total(items.slice(0, cut)) / all;
    const first = items.slice(0, cut);
    const rest = items.slice(cut);
    return w >= h
      ? [...place(first, x, y, w * share, h), ...place(rest, x + w * share, y, w * (1 - share), h)]
      : [...place(first, x, y, w, h * share), ...place(rest, x, y + h * share, w, h * (1 - share))];
  };
  return list.length ? place(list, 0, 0, width, height) : [];
}
