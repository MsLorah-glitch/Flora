export const aiToRoadmapHTML = `
<!-- AI DIAGNOSTICS -->
<section class="section-pad container reveal" id="ai">
  <div class="section-head">
    <span class="tag">06 — Copilot</span>
    <h2>AI Diagnostics Assistant</h2>
    <p>Ask it about the current incident, a metric, or what the recovery engine did and why.</p>
  </div>
  <div class="glass-card ai-wrap">
    <div>
      <h4 style="font-size:14px; margin-bottom:14px;">SUGGESTED QUERIES</h4>
      <div class="suggest-chip" onclick="askAI('Why did CPU spike at 14:02?')">Why did CPU spike at 14:02?</div>
      <div class="suggest-chip" onclick="askAI('Summarize the last freeze event')">Summarize the last freeze event</div>
      <div class="suggest-chip" onclick="askAI('Is recovery engine healthy?')">Is recovery engine healthy?</div>
      <div class="suggest-chip" onclick="askAI('Explain the health score')">Explain the health score</div>
      <p style="color:var(--text-dim); font-size:13px; margin-top:26px; line-height:1.6;">This assistant reasons over live telemetry, freeze-detection signals, and the event log to give IT operators plain-language answers instead of raw metrics.</p>
    </div>
    <div>
      <div class="chat-window" id="chatWindow">
        <div class="msg msg-ai">Hi, I'm the SYSTEM WITNESS diagnostics assistant. Ask me about current system health, past freeze events, or recovery actions.</div>
      </div>
      <div class="chat-input-row">
        <input id="chatInput" type="text" placeholder="Ask about a metric or incident..." onkeydown="if(event.key==='Enter'){askAI(this.value); this.value='';}">
        <button onclick="const i=document.getElementById('chatInput'); askAI(i.value); i.value='';">Send</button>
      </div>
    </div>
  </div>
</section>

<!-- TECH STACK -->
<section class="section-pad container reveal" id="techstack">
  <div class="section-head">
    <span class="tag">07 — Under The Hood</span>
    <h2>Technology Stack</h2>
    <p>A pragmatic, production-grade stack chosen for speed of iteration and reliability at the edge.</p>
  </div>
  <div class="stack-grid">
    <div class="stack-card"><div class="s-icon">⚛</div><h4>React + TypeScript</h4><span>Component architecture</span></div>
    <div class="stack-card"><div class="s-icon">🎨</div><h4>Tailwind CSS</h4><span>Design system &amp; theming</span></div>
    <div class="stack-card"><div class="s-icon">✦</div><h4>Framer Motion</h4><span>Interaction &amp; motion</span></div>
    <div class="stack-card"><div class="s-icon">🐍</div><h4>Python Backend</h4><span>FastAPI monitoring service</span></div>
    <div class="stack-card"><div class="s-icon">🗄</div><h4>SQLite</h4><span>Evidence &amp; event storage</span></div>
    <div class="stack-card"><div class="s-icon">📈</div><h4>React + Framer Motion</h4><span>Live analytics rendering</span></div>
    <div class="stack-card"><div class="s-icon">🔌</div><h4>WebSockets</h4><span>Real-time telemetry stream</span></div>
    <div class="stack-card"><div class="s-icon">🛡</div><h4>REST API</h4><span>Support &amp; diagnostics endpoints</span></div>
  </div>
</section>

<!-- WHY / IMPACT -->
<section class="section-pad container reveal" id="why">
  <div class="two-col" style="align-items:start;">
    <div>
      <span class="tag">08 — Why SYSTEM WITNESS™</span>
      <h2 style="font-size:28px; margin-bottom:20px;">Built for the moment nothing else catches</h2>
      <div class="item-card"><p><strong style="color:var(--text)">Evidence-first design.</strong> Every recovery action is backed by a preserved forensic snapshot, not a guess.</p></div>
      <div class="item-card"><p><strong style="color:var(--text)">Autonomous by default.</strong> Recovery doesn't wait on a human to be paged at 3 a.m.</p></div>
      <div class="item-card"><p><strong style="color:var(--text)">Built to be trusted.</strong> Transparent logs and an assistant that explains every decision it made.</p></div>
    </div>
    <div>
      <span class="tag">09 — Project Impact</span>
      <h2 style="font-size:28px; margin-bottom:20px;">Measured outcomes</h2>
      <div class="glass-card" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center;"><span style="font-size:14px; color:var(--text-dim);">Mean time to recovery</span><span class="mono" style="font-size:20px; color:var(--success);">↓ 40%</span></div>
      <div class="glass-card" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center;"><span style="font-size:14px; color:var(--text-dim);">Freeze detection accuracy</span><span class="mono" style="font-size:20px; color:var(--primary);">95%</span></div>
      <div class="glass-card" style="display:flex; justify-content:space-between; align-items:center;"><span style="font-size:14px; color:var(--text-dim);">Incidents with full evidence trail</span><span class="mono" style="font-size:20px; color:var(--accent);">100%</span></div>
    </div>
  </div>
</section>

<!-- ROADMAP -->
<section class="section-pad container reveal" id="roadmap">
  <div class="section-head">
    <span class="tag">10 — What's Next</span>
    <h2>Future Roadmap</h2>
    <p>SYSTEM WITNESS™ is under active development toward broader platform coverage and deeper autonomy.</p>
  </div>
  <div class="roadmap">
    <div class="road-item"><div class="road-dot"></div><span class="road-phase">PHASE 01 · SHIPPED</span><h4>Core monitoring, freeze detection &amp; manual recovery</h4><p>Real-time telemetry, baseline anomaly detection, and evidence capture on a single host.</p></div>
    <div class="road-item"><div class="road-dot" style="border-color:var(--secondary);"></div><span class="road-phase" style="color:var(--secondary);">PHASE 02 · IN PROGRESS</span><h4>Autonomous staged recovery engine</h4><p>Escalating recovery actions with rollback safety and full audit trail.</p></div>
    <div class="road-item"><div class="road-dot" style="border-color:var(--warning); box-shadow:0 0 10px rgba(255,200,87,0.4);"></div><span class="road-phase" style="color:var(--warning);">PHASE 03 · NEXT</span><h4>Fleet-wide monitoring &amp; multi-host correlation</h4><p>Cross-system pattern detection to catch cascading failures before they spread.</p></div>
    <div class="road-item"><div class="road-dot" style="border-color:var(--text-dim);"></div><span class="road-phase" style="color:var(--text-dim);">PHASE 04 · PLANNED</span><h4>Predictive freeze prevention</h4><p>ML-driven early warning that intervenes before a freeze fully manifests.</p></div>
  </div>
</section>

<!-- SUPPORT -->`;
