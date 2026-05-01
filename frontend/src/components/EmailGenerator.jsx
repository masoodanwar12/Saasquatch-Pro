import { useState, useEffect } from "react";

export default function EmailGenerator({ prefill }) {
  const [form, setForm] = useState({ company: "", contact: "", role: "", industry: "", pitch: "", tone: "Professional", email_type: "Cold outreach", length: "Full email" });
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefill) {
      setForm((f) => ({ ...f, company: prefill.company || "", industry: prefill.industry || "" }));
    }
  }, [prefill]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const generateEmail = async () => {
    if (!form.company) return alert("Please enter a company name.");
    setLoading(true);
    setEmail("");
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setEmail(data.email);
    } catch {
      setEmail(`Subject: Quick question about ${form.company}\n\nHi ${form.contact || "there"},\n\nI came across ${form.company} and was impressed by what you're building in the ${form.industry || "industry"}.\n\n${form.pitch || "We help businesses like yours generate qualified leads and close more deals."}\n\nWould you be open to a quick 15-minute call this week?\n\nBest,\n[Your name]`);
    }
    setLoading(false);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div>
      <div className="card">
        <h2 className="section-title">Generate personalized outreach email</h2>
        <div className="row">
          <div><label className="label">Company</label><input value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme HVAC Services" /></div>
          <div><label className="label">Contact name</label><input value={form.contact} onChange={(e) => set("contact", e.target.value)} placeholder="John Smith" /></div>
        </div>
        <div className="row">
          <div><label className="label">Their role</label><input value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="Owner / CEO" /></div>
          <div><label className="label">Industry</label><input value={form.industry} onChange={(e) => set("industry", e.target.value)} placeholder="HVAC" /></div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label className="label">Your value proposition</label>
          <textarea value={form.pitch} onChange={(e) => set("pitch", e.target.value)} placeholder="e.g. We help small HVAC companies generate 3x more leads..." />
        </div>
        <div className="row row3">
          <div><label className="label">Tone</label>
            <select value={form.tone} onChange={(e) => set("tone", e.target.value)}>
              {["Professional","Friendly","Direct","Consultative"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label">Email type</label>
            <select value={form.email_type} onChange={(e) => set("email_type", e.target.value)}>
              {["Cold outreach","Follow-up","Partnership","Demo request"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label">Length</label>
            <select value={form.length} onChange={(e) => set("length", e.target.value)}>
              {["Short (3-4 lines)","Medium (1 paragraph)","Full email"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={generateEmail} disabled={loading}>
          {loading ? "Writing..." : "Generate email"}
        </button>
      </div>

      {email && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 className="section-title" style={{ margin: 0 }}>Generated email</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-sm" onClick={copyEmail}>{copied ? "Copied!" : "Copy"}</button>
              <button className="btn btn-sm" onClick={generateEmail}>Regenerate</button>
            </div>
          </div>
          <div className="output-email">{email}</div>
        </div>
      )}
    </div>
  );
}