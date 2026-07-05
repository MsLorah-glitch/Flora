import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Telemetry {
  cpu: number;
  ram: number;
  disk: number;
  gpu: number;
  netUp: number;
  netDown: number;
  temp: number;
  health: number;
  threat: "Low" | "Elevated" | "High";
}

interface LogEntry {
  id: number;
  time: string;
  level: "INFO" | "WARN" | "CRIT" | "OK";
  text: string;
}

interface ProcRow {
  name: string;
  cpu: number;
}

const LOG_TEMPLATES: Array<[LogEntry["level"], string]> = [
  ["INFO", "Monitoring heartbeat received from HOST-WITNESS-PRD-04"],
  ["INFO", "Baseline recalibrated for CPU responsiveness window"],
  ["WARN", "RAM usage crossed 78% threshold, watching for sustained load"],
  ["OK", "Evidence snapshot verified and stored to SQLite"],
  ["WARN", "Process explorer.exe response latency elevated (220ms)"],
  ["CRIT", "Freeze pattern suspected — initiating evidence capture"],
  ["OK", "Recovery Engine restored responsiveness in 1.8s"],
  ["INFO", "Health score recalculated: no anomalies detected"],
];

const BADGE_CLASS: Record<LogEntry["level"], string> = {
  INFO: "badge-info",
  WARN: "badge-warn",
  CRIT: "badge-crit",
  OK: "badge-ok",
};

const PROC_NAMES = ["witness-agent.exe", "svchost.exe", "explorer.exe", "chrome.exe", "node.exe", "sqlite-writer", "recovery-daemon", "python.exe"];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/** Small animated SVG progress ring used for each headline metric. */
function ProgressRing({ value, color, size = 64 }: { value: number; color: string; size?: number }) {
  const r = (size - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamp(value, 0, 100) / 100) * circumference;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      />
    </svg>
  );
}

