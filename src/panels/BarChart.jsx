import { useState } from 'react';

/**
 * Gráfico de columnas de una sola serie, en SVG.
 * Una serie no lleva leyenda: el título la nombra. Tooltip al pasar el mouse o con teclado y vista de tabla.
 */
export default function BarChart({ data, xKey, yKey, title, valueLabel, height = 220 }) {
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);

  const width = 560;
  const m = { top: 20, right: 8, bottom: 28, left: 36 };
  const plotW = width - m.left - m.right;
  const plotH = height - m.top - m.bottom;
  const maxVal = Math.max(...data.map((d) => d[yKey]));
  const step = maxVal > 50 ? 20 : 10;
  const yMax = Math.ceil(maxVal / step) * step;
  const ticks = Array.from({ length: yMax / step + 1 }, (_, i) => i * step);
  const band = plotW / data.length;
  const barW = Math.min(24, band * 0.5);
  const y = (v) => m.top + plotH - (v / yMax) * plotH;
  const base = m.top + plotH;
  const maxIndex = data.findIndex((d) => d[yKey] === maxVal);

  const barPath = (x, top) => {
    const r = Math.min(4, base - top);
    return `M${x},${base} L${x},${top + r} Q${x},${top} ${x + r},${top} L${x + barW - r},${top} Q${x + barW},${top} ${x + barW},${top + r} L${x + barW},${base} Z`;
  };

  return (
    <figure className="chart">
      <figcaption className="chart-head">
        <h2 className="t-headline-sm">{title}</h2>
        <button className="link t-label-md" onClick={() => setShowTable(!showTable)}>
          {showTable ? 'Ver gráfico' : 'Ver tabla'}
        </button>
      </figcaption>

      {showTable ? (
        <table className="table compact">
          <thead>
            <tr>
              <th>Día</th>
              <th className="num">{valueLabel}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d[xKey]}>
                <td>{d[xKey]}</td>
                <td className="num">{d[yKey]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="chart-body">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}. Máximo ${maxVal} el ${data[maxIndex][xKey]}.`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} className="chart-grid" />
                <text x={m.left - 8} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
                  {t}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = m.left + band * i + band / 2;
              const x = cx - barW / 2;
              const top = y(d[yKey]);
              return (
                <g key={d[xKey]}>
                  <path d={barPath(x, top)} className={`chart-bar ${hover === i ? 'is-hover' : ''}`} />
                  {i === maxIndex && (
                    <text x={cx} y={top - 6} className="chart-value" textAnchor="middle">
                      {d[yKey]}
                    </text>
                  )}
                  <text x={cx} y={height - 8} className="chart-tick" textAnchor="middle">
                    {d[xKey]}
                  </text>
                  <rect
                    x={m.left + band * i}
                    y={m.top}
                    width={band}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${d[xKey]}: ${d[yKey]} ${valueLabel.toLowerCase()}`}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                  />
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div
              className="chart-tooltip"
              style={{ left: `${((m.left + band * hover + band / 2) / width) * 100}%`, top: `${(y(data[hover][yKey]) / height) * 100}%` }}
              role="status"
            >
              <strong>{data[hover][yKey]}</strong> {valueLabel.toLowerCase()}
              <span>{data[hover][xKey]}</span>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
