import { useState } from "react";

const AVATARS = ["av-t","av-b","av-p","av-m","av-s"];

function getInitials(name) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function getBadgeClass(score) {
  return score >= 75 ? "badge-green" : score >= 50 ? "badge-amber" : "badge-red";
}

export default function Pipeline({ leads, onEmail }) {
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");

  const filtered = leads.filter((l) => {
    const matchSearch = l.company.toLowerCase().includes(search.toLowerCase()) || l.industry.toLowerCase().includes(search.toLowerCase());
    const matchScore = !scoreFilter || (scoreFilter === "hot" && l.score >= 75) || (scoreFilter === "warm" && l.score >= 50 && l.score < 75) || (scoreFilter === "cold" && l.score < 50);
    const matchIndustry = !industryFilter || l.industry === industryFilter;
    return matchSearch && matchScore && matchIndustry;
  });

  const hot = leads.filter((l) => l.score >= 75).length;
  const warm = leads.filter((l) => l.score >= 50 && l.score < 75).length;
  const cold = leads.filter((l) => l.score < 50).length;

  const exportCSV = () => {
    const rows = [["Company","Industry","Location","Score","Status"], ...leads.map((l) => [l.company, l.industry, l.location, l.score, l.status])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "leads_export.csv";
    a.click();
  };

  const categories = [
    { label: "Hot (75-100)", count: hot, total: leads.length, color: "#1D9E75" },
    { label: "Warm (50-74)", count: warm, total: leads.length, color: "#EF9F27" },
    { label: "Cold (0-49)", count: cold, total: leads.length, color: "#E24B4A" },
  ];

  return (
    <div>
      <div className="stat-row">
        <div className="metric"><span className="val">{leads.length}</span><div className="key">Total leads</div></div>
        <div className="metric"><span className="val" style={{ color: "#1D9E75" }}>{hot}</span><div className="key">Hot (75+)</div></div>
        <div className="metric"><span className="val" style={{ color: "#EF9F27" }}>{warm}</span><div className="key">Warm (50-74)</div></div>
      </div>

      <div className="card">
        <div className="export-bar">
          <h2 className="section-title" style={{ margin: 0 }}>Saved leads</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <input placeholder="Search..." style={{ width: 160, padding: "5px 8px", fontSize: 12 }} value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn btn-sm btn-primary" onClick={exportCSV}>Export CSV</button>
          </div>
        </div>

        <div className="filters">
          <select style={{ fontSize: 12 }} value={scoreFilter} onChange={(e) => setScoreFilter(e.target.value)}>
            <option value="">All scores</option>
            <option value="hot">Hot (75+)</option>
            <option value="warm">Warm (50-74)</option>
            <option value="cold">Cold (&lt;50)</option>
          </select>
          <select style={{ fontSize: 12 }} value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)}>
            <option value="">All industries</option>
            {[...new Set(leads.map((l) => l.industry))].map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>

        <table className="leads-table">
          <thead>
            <tr>
              <th>Company</th><th>Industry</th><th>Location</th><th>Score</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l, i) => (
              <tr key={i}>
                <td>
                  <span className={`avatar ${AVATARS[i % AVATARS.length]}`}>{getInitials(l.company)}</span>
                  {l.company}
                </td>
                <td>{l.industry}</td>
                <td>{l.location}</td>
                <td><span className={`badge ${getBadgeClass(l.score)}`}>{l.score}</span></td>
                <td><span className="badge badge-blue">{l.status}</span></td>
                <td><button className="btn btn-sm" onClick={() => onEmail(l)}>Email</button></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--color-text-secondary)", padding: 24 }}>No leads match your filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <h3 className="section-title">Score distribution</h3>
        {categories.map((c) => {
          const pct = c.total ? Math.round((c.count / c.total) * 100) : 0;
          return (
            <div key={c.label} className="progress-wrap">
              <div className="progress-label"><span>{c.label}</span><span>{c.count} leads ({pct}%)</span></div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%`, background: c.color }} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
