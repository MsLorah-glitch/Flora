import { useState, FormEvent } from "react";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  deviceName: string;
  os: string;
  category: string;
  priority: string;
  description: string;
}

const initialState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  organization: "",
  deviceName: "",
  os: "",
  category: "",
  priority: "",
  description: "",
};

type Status = "idle" | "submitting" | "success" | "error";

export default function SupportForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [status, setStatus] = useState<Status>("idle");
  const [ticketId, setTicketId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Something went wrong submitting your request.");
      }
      setTicketId(data.ticketId);
      setStatus("success");
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message || "Unable to reach the support service. Please try again.");
    }
  }

  function resetForm() {
    setForm(initialState);
    setStatus("idle");
    setTicketId("");
    setErrorMsg("");
  }

  if (status === "success") {
    return (
      <div className="success-box show">
        <div className="success-icon">✓</div>
        <h3>Request Submitted Successfully</h3>
        <p style={{ color: "var(--text-dim)", fontSize: 14 }}>
          A confirmation email is on its way to <strong style={{ color: "var(--text)" }}>{form.email}</strong>.
          Our team will respond according to the priority level selected.
        </p>
        <div className="tracking-id">{ticketId}</div>
        <button className="btn-secondary" style={{ marginTop: 10 }} onClick={resetForm}>
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form className="support-grid" onSubmit={handleSubmit}>
      <div className="field">
        <label>Full Name *</label>
        <input
          required
          type="text"
          placeholder="Jordan Reyes"
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Email Address *</label>
        <input
          required
          type="email"
          placeholder="jordan@company.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Phone Number *</label>
        <input
          required
          type="tel"
          placeholder="+1 555 010 2231"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Organization (Optional)</label>
        <input
          type="text"
          placeholder="Acme Corp"
          value={form.organization}
          onChange={(e) => update("organization", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Device Name (Optional)</label>
        <input
          type="text"
          placeholder="WKSTN-04A"
          value={form.deviceName}
          onChange={(e) => update("deviceName", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Operating System *</label>
        <select required value={form.os} onChange={(e) => update("os", e.target.value)}>
          <option value="">Select OS</option>
          <option>Windows 11</option>
          <option>Windows Server 2022</option>
          <option>macOS Sonoma</option>
          <option>Ubuntu 24.04 LTS</option>
          <option>Other Linux</option>
        </select>
      </div>
      <div className="field">
        <label>Problem Category *</label>
        <select required value={form.category} onChange={(e) => update("category", e.target.value)}>
          <option value="">Select category</option>
          <option>System Freeze</option>
          <option>Failed Recovery</option>
          <option>Dashboard / Reporting</option>
          <option>False Positive Alert</option>
          <option>Installation &amp; Setup</option>
          <option>Other</option>
        </select>
      </div>
      <div className="field">
        <label>Priority Level *</label>
        <select required value={form.priority} onChange={(e) => update("priority", e.target.value)}>
          <option value="">Select priority</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
      </div>
      <div className="field full">
        <label>Describe the Problem *</label>
        <textarea
          required
          rows={4}
          placeholder="What happened, when, and what you've already tried..."
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
        />
      </div>
      {status === "error" && (
        <div className="field full">
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid rgba(255,92,138,0.35)",
              background: "rgba(255,92,138,0.08)",
              color: "var(--danger)",
              fontSize: 13.5,
            }}
          >
            {errorMsg}
          </div>
        </div>
      )}
      <div className="field full">
        <button
          type="submit"
          className="btn-primary"
          style={{ width: "100%", justifyContent: "center", opacity: status === "submitting" ? 0.7 : 1 }}
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Submitting..." : "Submit Request"}
        </button>
      </div>
    </form>
  );
}
