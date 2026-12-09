import { useState } from 'react';

/** Paso "redondo" (1, 2 o 5 por potencia de 10) para que el eje tenga unas 4 divisiones. */
function niceStep(max) {
  if (max <= 0) return 1;
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

/** Número corto para el eje: 1.2 M, 350 k. */
const compactNumber = (v) =>
  v >= 1e6 ? `${(v / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M` : v >= 1e3 ? `${Math.round(v / 1e3)} k` : String(v);

/**
 * Gráfico de columnas de una sola serie, en SVG.
 * Una serie no lleva leyenda: el título la nombra. Tooltip al pasar el mouse o con teclado y vista de tabla.
 * `format` da formato a los valores (por ejemplo, pesos); con muchas columnas se muestran solo algunas etiquetas.
 */
export default function BarChart({ data, xKey, yKey, title, valueLabel, height = 220, format = String, xLabel = 'Día' }) {
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);

  const width = 560;
  const m = { top: 20, right: 8, bottom: 28, left: 44 };
  const plotW = width - m.left - m.right;
  const plotH = height - m.top - m.bottom;
  const maxVal = Math.max(0, ...data.map((d) => d[yKey]));
  const step = niceStep(maxVal);
  const yMax = Math.max(step, Math.ceil(maxVal / step) * step);
  const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step);
  const band = plotW / data.length;
  const barW = Math.max(2, Math.min(24, band * 0.6));
  const labelEvery = Math.ceil(data.length / 10);
  const y = (v) => m.top + plotH - (v / yMax) * plotH;
  const base = m.top + plotH;
  const maxIndex = maxVal > 0 ? data.findIndex((d) => d[yKey] === maxVal) : -1;

  const barPath = (x, top) => {
    const r = Math.min(4, base - top, barW / 2);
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
        <div className="table-wrap chart-table">
          <table className="table compact">
            <thead>
              <tr>
                <th>{xLabel}</th>
                <th className="num">{valueLabel}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d[xKey]}>
                  <td>{d[xKey]}</td>
                  <td className="num">{format(d[yKey])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-body">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={maxIndex >= 0 ? `${title}. Máximo ${format(maxVal)} el ${data[maxIndex][xKey]}.` : `${title}. Sin datos en el período.`}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} className="chart-grid" />
                <text x={m.left - 8} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
                  {compactNumber(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = m.left + band * i + band / 2;
              const x = cx - barW / 2;
              const top = y(d[yKey]);
              return (
                <g key={d[xKey]}>
                  {d[yKey] > 0 && <path d={barPath(x, top)} className={`chart-bar ${hover === i ? 'is-hover' : ''}`} />}
                  {i === maxIndex && data.length <= 14 && (
                    <text x={cx} y={top - 6} className="chart-value" textAnchor="middle">
                      {compactNumber(d[yKey])}
                    </text>
                  )}
                  {i % labelEvery === 0 && (
                    <text x={cx} y={height - 8} className="chart-tick" textAnchor="middle">
                      {d[xKey]}
                    </text>
                  )}
                  <rect
                    x={m.left + band * i}
                    y={m.top}
                    width={band}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${d[xKey]}: ${format(d[yKey])} ${valueLabel.toLowerCase()}`}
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
              <strong>{format(data[hover][yKey])}</strong> {valueLabel.toLowerCase()}
              <span>{data[hover][xKey]}</span>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
