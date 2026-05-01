import { useState } from "react";
import LeadScorer from "./components/LeadScorer";
import EmailGenerator from "./components/EmailGenerator";
import Pipeline from "./components/Pipeline";
import "./index.css";

export default function App() {
  const [tab, setTab] = useState("scorer");
  const [pipeline, setPipeline] = useState([
    { company: "Peak HVAC Solutions", industry: "HVAC", location: "Austin, TX", score: 88, status: "Contacted" },
    { company: "BlueLine Plumbing", industry: "Plumbing", location: "Dallas, TX", score: 76, status: "New" },
    { company: "SkyHigh Roofing", industry: "Roofing", location: "Houston, TX", score: 61, status: "New" },
    { company: "GreenThumb Landscaping", industry: "Landscaping", location: "Denver, CO", score: 45, status: "Qualified" },
    { company: "FastFix Auto", industry: "Auto Repair", location: "Phoenix, AZ", score: 82, status: "New" },
  ]);
  const [emailPrefill, setEmailPrefill] = useState(null);

  const addToPipeline = (lead) => {
    setPipeline((prev) => [lead, ...prev]);
    setTab("pipeline");
  };

  const sendToEmail = (lead) => {
    setEmailPrefill(lead);
    setTab("email");
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">SQ</div>
        <div>
          <h1 className="logo-title">SaaSQuatch Pro</h1>
          <p className="logo-sub">AI-Powered Lead Intelligence</p>
        </div>
        <div className="header-right">
          <span className="badge badge-green">Free trial</span>
          <button className="btn btn-primary btn-sm">Upgrade</button>
        </div>
      </header>

      <nav className="nav-tabs">
        {["scorer", "email", "pipeline"].map((t) => (
          <button
            key={t}
            className={`tab ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t === "scorer" ? "AI Lead Scorer" : t === "email" ? "Email Generator" : "Pipeline"}
          </button>
        ))}
      </nav>

      {tab === "scorer" && <LeadScorer onAddToPipeline={addToPipeline} onSendToEmail={sendToEmail} />}
      {tab === "email" && <EmailGenerator prefill={emailPrefill} />}
      {tab === "pipeline" && <Pipeline leads={pipeline} onEmail={sendToEmail} />}
    </div>
  );
}
