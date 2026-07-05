import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  { label: "Normal", desc: "Baseline responsiveness, all systems nominal.", color: "var(--success)" },
  { label: "Freeze Detected", desc: "Responsiveness gap crosses the behavioral threshold.", color: "var(--danger)" },
  { label: "Evidence Captured", desc: "Process, memory and stack state snapshotted to SQLite.", color: "var(--warning)" },
  { label: "Recovery Started", desc: "Recovery Engine escalates through staged actions.", color: "var(--secondary)" },
  { label: "System Restored", desc: "Responsiveness confirmed, incident logged and closed.", color: "var(--success)" },
];

export default function FreezeFlow() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((a) => (a + 1) % STEPS.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="section-pad container reveal" id="freeze-flow">
      <div className="section-head">
        <span className="tag">04B — Freeze Detection Flow</span>
        <h2>From First Hang to Full Recovery</h2>
        <p>A single automated path, replayed here on a loop so you can watch the state machine move.</p>
      </div>

      <div className="freeze-flow-track">
        {STEPS.map((step, i) => {
          const isActive = i === active;
          const isPast = i < active;
          return (
            <div className="freeze-flow-item" key={step.label}>
              <motion.div
                className={`freeze-flow-node ${isActive ? "is-active" : ""} ${isPast ? "is-past" : ""}`}
                animate={
                  isActive
                    ? { scale: [1, 1.08, 1], boxShadow: [`0 0 0px ${step.color}`, `0 0 26px ${step.color}`, `0 0 0px ${step.color}`] }
                    : { scale: 1 }
                }
                transition={isActive ? { duration: 2.2, repeat: Infinity } : { duration: 0.3 }}
                style={{ borderColor: isActive || isPast ? step.color : undefined }}
              >
                <span className="freeze-flow-index">{i + 1}</span>
                <div>
                  <strong>{step.label}</strong>
                  <p>{step.desc}</p>
                </div>
              </motion.div>
              {i < STEPS.length - 1 && (
                <div className="freeze-flow-arrow">
                  <motion.svg width="100%" height="24" viewBox="0 0 100 24" preserveAspectRatio="none">
                    <motion.line
                      x1="0" y1="12" x2="100" y2="12"
                      stroke={isPast ? step.color : "var(--border)"}
                      strokeWidth="2"
                      strokeDasharray="6 5"
                      animate={{ strokeDashoffset: [0, -22] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                    />
                  </motion.svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="freeze-flow-status glass-card"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
        >
          <span className="log-badge badge-info mono">LIVE STATE</span>
          <strong style={{ marginLeft: 10 }}>{STEPS[active].label}</strong>
          <span style={{ color: "var(--text-dim)", marginLeft: 10 }}>{STEPS[active].desc}</span>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
