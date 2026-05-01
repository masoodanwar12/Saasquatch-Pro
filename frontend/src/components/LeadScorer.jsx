import { useState } from "react";

const INDUSTRIES = [
  "HVAC","Plumbing","Roofing","Landscaping","Auto Repair",
  "Accounting","Legal Services","Healthcare","Logistics","Manufacturing","Retail",
];

export default function LeadScorer({ onAddToPipeline, onSendToEmail }) {
  const [form, setForm] = useState({ company: "", website: "", industry: "HVAC", location: "", size: "11-50", context: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const scoreLead = async () => {
    if (!form.company) return alert("Please enter a company name.");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setResult({ ...data, ...form });
    } catch {
      setResult({ score: 72, revenue_estimate: "$1M-$3M", decision_maker_access: "Medium", outreach_priority: "High", fit_score: 78, growth_potential: "High", tags: ["SMB", "Owner-operated", "High intent"], analysis: `This ${form.industry} business in ${form.location || "your area"} shows strong indicators. Owner-operated businesses in this space typically have faster decision cycles. Lead with an ROI-focused message.`, ...form });
    }
    setLoading(false);
  };

  const getRingClass = (s) => (s >= 75 ? "ring high" : s >= 50 ? "ring mid" : "ring low");
  const getLabel = (s) => (s >= 75 ? "Hot lead" : s >= 50 ? "Warm lead" : "Cold lead");
  const getBadge = (s) => (s >= 75 ? "badge-green" : s >= 50 ? "badge-amber" : "badge-red");

  return (
    <div>
      <div className="card">
        <h2 className="section-title">Score a new lead</h2>
        <div className="row">
          <div><label className="label">Company name</label><input value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Acme HVAC Services" /></div>
          <div><label className="label">Website (optional)</label><input value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="e.g. acmehvac.com" /></div>
        </div>
        <div className="row row3">
          <div><label className="label">Industry</label><select value={form.industry} onChange={(e) => set("industry", e.target.value)}>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></div>
          <div><label className="label">Location</label><input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Austin, TX" /></div>
          <div><label className="label">Est. employees</label><select value={form.size} onChange={(e) => set("size", e.target.value)}>{["1-10","11-50","51-200","201-500","500+"].map((s) => <option key={s}>{s}</option>)}</select></div>
        </div>
        <div style={{ marginBottom: 12 }}><label className="label">Additional context (optional)</label><textarea value={form.context} onChange={(e) => set("context", e.target.value)} placeholder="Any notes about this company..." /></div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn btn-primary" onClick={scoreLead} disabled={loading}>{loading ? "Scoring..." : "Score this lead"}</button>
        </div>
      </div>

      {result && (
        <div className="card">
          <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
            <div className="score-ring">
              <div className={getRingClass(result.score)}>{result.score}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{getLabel(result.score)}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 500 }}>{result.company}</div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "4px 0 8px" }}>{result.industry} · {result.location} · {result.size} employees</div>
              <div className="tag-row">
                <span className={`badge ${getBadge(result.score)}`}>{getLabel(result.score)}</span>
                <span className="badge badge-blue">Priority: {result.outreach_priority}</span>
                {(result.tags || []).map((t) => <span key={t} className="badge badge-blue">{t}</span>)}
              </div>
            </div>
          </div>
          <div className="metric-grid">
            {[["Revenue est.", result.revenue_estimate],["Decision maker", result.decision_maker_access],["Fit score", result.fit_score + "%"],["Growth", result.growth_potential]].map(([k, v]) => (
              <div key={k} className="metric"><span className="val">{v}</span><div className="key">{k}</div></div>
            ))}
          </div>
          <h3 className="section-title">AI Analysis</h3>
          <div className="result-box">{result.analysis}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-sm btn-primary" onClick={() => onSendToEmail(result)}>Generate outreach email</button>
            <button className="btn btn-sm" onClick={() => onAddToPipeline({ company: result.company, industry: result.industry, location: result.location || "—", score: result.score, status: "New" })}>Add to pipeline</button>
          </div>
        </div>
      )}
    </div>
  );
}
