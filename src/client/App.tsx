import { useState, useRef, useEffect } from "react";
import { Routes, Route, Link } from "react-router";
import { Dashboard } from "./pages/Dashboard.js";
import { NewSession } from "./pages/NewSession.js";
import { SessionCreating } from "./pages/SessionCreating.js";
import { Results } from "./pages/Results.js";
import { CandidateDetail } from "./pages/CandidateDetail.js";
import { DocsSetup } from "./pages/DocsSetup.js";
import { DocsHowItWorks } from "./pages/DocsHowItWorks.js";

function HelpDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="help-dropdown">
      <button
        className="help-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        Help <span className="help-caret">{open ? "\u25B4" : "\u25BE"}</span>
      </button>
      {open && (
        <div className="help-menu">
          <Link to="/docs/setup" onClick={() => setOpen(false)}>Setup Guide</Link>
          <Link to="/docs/how-it-works" onClick={() => setOpen(false)}>How It Works</Link>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <>
      <nav className="app-nav">
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link to="/" className="brand">Kula Assistant</Link>
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
            <Link to="/">Dashboard</Link>
            <Link to="/new">New Session</Link>
            <HelpDropdown />
          </div>
        </div>
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewSession />} />
          <Route path="/sessions/:sessionId/creating" element={<SessionCreating />} />
          <Route path="/results/:sessionId" element={<Results />} />
          <Route path="/results/:sessionId/:candidateId" element={<CandidateDetail />} />
          <Route path="/docs/setup" element={<DocsSetup />} />
          <Route path="/docs/how-it-works" element={<DocsHowItWorks />} />
        </Routes>
      </main>
      <footer className="app-footer container">
        Kula Assistant — Resume Screening Agent
      </footer>
    </>
  );
}
