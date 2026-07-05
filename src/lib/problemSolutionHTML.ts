export const problemSolutionHTML = `
<!-- PROBLEM / SOLUTION -->
<section class="section-pad container reveal" id="problem">
  <div class="section-head">
    <span class="tag">02 — The Gap</span>
    <h2>Problem Statement &amp; Proposed Solution</h2>
    <p>Traditional monitoring tells you a system is unreachable. It rarely tells you why it froze, what state it was in, or how to bring it back without a manual reboot.</p>
  </div>
  <div class="two-col">
    <div class="glass-card problem-card">
      <h4>THE PROBLEM</h4>
      <div class="item-card" style="border-color:rgba(255,92,138,0.2);"><p><strong style="color:var(--text)">Silent freezes go undetected.</strong> Uptime monitors ping a port, not a process — a hung system can still answer "alive."</p></div>
      <div class="item-card" style="border-color:rgba(255,92,138,0.2);"><p><strong style="color:var(--text)">Evidence disappears on reboot.</strong> By the time IT investigates, the diagnostic state that mattered is already gone.</p></div>
      <div class="item-card" style="border-color:rgba(255,92,138,0.2);"><p><strong style="color:var(--text)">Recovery is manual and slow.</strong> Someone has to notice, remote in, and force a restart — often the slowest possible path back to service.</p></div>
    </div>
    <div class="glass-card solution-card">
      <h4>THE SOLUTION</h4>
      <div class="item-card" style="border-color:rgba(0,255,157,0.2);"><p><strong style="color:var(--text)">Behavioral freeze detection.</strong> A dedicated engine watches responsiveness patterns, not just uptime, to catch true hangs.</p></div>
      <div class="item-card" style="border-color:rgba(0,255,157,0.2);"><p><strong style="color:var(--text)">Automatic evidence capture.</strong> The moment a freeze is suspected, process, memory and system state are snapshotted to SQLite.</p></div>
      <div class="item-card" style="border-color:rgba(0,255,157,0.2);"><p><strong style="color:var(--text)">Staged autonomous recovery.</strong> A recovery engine escalates through least-to-most disruptive actions until the system responds again.</p></div>
    </div>
  </div>
</section>`;
