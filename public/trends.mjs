// Turns a case's lab results into per-analyte trends and chart coordinates. No DOM access here.
export const chart = { width: 320, height: 158, left: 38, right: 40, top: 20, bottom: 26 };

export function parseRange(range) {
  const found = /^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$/.exec(range.trim());
  return found ? { low: Number(found[1]), high: Number(found[2]) } : null;
}

// Groups results by analyte, oldest first. An analyte is left out when it cannot be drawn honestly
// on one axis: fewer than two results, a value that is not a plain number, or mixed units.
export function labTrends(labs) {
  const groups = Map.groupBy(labs.map((lab, index) => ({ ...lab, id: `L${index + 1}` })), lab => lab.name);
  return [...groups].filter(([, results]) => results.length > 1
    && results.every(lab => /^\d+(\.\d+)?$/.test(lab.value) && lab.unit === results[0].unit))
    .map(([name, results]) => {
      const points = results.sort((left, right) => left.date.localeCompare(right.date))
        .map(lab => ({ id: lab.id, date: lab.date, value: Number(lab.value), text: lab.value, flag: lab.flag }));
      const sameRange = results.every(lab => lab.range === results[0].range);
      return { name, unit: results[0].unit, range: sameRange ? parseRange(results[0].range) : null, rangeText: sameRange ? results[0].range : null, points, change: change(points) };
    });
}

// Arithmetic only: the direction and size of the difference, never whether it is good or bad.
function change(points) {
  const [first, last] = [points[0], points.at(-1)];
  const decimals = Math.max(...[first, last].map(point => point.text.split('.')[1]?.length ?? 0));
  const difference = Number((last.value - first.value).toFixed(decimals));
  return { direction: difference > 0 ? 'up' : difference < 0 ? 'down' : 'unchanged', amount: Math.abs(difference).toFixed(decimals), since: first.date };
}

// Round axis ticks that cover every value and the reference range.
export function axisTicks(values) {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const rough = (high - low || Math.abs(high) || 1) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map(factor => factor * power).find(size => size >= rough);
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const start = Math.floor(low / step + 1e-9);
  const end = Math.max(start + 1, Math.ceil(high / step - 1e-9));
  return Array.from({ length: end - start + 1 }, (_, index) => {
    const value = (start + index) * step;
    return { value, text: value.toFixed(decimals) };
  });
}

// Positions are proportional to the collection dates, so uneven gaps look uneven.
export function layout(trend) {
  const { width, height, left, right, top, bottom } = chart;
  const ticks = axisTicks([...trend.points.map(point => point.value), ...(trend.range ? [trend.range.low, trend.range.high] : [])]);
  const [min, max] = [ticks[0].value, ticks.at(-1).value];
  const round = value => Math.round(value * 10) / 10;
  const y = value => round(top + (max - value) / (max - min) * (height - top - bottom));
  const times = trend.points.map(point => Date.parse(point.date));
  const span = times.at(-1) - times[0] || 1;
  const points = trend.points.map((point, index) => ({ ...point, x: round(left + 14 + (times[index] - times[0]) / span * (width - left - right - 14)), y: y(point.value) }));
  // Each point owns the strip of plot nearest to it, so the pointer never has to hit the dot itself.
  const strips = points.map((point, index) => {
    const from = index ? (points[index - 1].x + point.x) / 2 : left;
    const to = index < points.length - 1 ? (point.x + points[index + 1].x) / 2 : width;
    return { x: round(from), width: round(to - from) };
  });
  return { ticks: ticks.map(tick => ({ ...tick, y: y(tick.value) })), points, strips, band: trend.range ? { y: y(trend.range.high), height: round(y(trend.range.low) - y(trend.range.high)) } : null };
}
