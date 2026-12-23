import { useState } from 'react'
// Projeção em perspectiva da tela e dos encostos, com a câmera na poltrona.
export default function Vista({
  lugar,
  n,
  poster,
}: {
  lugar: string
  n: number
  poster: string
}) {
  const [angulo, girar] = useState(0)
  const r = lugar.charCodeAt(0) - 65,
    x = Number(lugar.slice(1)) - (n + 1) / 2
  const z = 4 + r * 1.25,
    k = 480 / z,
    h = 154 + Math.min(5, r) * 9
  const cx = 400 - x * k + angulo
  return (
    <div>
      <svg
        viewBox="0 0 800 375"
        aria-label={'Perspectiva de ' + lugar}
        role="img"
        className="w-full rounded-xl bg-black"
      >
        <defs>
          <radialGradient id="luz">
            <stop stopColor="#5a536e" />
            <stop offset="1" stopColor="#090810" />
          </radialGradient>
        </defs>
        <rect width="800" height="375" fill="url(#luz)" />
        <rect
          x={cx - k * 5 - 4}
          y={h - 2.4 * k - 4}
          width={10 * k + 8}
          height={4.5 * k + 8}
          fill="#eee"
          rx="4"
        />
        <image
          href={poster}
          x={cx - k * 5}
          y={h - 2.4 * k}
          width={k * 10}
          height={4.5 * k}
          preserveAspectRatio="xMidYMid slice"
        />
        {Array.from({ length: r }, (_, i) => {
          const d = (r - i) * 1.25,
            scale = 480 / d
          return Array.from({ length: n }, (_, j) => (
            <rect
              key={i + '-' + j}
              x={400 + angulo + (j + 1 - (n + 1) / 2 - x - 0.46) * scale}
              y={225 + 65 / d}
              width={0.92 * scale}
              height={1.4 * scale}
              fill="#490f23"
              stroke="#a83552"
              strokeWidth={0.015 * scale}
              rx={0.14 * scale}
            />
          ))
        })}
      </svg>
      <label className="flex gap-3 py-2">
        Vista de {lugar}
        <input
          aria-label="Girar a vista"
          type="range"
          min="-350"
          max="350"
          value={angulo}
          onChange={(e) => girar(+e.target.value)}
        />
      </label>
    </div>
  )
}
