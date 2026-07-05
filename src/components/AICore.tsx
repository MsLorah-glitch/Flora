import { useEffect, useRef } from "react";

/**
 * AICore — the animated visual centerpiece for the About section.
 * Pure SVG + CSS (GPU-accelerated transform/opacity animations only),
 * no canvas, no per-frame JS work — keeps this cheap to render and
 * battery-friendly while still reading as a living, "watching" system.
 */
export default function AICore() {
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <div className="ai-core-wrap" aria-hidden="true">
      <svg className="ai-core-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#66F2FF" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#00D4FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00D4FF" />
            <stop offset="100%" stopColor="#0078FF" />
          </linearGradient>
          <filter id="softBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* outer holographic rings — counter-rotating */}
        <g className="core-ring core-ring-1">
          <circle cx="200" cy="200" r="170" fill="none" stroke="url(#ringGrad)" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 10" />
        </g>
        <g className="core-ring core-ring-2">
          <circle cx="200" cy="200" r="145" fill="none" stroke="#66F2FF" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="2 6" />
        </g>
        <g className="core-ring core-ring-3">
          <circle cx="200" cy="200" r="118" fill="none" stroke="url(#ringGrad)" strokeOpacity="0.5" strokeWidth="1.5" />
        </g>

        {/* radar sweep */}
        <g className="core-radar">
          <path d="M200 200 L200 62 A138 138 0 0 1 297 116 Z" fill="url(#coreGlow)" opacity="0.18" />
        </g>

        {/* neural network lattice */}
        <g className="core-neural" opacity="0.8">
          <line x1="200" y1="200" x2="120" y2="120" />
          <line x1="200" y1="200" x2="280" y2="120" />
          <line x1="200" y1="200" x2="120" y2="280" />
          <line x1="200" y1="200" x2="280" y2="280" />
          <line x1="200" y1="200" x2="90" y2="200" />
          <line x1="200" y1="200" x2="310" y2="200" />
          <line x1="200" y1="200" x2="200" y2="80" />
          <line x1="200" y1="200" x2="200" y2="320" />
          <circle className="node" cx="120" cy="120" r="3.5" />
          <circle className="node" cx="280" cy="120" r="3.5" />
          <circle className="node" cx="120" cy="280" r="3.5" />
          <circle className="node" cx="280" cy="280" r="3.5" />
          <circle className="node" cx="90" cy="200" r="3.5" />
          <circle className="node" cx="310" cy="200" r="3.5" />
          <circle className="node" cx="200" cy="80" r="3.5" />
          <circle className="node" cx="200" cy="320" r="3.5" />
        </g>

        {/* energy particles travelling along the lattice */}
        <g className="core-particles">
          <circle className="particle p1" r="2.4" />
          <circle className="particle p2" r="2" />
          <circle className="particle p3" r="2.2" />
          <circle className="particle p4" r="1.8" />
        </g>

        {/* glowing center sphere */}
        <circle cx="200" cy="200" r="70" fill="url(#coreGlow)" />
        <circle className="core-sphere" cx="200" cy="200" r="46" fill="#0B1729" stroke="url(#ringGrad)" strokeWidth="1.5" />
        <circle className="core-sphere-pulse" cx="200" cy="200" r="46" fill="none" stroke="#66F2FF" strokeWidth="1.5" />
        <text x="200" y="196" textAnchor="middle" className="core-label-main">SW</text>
        <text x="200" y="214" textAnchor="middle" className="core-label-sub">AI CORE</text>
      </svg>

      {/* floating telemetry readouts */}
      <div className="core-telemetry t-cpu">CPU 24%</div>
      <div className="core-telemetry t-ram">RAM 41%</div>
      <div className="core-telemetry t-net">NET ▲ 1.2Gb/s</div>
    </div>
  );
}
