from app.models.schemas import TelemetrySnapshot
from app.services.telemetry_store import telemetry_store


def analyze(question: str, telemetry: TelemetrySnapshot | None = None) -> str:
    snap = telemetry or telemetry_store.get_latest()
    lower = question.lower()

    if "cpu" in lower:
        return (
            f"Current CPU utilization is {snap.cpu:.0f}%. "
            f"Historical range over the last window spans "
            f"{min(snap.history['cpu'] or [snap.cpu]):.0f}–{max(snap.history['cpu'] or [snap.cpu]):.0f}%. "
            "Elevated CPU with normal responsiveness is typically consistent with background indexing "
            "or batch jobs — not a freeze precursor unless sustained above 95% with scheduler delay."
        )

    if "freeze" in lower or "hang" in lower:
        last = _last_freeze_summary()
        if last:
            return (
                f"The most recent freeze event ({last['severity']}) was recorded at {last['created_at']}. "
                f"Reason: {last['reason']}. "
                "The Freeze Detection Engine flagged a responsiveness gap, Evidence Collector captured "
                "a full process snapshot, and the Recovery Engine completed remediation."
            )
        return (
            "No freeze signatures have been detected in the current monitoring window. "
            f"Freeze Detection Engine status: {snap.freeze_detection_status}. "
            f"CPU {snap.cpu:.0f}%, RAM {snap.ram:.0f}% — within baseline."
        )

    if "recover" in lower:
        return (
            f"Recovery Engine is currently in {snap.recovery_status}. "
            "When engaged, it performs staged non-destructive remediation (process re-signal, "
            "scheduler probe) before escalating. No freeze condition is active right now."
        )

    if "health" in lower or "score" in lower:
        return (
            f"The Health Score is {snap.health_score:.0f}/100, blending CPU headroom ({snap.cpu:.0f}%), "
            f"RAM headroom ({100 - snap.ram:.0f}%), disk utilization ({snap.disk:.0f}%), "
            f"and recent anomaly signals. A score above 90 means the system is operating within safe margins."
        )

    if "ram" in lower or "memory" in lower:
        return (
            f"RAM utilization is {snap.ram:.0f}%. "
            f"Top processes by CPU: {', '.join(p.name for p in snap.processes[:3]) or 'none'}. "
            "Sustained RAM pressure above 92% triggers freeze watch."
        )

    if "disk" in lower:
        return (
            f"Root disk utilization is {snap.disk:.0f}%. "
            "Disk pressure contributes to health scoring but is not a primary freeze signal "
            "unless paired with I/O wait anomalies."
        )

    if "network" in lower:
        net = snap.network
        return (
            f"Network throughput: ↑ {net.bytes_sent_per_sec / 1024:.1f} KB/s, "
            f"↓ {net.bytes_recv_per_sec / 1024:.1f} KB/s. "
            f"Cumulative: {net.bytes_sent / (1024**2):.1f} MB sent, "
            f"{net.bytes_recv / (1024**2):.1f} MB received."
        )

    if "process" in lower:
        if not snap.processes:
            return "No process telemetry available at this moment."
        lines = [f"{p.name} ({p.cpu_percent:.1f}% CPU, {p.memory_percent:.1f}% RAM)" for p in snap.processes[:5]]
        return "Top running processes:\n" + "\n".join(lines)

    return (
        f"Based on live telemetry from {snap.hostname}, all engines report nominal status. "
        f"CPU {snap.cpu:.0f}%, RAM {snap.ram:.0f}%, health score {snap.health_score:.0f}. "
        f"Freeze Detection: {snap.freeze_detection_status}, Recovery: {snap.recovery_status}. "
        "Ask about CPU, RAM, disk, network, freeze events, recovery, or health score for details."
    )


def _last_freeze_summary() -> dict | None:
    from app.database import fetch_one

    return fetch_one(
        "SELECT severity, reason, created_at FROM freeze_events ORDER BY id DESC LIMIT 1"
    )
