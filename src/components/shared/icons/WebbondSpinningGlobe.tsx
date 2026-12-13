/**
 * The WEBBOND planet, turning around its own vertical axis like a globe.
 * Meridians are half-ellipses that sweep from the left limb to the right limb
 * (SMIL path animation, no JS); latitudes stay still. Shading matches the
 * logo: a dark red sphere lit from the upper right.
 */
const R = 18;
const C = 20;
const STEPS = 36;
const MERIDIANS = 8;
const DURATION = 9; // seconds for a meridian to cross the visible face

function meridianPath(angle: number) {
  const rx = Math.abs(Math.sin(angle)) * R;
  const sweep = angle >= 0 ? 1 : 0;
  return `M${C} ${C - R}A${rx.toFixed(2)} ${R} 0 0 ${sweep} ${C} ${C + R}`;
}

const frames = Array.from({ length: STEPS + 1 }, (_, i) => meridianPath(-Math.PI / 2 + (Math.PI * i) / STEPS)).join(";");

const latitudes = [-0.66, -0.33, 0, 0.33, 0.66].map((f) => {
  const y = C + f * R;
  const half = Math.sqrt(R * R - (f * R) ** 2);
  return { y, x1: C - half, x2: C + half };
});

export default function WebbondSpinningGlobe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <defs>
        <radialGradient id="wbs-body" cx="70%" cy="30%" r="80%">
          <stop offset="0" stopColor="#c0170f" />
          <stop offset="0.4" stopColor="#5e0805" />
          <stop offset="0.8" stopColor="#1c0202" />
          <stop offset="1" stopColor="#080000" />
        </radialGradient>
        <radialGradient id="wbs-light" gradientUnits="userSpaceOnUse" cx="30" cy="10" r="34">
          <stop offset="0" stopColor="#ff6a5c" stopOpacity="1" />
          <stop offset="0.6" stopColor="#ff2a1e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff2a1e" stopOpacity="0.08" />
        </radialGradient>
        <clipPath id="wbs-clip">
          <circle cx={C} cy={C} r={R} />
        </clipPath>
      </defs>
      <circle cx={C} cy={C} r={R} fill="url(#wbs-body)" />
      <g clipPath="url(#wbs-clip)" fill="none" stroke="url(#wbs-light)" strokeWidth="0.7">
        {latitudes.map((l) => (
          <line key={l.y} x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} />
        ))}
        {Array.from({ length: MERIDIANS }, (_, k) => (
          <path key={k} d={meridianPath(-Math.PI / 2)}>
            <animate
              attributeName="d"
              dur={`${DURATION}s`}
              begin={`${(-k * DURATION) / MERIDIANS}s`}
              repeatCount="indefinite"
              values={frames}
            />
          </path>
        ))}
      </g>
      <circle cx={C} cy={C} r={R - 0.4} fill="none" stroke="#ff4a3d" strokeOpacity="0.35" strokeWidth="0.8" />
    </svg>
  );
}
