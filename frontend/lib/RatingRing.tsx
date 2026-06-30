// RatingRing.tsx
function getColor(score: number) {
  if (score >= 7.5) return { stroke: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (score >= 5) return { stroke: "#f59e0b", bg: "rgba(245,158,11,0.12)" };
  return { stroke: "#ef4444", bg: "rgba(239,68,68,0.12)" };
}

export function RatingRing({
  rating,
  size = 80,
}: {
  rating: number;
  size?: number;
}) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(rating / 10, 1));
  const { stroke, bg } = getColor(rating);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill={bg}
        stroke="var(--border-strong)"
        strokeWidth={size * 0.055}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth={size * 0.055}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 0.4s ease, stroke 0.4s ease" }}
      />
      <text
        x={size / 2}
        y={size / 2 + size * 0.08}
        textAnchor="middle"
        fontSize={size * 0.22}
        fontWeight={600}
        fill={stroke}
      >
        {rating.toFixed(1)}
      </text>
    </svg>
  );
}
