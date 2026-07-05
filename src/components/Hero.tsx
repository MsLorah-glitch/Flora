import { motion } from "framer-motion";

/**
 * Hero — cinematic landing section.
 * IMPORTANT: keeps the same classes/ids the rest of the app depends on
 * (`.kpi-num[data-count]` for the counter animation, `#pulseLine` for the
 * waveform draw loop) — both still run from legacyBehavior.ts unchanged.
 * Everything else here is new: motion entrance, floating diagnostic cards,
 * and real onClick handlers instead of inline onclick strings.
 */
export default function Hero() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="hero container" style={{ position: "relative" }}>
      <motion.span
        className="eyebrow"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        ● AUTONOMOUS SYSTEM FREEZE DETECTION &amp; RECOVERY MONITOR
      </motion.span>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.05 }}
      >
        SYSTEM WITNESS
      </motion.h1>

      <motion.p
        className="hero-sub"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        A vigilant layer between your infrastructure and catastrophic failure —
        watching every cycle, freezing evidence the moment something goes wrong,
        and bringing systems back before anyone notices they were gone.
      </motion.p>

      <motion.p
        className="hero-tagline"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.25 }}
      >
        Observe. Detect. Recover.
      </motion.p>

      <motion.div
        className="hero-actions"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.32 }}
      >
        <motion.button
          className="btn-primary"
          whileHover={{ y: -2, boxShadow: "0 0 44px rgba(0,212,255,0.65)" }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo("dashboard")}
        >
          ▶ Launch Live Demo
        </motion.button>
        <motion.button
          className="btn-secondary"
          whileHover={{ y: -2, borderColor: "var(--primary)" }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo("architecture")}
        >
          View Architecture
        </motion.button>
      </motion.div>

      <motion.div
        className="kpi-row"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        <div className="kpi-cell"><div className="kpi-num" data-count="99.9" data-suffix="%">0%</div><div className="kpi-label">Monitoring Availability</div></div>
        <div className="kpi-cell"><div className="kpi-num" data-count="95" data-suffix="%">0%</div><div className="kpi-label">Detection Accuracy</div></div>
        <div className="kpi-cell"><div className="kpi-num" data-count="40" data-suffix="%">0%</div><div className="kpi-label">Faster Recovery</div></div>
        <div className="kpi-cell"><div className="kpi-num" data-count="100" data-suffix="%">0%</div><div className="kpi-label">Event Logging</div></div>
      </motion.div>

      <div className="pulse-wrap">
        <svg viewBox="0 0 1200 90" preserveAspectRatio="none">
          <polyline id="pulseLine" fill="none" stroke="#00D4FF" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
        </svg>
      </div>

      {/* Floating diagnostic mini-cards — purely decorative motion, absolute
          positioned so they don't affect layout/flow of the hero content. */}
      <motion.div
        className="floating-diag fd-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: [0, -10, 0] }}
        transition={{ opacity: { duration: 0.6, delay: 0.6 }, y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
      >
        <span className="fd-dot" /> Freeze Engine <strong>ARMED</strong>
      </motion.div>
      <motion.div
        className="floating-diag fd-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: [0, -14, 0] }}
        transition={{ opacity: { duration: 0.6, delay: 0.75 }, y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 } }}
      >
        <span className="fd-dot ok" /> Health Score <strong>92</strong>
      </motion.div>
      <motion.div
        className="floating-diag fd-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: [0, -8, 0] }}
        transition={{ opacity: { duration: 0.6, delay: 0.9 }, y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 } }}
      >
        <span className="fd-dot" /> Recovery Engine <strong>STANDBY</strong>
      </motion.div>

      <motion.div
        className="scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        <motion.div
          className="scroll-indicator-dot"
          animate={{ y: [0, 14, 0], opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </header>
  );
}
