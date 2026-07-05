import { useRef } from "react";
import { motion } from "framer-motion";

interface Feature {
  icon: string;
  title: string;
  desc: string;
}

const FEATURES: Feature[] = [
  { icon: "◈", title: "Real-Time Monitoring", desc: "Continuous telemetry on CPU, RAM, disk, GPU and process health at sub-second resolution." },
  { icon: "⛔", title: "Freeze Detection Engine", desc: "Pattern-based responsiveness analysis that distinguishes a true hang from normal load spikes." },
  { icon: "🗂", title: "Evidence Collector", desc: "Automatic forensic snapshots — process trees, memory maps, stack state — the instant anomalies appear." },
  { icon: "⟲", title: "Recovery Engine", desc: "Staged, autonomous recovery actions that escalate only as far as the situation requires." },
  { icon: "📊", title: "KPI Analytics", desc: "Health scores, MTTR, and detection-accuracy trends surfaced for engineering and leadership alike." },
  { icon: "💬", title: "AI Diagnostics Assistant", desc: "A conversational layer that explains incidents in plain language and recommends next actions." },
];

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", `${x}%`);
    el.style.setProperty("--my", `${y}%`);
  };

  return (
    <motion.div
      ref={ref}
      className="glass-card feature-card-3d"
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className="feat-icon">{feature.icon}</div>
      <h3>{feature.title}</h3>
      <p>{feature.desc}</p>
    </motion.div>
  );
}

export default function Features() {
  return (
    <section className="section-pad container reveal" id="features">
      <div className="section-head">
        <span className="tag">03 — Capabilities</span>
        <h2>Core Features</h2>
        <p>Everything required to observe, prove, and resolve a freeze — in one connected pipeline.</p>
      </div>
      <div className="feat-grid">
        {FEATURES.map((f, i) => (
          <FeatureCard key={f.title} feature={f} index={i} />
        ))}
      </div>
    </section>
  );
}
