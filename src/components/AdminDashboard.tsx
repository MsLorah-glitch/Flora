import { useState, FormEvent } from "react";

interface Ticket {
  ticket_id: string;
  full_name: string;
  email: string;
  phone: string;
  organization: string | null;
  device_name: string | null;
  os: string;
  category: string;
  priority: string;
  description: string;
  status: string;
  created_at: string;
}

const priorityColor: Record<string, string> = {
  Low: "var(--success)",
  Medium: "var(--primary)",
  High: "var(--warning)",
  Critical: "var(--danger)",
};

export default function AdminDashboard() {
  const [apiKey, setApiKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadTickets(key: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tickets", {
        headers: { "x-admin-key": key },
      });
      if (res.status === 401) {
        throw new Error("Invalid admin key.");
      }
      if (!res.ok) throw new Error("Failed to load tickets.");
      const data = await res.json();
      setTickets(data.tickets || []);
      setAuthed(true);
      sessionStorage.setItem("witness_admin_key", key);
    } catch (err: any) {
      setError(err.message || "Could not authenticate.");
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    loadTickets(apiKey);
  }

  if (!authed) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg)",
        }}
      >
        <div className="glass-card" style={{ width: 380 }}>
          <h3 style={{ marginBottom: 6 }}>Admin Access</h3>
          <p style={{ color: "var(--text-dim)", fontSize: 13, marginBottom: 18 }}>
            Enter the admin API key to view submitted support tickets.
          </p>
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <input
              type="password"
              placeholder="Admin API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "12px 14px",
                color: "var(--text)",
                fontSize: 13.5,
                outline: "none",
              }}
              required
            />
            {error && <div style={{ color: "var(--danger)", fontSize: 12.5 }}>{error}</div>}
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? "Checking..." : "View Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "40px 32px" }}>
      <div className="container" style={{ padding: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <div>
            <h2 style={{ fontSize: 26 }}>Support Ticket Admin</h2>
            <p style={{ color: "var(--text-dim)", fontSize: 13.5 }}>{tickets.length} ticket(s) on record</p>
          </div>
          <button className="btn-secondary" onClick={() => loadTickets(apiKey)}>
            Refresh
          </button>
        </div>

        <div className="glass-card" style={{ padding: 0, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                {["Ticket ID", "Name", "Email", "Category", "Priority", "OS", "Submitted"].map((h) => (
                  <th key={h} style={{ padding: "14px 16px", color: "var(--text-dim)", fontWeight: 500, fontSize: 12 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.ticket_id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "12px 16px", fontFamily: "'JetBrains Mono',monospace", color: "var(--primary)" }}>
                    {t.ticket_id}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{t.full_name}</td>
                  <td style={{ padding: "12px 16px", color: "var(--text-dim)" }}>{t.email}</td>
                  <td style={{ padding: "12px 16px" }}>{t.category}</td>
                  <td style={{ padding: "12px 16px", color: priorityColor[t.priority] || "var(--text)" }}>
                    {t.priority}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--text-dim)" }}>{t.os}</td>
                  <td style={{ padding: "12px 16px", color: "var(--text-dim)" }}>
                    {new Date(t.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {tickets.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: 30, textAlign: "center", color: "var(--text-dim)" }}>
                    No tickets submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