/** Lightweight, fully-React sparkline — no chart library, no canvas. */
function Sparkline({ data, color, height = 90 }: { data: number[]; color: string; height?: number }) {
  const width = 100;
  const max = 100;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (clamp(v, 0, max) / max) * height;
      return `${x},${y}`;
    })
    .join(" ");
  const areaPoints = `0,${height} ${points} ${width},${height}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ width: "100%", height }}>
      <polygon points={areaPoints} fill={color} opacity={0.08} />
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const HISTORY_LEN = 30;

export default function Dashboard() {
  const [telemetry, setTelemetry] = useState<Telemetry>({
    cpu: 32, ram: 44, disk: 51, gpu: 22, netUp: 4, netDown: 12, temp: 54, health: 92, threat: "Low",
  });
  const [cpuHistory, setCpuHistory] = useState<number[]>(() => Array.from({ length: HISTORY_LEN }, () => rand(20, 45)));
  const [ramHistory, setRamHistory] = useState<number[]>(() => Array.from({ length: HISTORY_LEN }, () => rand(35, 55)));
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [procs, setProcs] = useState<ProcRow[]>(() => PROC_NAMES.slice(0, 6).map((name) => ({ name, cpu: rand(0.5, 18) })));
  const [now, setNow] = useState(new Date());
  const logIdRef = useRef(0);
  const usingRealDataRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      // Try a real backend first; fall back to a realistic random-walk
      // simulation if it's unavailable. Either path updates state every
      // second — the dashboard never sits still.
      let next: Telemetry | null = null;
      try {
        const res = await fetch("/api/telemetry/live");
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.cpu === "number") {
            usingRealDataRef.current = true;
            next = {
              cpu: data.cpu, ram: data.ram, disk: data.disk, gpu: data.gpu ?? rand(10, 45),
              netUp: data.netUp ?? rand(1, 8), netDown: data.netDown ?? rand(4, 30),
              temp: data.temp ?? rand(48, 68), health: data.health ?? 92,
              threat: data.threat ?? "Low",
            };
          }
        }
      } catch {
        /* no backend reachable — simulate below */
      }

      if (!next) {
        setTelemetry((prev) => {
          const cpu = clamp(prev.cpu + rand(-6, 6), 15, 82);
          const ram = clamp(prev.ram + rand(-4, 4), 30, 80);
          const disk = clamp(prev.disk + rand(-2, 2), 35, 78);
          const gpu = clamp(prev.gpu + rand(-5, 5), 5, 60);
          const netUp = clamp(prev.netUp + rand(-1, 1), 0.5, 12);
          const netDown = clamp(prev.netDown + rand(-3, 3), 2, 60);
          const temp = clamp(prev.temp + rand(-1, 1), 42, 74);
          const health = clamp(prev.health + rand(-1.5, 1.5), 82, 99);
          const threat: Telemetry["threat"] = health > 90 ? "Low" : health > 80 ? "Elevated" : "High";
          next = { cpu, ram, disk, gpu, netUp, netDown, temp, health, threat };
          return next;
        });
      } else {
        setTelemetry(next);
      }

      if (cancelled) return;

      setCpuHistory((h) => [...h.slice(1), next!.cpu]);
      setRamHistory((h) => [...h.slice(1), next!.ram]);
      setProcs(() => PROC_NAMES.slice(0, 6).map((name) => ({ name, cpu: rand(0.5, 18) })));
      setNow(new Date());

      if (Math.random() < 0.4) {
        const [level, text] = LOG_TEMPLATES[Math.floor(rand(0, LOG_TEMPLATES.length))];
        logIdRef.current += 1;
        setLogs((prevLogs) => {
          const entry: LogEntry = {
            id: logIdRef.current,
            time: new Date().toTimeString().slice(0, 8),
            level,
            text,
          };
          return [entry, ...prevLogs].slice(0, 8);
        });
      }
    };

    // seed a few log lines immediately so the panel is never empty
    setLogs(
      Array.from({ length: 5 }).map((_, i) => {
        const [level, text] = LOG_TEMPLATES[i % LOG_TEMPLATES.length];
        logIdRef.current += 1;
        return { id: logIdRef.current, time: new Date().toTimeString().slice(0, 8), level, text };
      })
    );

    tick();
    const id = setInterval(tick, 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const engineStatus = telemetry.threat === "High" ? "TRIGGERED" : telemetry.threat === "Elevated" ? "WATCHING" : "ARMED";
  const recoveryStatus = telemetry.threat === "High" ? "ACTING" : "STANDBY";
  const threatColor = telemetry.threat === "High" ? "var(--danger)" : telemetry.threat === "Elevated" ? "var(--warning)" : "var(--success)";

  return (
    <motion.section
      className="section-pad container"
      id="dashboard"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <div className="section-head">
        <span className="tag">05 — Live Enterprise Dashboard</span>
        <h2>Live Monitoring Dashboard</h2>
        <p>Fully React-driven telemetry, updating every second — the same surface an IT operator would watch in production.</p>
      </div>

      <div className="dash-shell">
        <div className="dash-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <motion.span
              className="status-dot"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="mono" style={{ fontSize: 13 }}>HOST-WITNESS-PRD-04 · monitoring active{usingRealDataRef.current ? "" : " (simulated)"}</span>
          </div>
          <span className="mono" style={{ fontSize: 12, color: "var(--text-dim)" }}>{now.toTimeString().slice(0, 8)}</span>
        </div>

        <div className="dash-body">
          <div className="metric-card metric-ring-card">
            <div className="metric-top"><span className="metric-title">CPU USAGE</span></div>
            <div className="metric-ring-row">
              <ProgressRing value={telemetry.cpu} color="var(--primary)" />
              <span className="metric-val mono" style={{ color: "var(--primary)" }}>{Math.round(telemetry.cpu)}%</span>
            </div>
          </div>
          <div className="metric-card metric-ring-card">
            <div className="metric-top"><span className="metric-title">RAM USAGE</span></div>
            <div className="metric-ring-row">
              <ProgressRing value={telemetry.ram} color="var(--secondary)" />
              <span className="metric-val mono" style={{ color: "var(--secondary)" }}>{Math.round(telemetry.ram)}%</span>
            </div>
          </div>
          <div className="metric-card metric-ring-card">
            <div className="metric-top"><span className="metric-title">DISK USAGE</span></div>
            <div className="metric-ring-row">
              <ProgressRing value={telemetry.disk} color="var(--warning)" />
              <span className="metric-val mono" style={{ color: "var(--warning)" }}>{Math.round(telemetry.disk)}%</span>
            </div>
          </div>
          <div className="metric-card metric-ring-card">
            <div className="metric-top"><span className="metric-title">GPU USAGE</span></div>
            <div className="metric-ring-row">
              <ProgressRing value={telemetry.gpu} color="var(--accent)" />
              <span className="metric-val mono" style={{ color: "var(--accent)" }}>{Math.round(telemetry.gpu)}%</span>
            </div>
          </div>

          <div className="dash-row2">
            <div className="panel">
              <h4>PERFORMANCE — LAST 30s</h4>
              <Sparkline data={cpuHistory} color="#00D4FF" />
              <div style={{ display: "flex", gap: 16, marginTop: 6, fontSize: 11.5, color: "var(--text-dim)" }}>
                <span><span style={{ color: "var(--primary)" }}>●</span> CPU</span>
                <span><span style={{ color: "var(--secondary)" }}>●</span> RAM</span>
              </div>
              <Sparkline data={ramHistory} color="#0078FF" height={50} />
            </div>
            <div className="panel">
              <h4>SYSTEM HEALTH SCORE</h4>
              <div className="health-ring-wrap">
                <ProgressRing value={telemetry.health} color={telemetry.health > 90 ? "#00FF9D" : "#FFC857"} size={96} />
                <div>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 600, color: telemetry.health > 90 ? "var(--success)" : "var(--warning)" }}>
                    {Math.round(telemetry.health)}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-dim)" }}>
                    {telemetry.health > 90 ? "Stable · No anomalies" : "Elevated load detected"}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <div className="engine-row"><span style={{ fontSize: 13 }}>Freeze Detection Engine</span><span className={`log-badge mono ${engineStatus === "ARMED" ? "badge-ok" : engineStatus === "WATCHING" ? "badge-warn" : "badge-crit"}`}>{engineStatus}</span></div>
                <div className="engine-row"><span style={{ fontSize: 13 }}>Recovery Engine</span><span className={`log-badge mono ${recoveryStatus === "STANDBY" ? "badge-info" : "badge-crit"}`}>{recoveryStatus}</span></div>
                <div className="engine-row"><span style={{ fontSize: 13 }}>Threat Level</span><span className="log-badge mono" style={{ background: `${threatColor}22`, color: threatColor }}>{telemetry.threat.toUpperCase()}</span></div>
                <div className="engine-row"><span style={{ fontSize: 13 }}>Security Status</span><span className="log-badge badge-ok mono">PROTECTED</span></div>
              </div>
            </div>
          </div>

          <div className="dash-row2">
            <div className="panel">
              <h4>NETWORK ACTIVITY</h4>
              <div className="net-bars">
                <div className="net-bar-group">
                  <span className="net-bar-label">↑ Upload</span>
                  <div className="bar-track"><motion.div className="bar-fill" style={{ background: "var(--primary)" }} animate={{ width: `${(telemetry.netUp / 12) * 100}%` }} transition={{ duration: 0.5 }} /></div>
                  <span className="mono net-bar-val">{telemetry.netUp.toFixed(1)} Mb/s</span>
                </div>
                <div className="net-bar-group">
                  <span className="net-bar-label">↓ Download</span>
                  <div className="bar-track"><motion.div className="bar-fill" style={{ background: "var(--secondary)" }} animate={{ width: `${(telemetry.netDown / 60) * 100}%` }} transition={{ duration: 0.5 }} /></div>
                  <span className="mono net-bar-val">{telemetry.netDown.toFixed(1)} Mb/s</span>
                </div>
                <div className="net-bar-group">
                  <span className="net-bar-label">Temperature</span>
                  <div className="bar-track"><motion.div className="bar-fill" style={{ background: "var(--warning)" }} animate={{ width: `${((telemetry.temp - 30) / 60) * 100}%` }} transition={{ duration: 0.5 }} /></div>
                  <span className="mono net-bar-val">{Math.round(telemetry.temp)}°C</span>
                </div>
              </div>
            </div>
            <div className="panel">
              <h4>RUNNING PROCESSES</h4>
              <div style={{ maxHeight: 180, overflowY: "auto" }}>
                {procs.map((p) => (
                  <div className="log-row" key={p.name} style={{ justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text)" }}>{p.name}</span>
                    <span className="mono" style={{ color: "var(--text-dim)" }}>{p.cpu.toFixed(1)}% CPU</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="dash-row2">
            <div className="panel" style={{ gridColumn: "1 / -1" }}>
              <h4>LIVE EVENT TIMELINE / INCIDENT LOGS</h4>
              <div style={{ maxHeight: 230, overflowY: "auto" }}>
                <AnimatePresence initial={false}>
                  {logs.map((log) => (
                    <motion.div
                      key={log.id}
                      className="log-row"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="log-time">{log.time}</span>
                      <span className={`log-badge ${BADGE_CLASS[log.level]}`}>{log.level}</span>
                      <span style={{ color: "var(--text-dim)" }}>{log.text}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
