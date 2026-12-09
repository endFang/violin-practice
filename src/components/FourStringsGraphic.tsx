const STRINGS = [
  { label: 'G', xLabel: 118, points: '132,20 112,308 118,360', width: 7.4 },
  { label: 'D', xLabel: 146, points: '151,20 144,308 146,360', width: 5.1 },
  { label: 'A', xLabel: 174, points: '169,20 176,308 174,360', width: 3.2 },
  { label: 'E', xLabel: 202, points: '188,20 208,308 202,360', width: 1.9 },
] as const;

export default function FourStringsGraphic() {
  return (
    <div className="flex h-full min-h-[260px] w-full items-center justify-center">
      <svg
        viewBox="0 0 320 420"
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="geometricPrecision"
        role="img"
        aria-label="Four violin strings G, D, A, E breaking slightly at the horizontal bridge and crossed at 90 degrees by a straight horizontal vermilion bow"
        className="h-full max-h-[340px] w-full max-w-[280px] select-none lg:max-h-full lg:max-w-[310px]"
      >
        {/* Horizontal vermilion bow (90° parallel to the bridge) */}
        <rect
          x="22"
          y="252"
          width="276"
          height="20"
          fill="#C93B2B"
          shapeRendering="crispEdges"
        />

        {/* Four violin strings widening to the bridge, then angling inward */}
        {STRINGS.map((s) => (
          <polyline
            key={s.label}
            points={s.points}
            fill="none"
            stroke="#141413"
            strokeWidth={s.width}
            strokeLinejoin="miter"
          />
        ))}

        {/* Horizontal bridge line where the strings break */}
        <rect
          x="88"
          y="306"
          width="144"
          height="4"
          fill="#141413"
          shapeRendering="crispEdges"
        />

        {/* String pitch labels aligned directly beneath each string */}
        <g
          fill="#181715"
          fontFamily="IM Fell English, EB Garamond, Georgia, serif"
          fontSize="19"
          fontWeight="400"
          textAnchor="middle"
        >
          {STRINGS.map((s) => (
            <text key={s.label} x={s.xLabel} y="395">
              {s.label}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}
