/**
 * AnimatedBackground — the full-page cybersecurity atmosphere.
 * Fixed, pointer-events:none, sits behind all content (z-index handled in CSS).
 * Everything here animates via CSS transforms/opacity only (GPU-accelerated,
 * no layout thrashing) so it stays smooth even on modest hardware. Respects
 * prefers-reduced-motion via the global rule already in index.css.
 */
export default function AnimatedBackground() {
  const columns = Array.from({ length: 14 });
  const particles = Array.from({ length: 22 });

  return (
    <div className="scene-bg" aria-hidden="true">
      <div className="scene-grid" />
      <div className="scene-circuit" />

      <div className="scene-radar">
        <div className="radar-ring r1" />
        <div className="radar-ring r2" />
        <div className="radar-ring r3" />
        <div className="radar-sweep" />
      </div>

      <div className="scene-rain">
        {columns.map((_, i) => (
          <span
            key={i}
            className="rain-col"
            style={{
              left: `${(i / columns.length) * 100}%`,
              animationDuration: `${9 + (i % 5) * 2.3}s`,
              animationDelay: `${(i % 7) * -1.4}s`,
            }}
          >
            {Array.from({ length: 18 }).map((__, j) => (
              <span key={j}>{(i * 7 + j) % 2}</span>
            ))}
          </span>
        ))}
      </div>

      <div className="scene-particles">
        {particles.map((_, i) => (
          <span
            key={i}
            className="particle-dot"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              animationDuration: `${6 + (i % 6)}s`,
              animationDelay: `${-(i % 9)}s`,
            }}
          />
        ))}
      </div>

      <div className="scene-glow glow-a" />
      <div className="scene-glow glow-b" />
      <div className="scene-scanlines" />
    </div>
  );
}
