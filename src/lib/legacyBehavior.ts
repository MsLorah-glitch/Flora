// @ts-nocheck
// Legacy interactive behavior ported from the original preview.html.
// Drives: scroll reveals, KPI counters, hero pulse waveform, architecture flow
// generation, and the AI Diagnostics chat widget. Live dashboard telemetry now
// lives entirely in <Dashboard/> as real React state (see components/Dashboard.tsx).
export function initLegacyBehavior() {
  // Guard against double-invocation (e.g. React 18 StrictMode dev double-effect)
  if ((window as any).__witnessBehaviorInit) return;
  (window as any).__witnessBehaviorInit = true;
// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);}})},{threshold:0.12});
revealEls.forEach(el=>io.observe(el));

// KPI counters
const kpiEls = document.querySelectorAll('.kpi-num');
let kpiStarted = false;
function animateKPIs(){
  if(kpiStarted) return; kpiStarted = true;
  kpiEls.forEach(el=>{
    const target = parseFloat(el.dataset.count); const suffix = el.dataset.suffix||'';
    let cur = 0; const dur = 1400; const start = performance.now();
    function tick(now){
      const p = Math.min((now-start)/dur,1);
      cur = target * (1-Math.pow(1-p,3));
      el.textContent = (target % 1 === 0 ? Math.floor(cur) : cur.toFixed(1)) + suffix;
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting) animateKPIs();})},{threshold:0.3}).observe(document.querySelector('.kpi-row'));

// Pulse waveform
const pulseLine = document.getElementById('pulseLine');
let pulseOffset = 0;
function drawPulse(){
  let pts = [];
  for(let x=0;x<=1200;x+=6){
    let y = 45;
    const t = (x+pulseOffset);
    if(Math.floor(t/240)%4===0 && (t%240)>100 && (t%240)<130){
      const local = (t%240)-100;
      y = 45 - Math.sin(local/30*Math.PI)* (local<15?70:-30);
    } else {
      y = 45 + Math.sin(t/40)*4;
    }
    pts.push(x+','+y);
  }
  pulseLine.setAttribute('points', pts.join(' '));
  pulseOffset += 3;
  requestAnimationFrame(drawPulse);
}
drawPulse();

// Architecture flow
const archSteps = [
  ['01','User','Interacts with monitored endpoints'],
  ['02','Monitoring Engine','Continuous CPU / RAM / Disk / GPU telemetry'],
  ['03','Freeze Detection Engine','Behavioral pattern analysis for true hangs'],
  ['04','Evidence Collector','Forensic snapshot of system state'],
  ['05','Recovery Engine','Staged autonomous remediation'],
  ['06','SQLite Database','Durable event & evidence storage'],
  ['07','Analytics','Health scoring & trend detection'],
  ['08','Reports','IT-ready incident summaries'],
];
const archFlow = document.getElementById('archFlow');
archSteps.forEach((s,i)=>{
  const node = document.createElement('div');
  node.className='arch-node';
  node.innerHTML = `<div class="idx">${s[0]}</div><div><strong>${s[1]}</strong><span>${s[2]}</span></div>`;
  archFlow.appendChild(node);
  if(i<archSteps.length-1){
    const c = document.createElement('div'); c.className='arch-connector'; archFlow.appendChild(c);
  }
});


// AI Assistant — backed by /api/diagnostics/ask
const chatWindow = document.getElementById('chatWindow');
async function askAI(text){
  if(!text || !text.trim()) return;
  const userMsg = document.createElement('div'); userMsg.className='msg msg-user'; userMsg.textContent = text;
  chatWindow.appendChild(userMsg);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  // Thinking indicator: pulsing dots + a small waveform, standing in for
  // "AI is analyzing live telemetry" while the request is in flight.
  const thinking = document.createElement('div');
  thinking.className = 'msg msg-ai';
  thinking.innerHTML = `
    <div class="msg-thinking"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
    <div class="msg-waveform">${Array.from({length:14}).map((_,i)=>`<span style="animation-delay:${i*0.06}s"></span>`).join('')}</div>
  `;
  chatWindow.appendChild(thinking);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  let reply = 'Diagnostics service unavailable.';
  let confidence = null;
  try {
    const res = await fetch('/api/diagnostics/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: text }),
    });
    const data = await res.json();
    reply = data.reply || reply;
    confidence = typeof data.confidence === 'number' ? data.confidence : null;
  } catch {
    reply = 'Unable to reach the diagnostics service. Ensure the backend is running.';
  }

  // Replace the thinking bubble with a text node we can type into, plus an
  // optional confidence badge if the backend provided one.
  thinking.innerHTML = '';
  const textEl = document.createElement('span');
  thinking.appendChild(textEl);
  if (confidence !== null) {
    const badge = document.createElement('div');
    badge.className = 'msg-confidence';
    badge.textContent = `Confidence ${Math.round(confidence)}%`;
    thinking.appendChild(badge);
  }

  let i = 0;
  const typeStep = () => {
    textEl.textContent = reply.slice(0, i);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    i += Math.max(1, Math.round(reply.length / 120));
    if (i <= reply.length) requestAnimationFrame(() => setTimeout(typeStep, 12));
    else textEl.textContent = reply;
  };
  typeStep();
}
// Expose for the inline onclick handlers rendered from the original markup
(window as any).askAI = askAI;
}
