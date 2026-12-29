/** Small daily bar chart (server-rendered SVG). Hover a bar for the exact value. */
export default function BarChart({
  data,
  color,
  label,
}: {
  data: { day: string; value: number }[];
  color: string;
  label: string;
}) {
  const W = 640;
  const H = 150;
  const padL = 30;
  const padB = 22;
  const padT = 8;
  const max = Math.max(1, ...data.map((d) => d.value));
  const niceMax = max <= 5 ? 5 : Math.ceil(max / 5) * 5;
  const plotW = W - padL;
  const plotH = H - padB - padT;
  const step = data.length ? plotW / data.length : plotW;
  const gap = Math.min(2, step * 0.25);
  const barW = Math.max(1, step - gap);
  const r = Math.min(4, barW / 2);
  const fmt = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
  const ticks = data.length > 1 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [0];

  return (
    <figure className="m-0">
      <figcaption className="mb-2 text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]">{label}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
        {[0.5, 1].map((f) => (
          <g key={f}>
            <line x1={padL} x2={W} y1={padT + plotH * (1 - f)} y2={padT + plotH * (1 - f)} style={{ stroke: "var(--line)" }} strokeWidth={1} />
            <text x={padL - 6} y={padT + plotH * (1 - f) + 4} fontSize={10} textAnchor="end" style={{ fill: "var(--muted)" }}>
              {Math.round(niceMax * f)}
            </text>
          </g>
        ))}
        <line x1={padL} x2={W} y1={padT + plotH} y2={padT + plotH} style={{ stroke: "var(--line-strong)" }} strokeWidth={1} />
        {data.map((d, i) => {
          const h = (d.value / niceMax) * plotH;
          const x = padL + i * step + gap / 2;
          const y = padT + plotH - h;
          const rr = Math.min(r, h);
          const path =
            h <= 0
              ? ""
              : `M${x},${padT + plotH} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + barW - rr} Q${x + barW},${y} ${x + barW},${y + rr} V${padT + plotH} Z`;
          return (
            <g key={d.day} className="[&:hover>path]:opacity-80">
              <rect x={padL + i * step} y={padT} width={step} height={plotH} fill="transparent">
                <title>{`${fmt(d.day)}: ${d.value}`}</title>
              </rect>
              {path && (
                <path d={path} fill={color} pointerEvents="none">
                  <title>{`${fmt(d.day)}: ${d.value}`}</title>
                </path>
              )}
            </g>
          );
        })}
        {ticks.map((i) =>
          data[i] ? (
            <text
              key={i}
              x={padL + i * step + step / 2}
              y={H - 6}
              fontSize={10}
              style={{ fill: "var(--muted)" }}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
            >
              {fmt(data[i].day)}
            </text>
          ) : null,
        )}
      </svg>
    </figure>
  );
}
