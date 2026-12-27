// Pure SVG Post-Test Timeline Chart: Net WPM, Raw WPM, Error `×` markers, and interactive hover tooltip.

export function renderTimelineChart(containerEl, tooltipEl, timeline = []) {
  const data = timeline.length >= 1
    ? timeline
    : [{ second: 1, wpm: 0, rawWpm: 0, errors: 0 }];

  const width = 760;
  const height = 190;
  const pad = { top: 16, right: 20, bottom: 28, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxY = Math.max(
    40,
    ...data.map((d) => Math.max(d.wpm, d.rawWpm))
  );
  const yCeiling = Math.ceil(maxY / 10) * 10;
  const minSec = data[0].second;
  const maxSec = Math.max(minSec + 1, data[data.length - 1].second);

  const xOf = (sec) => pad.left + ((sec - minSec) / (maxSec - minSec)) * innerW;
  const yOf = (val) => pad.top + innerH - (val / yCeiling) * innerH;

  const buildPath = (pts) => {
    if (pts.length === 1) {
      return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} L ${(pts[0][0] + 6).toFixed(1)} ${pts[0][1].toFixed(1)}`;
    }
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i += 1) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cx = (prev[0] + curr[0]) / 2;
      d += ` Q ${prev[0].toFixed(1)} ${prev[1].toFixed(1)}, ${cx.toFixed(1)} ${((prev[1] + curr[1]) / 2).toFixed(1)}`;
      if (i === pts.length - 1) {
        d += ` T ${curr[0].toFixed(1)} ${curr[1].toFixed(1)}`;
      }
    }
    return d;
  };

  const wpmPts = data.map((d) => [xOf(d.second), yOf(d.wpm)]);
  const rawPts = data.map((d) => [xOf(d.second), yOf(d.rawWpm)]);
  const wpmPath = buildPath(wpmPts);
  const rawPath = buildPath(rawPts);
  const areaPath = `${wpmPath} L ${wpmPts[wpmPts.length - 1][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${wpmPts[0][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;

  // Horizontal grid lines (4 steps)
  const gridLines = [];
  for (let i = 0; i <= 4; i += 1) {
    const val = Math.round((yCeiling / 4) * i);
    const y = yOf(val);
    gridLines.push(`
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="var(--border-subtle)" stroke-width="1" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="var(--sub-color)" font-size="10.5" font-family="var(--font-mono)">${val}</text>
    `);
  }

  // X-axis ticks
  const tickCount = Math.min(8, data.length);
  const xTicks = [];
  for (let i = 0; i < tickCount; i += 1) {
    const idx = Math.round((i / Math.max(1, tickCount - 1)) * (data.length - 1));
    const d = data[idx];
    const x = xOf(d.second);
    xTicks.push(`
      <text x="${x}" y="${height - 8}" text-anchor="middle" fill="var(--sub-color)" font-size="10.5" font-family="var(--font-mono)">${d.second}s</text>
    `);
  }

  // Mistake `×` markers
  const errorMarkers = data
    .filter((d) => d.errors > 0)
    .map((d) => {
      const cx = xOf(d.second);
      const cy = Math.max(pad.top + 8, Math.min(pad.top + innerH - 6, yOf(d.rawWpm) - 8));
      return `
        <g class="chart-err-mark" transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
          <line x1="-4" y1="-4" x2="4" y2="4" stroke="var(--error-color)" stroke-width="2" stroke-linecap="round" />
          <line x1="4" y1="-4" x2="-4" y2="4" stroke="var(--error-color)" stroke-width="2" stroke-linecap="round" />
        </g>
      `;
    })
    .join('');

  const hoverCols = data
    .map((d, idx) => {
      const x = xOf(d.second);
      const colW = Math.max(8, innerW / Math.max(1, data.length));
      return `<rect class="chart-hit" data-idx="${idx}" x="${(x - colW / 2).toFixed(1)}" y="${pad.top}" width="${colW.toFixed(1)}" height="${innerH}" fill="transparent" />`;
    })
    .join('');

  containerEl.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="none" role="img" aria-label="Typing speed timeline chart">
      <defs>
        <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--main-color)" stop-opacity="0.22" />
          <stop offset="100%" stop-color="var(--main-color)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridLines.join('')}
      ${xTicks.join('')}
      <path d="${areaPath}" fill="url(#wpmAreaGrad)" />
      <path d="${rawPath}" fill="none" stroke="var(--sub-alt-color)" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.75" />
      <path d="${wpmPath}" fill="none" stroke="var(--main-color)" stroke-width="2.6" stroke-linecap="round" />
      ${errorMarkers}
      <line id="chartCrosshair" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + innerH}" stroke="var(--main-color)" stroke-width="1" stroke-dasharray="2 2" opacity="0" />
      ${hoverCols}
    </svg>
  `;

  const svg = containerEl.querySelector('svg');
  const crosshair = containerEl.querySelector('#chartCrosshair');
  containerEl.querySelectorAll('.chart-hit').forEach((rect) => {
    rect.addEventListener('mouseenter', () => {
      const idx = Number(rect.dataset.idx);
      const d = data[idx];
      if (!d) return;
      const x = xOf(d.second);
      crosshair.setAttribute('x1', String(x));
      crosshair.setAttribute('x2', String(x));
      crosshair.setAttribute('opacity', '0.6');

      const box = containerEl.getBoundingClientRect();
      const relX = (x / width) * box.width;
      tooltipEl.style.display = 'block';
      tooltipEl.style.left = `${Math.min(box.width - 145, Math.max(8, relX + 10))}px`;
      tooltipEl.style.top = '10px';
      tooltipEl.innerHTML = `
        <div><strong>${d.second}s</strong></div>
        <div>Net WPM: <span style="color:var(--main-color)">${d.wpm}</span></div>
        <div>Raw WPM: ${d.rawWpm}</div>
        <div>Errors: <span style="color:var(--error-color)">${d.errors}</span></div>
      `;
    });
  });

  svg.addEventListener('mouseleave', () => {
    crosshair.setAttribute('opacity', '0');
    tooltipEl.style.display = 'none';
  });
}
