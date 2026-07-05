export const navHTML = `
<nav>
  <div class="nav-inner">
    <div class="brand"><span class="brand-mark"></span>SYSTEM WITNESS<span style="font-size:11px; color:var(--text-dim); font-weight:400; margin-left:2px;">™</span></div>
    <div class="nav-links">
      <a href="#about">About</a>
      <a href="#architecture">Architecture</a>
      <a href="#dashboard">Dashboard</a>
      <a href="#ai">AI Diagnostics</a>
      <a href="#techstack">Tech Stack</a>
      <a href="#roadmap">Roadmap</a>
      <a href="#support">Support</a>
    </div>
    <div style="display:flex; align-items:center; gap:14px;">
      <span class="status-pill"><span class="status-dot"></span>ALL SYSTEMS MONITORED</span>
      <button class="nav-cta" onclick="document.getElementById('dashboard').scrollIntoView({behavior:'smooth'})">Launch Demo</button>
    </div>
  </div>
</nav>`;
