
import { useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

interface Incident {
  id: number;
  title: string;
  description: string;
  service: string;
  severity: string;
  analysis: string;
  root_cause?: string;
  resolution?: string;
  created_at: string;
}

function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [service, setService] = useState("User Dashboard");
  const [severity, setSeverity] = useState("High");

  const [incidentId, setIncidentId] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [memories, setMemories] = useState<string[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const [rootCause, setRootCause] = useState("");
  const [resolution, setResolution] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function analyzeIncident() {
    if (!title.trim() || !description.trim()) {
      setMessage("Please enter the incident title and description.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/incidents/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, service, severity }),
      });

      if (!response.ok) throw new Error("Incident analysis failed");

      const data = await response.json();

      setIncidentId(data.incident_id);
      setAnalysis(data.analysis);
      setMemories(data.historical_memories || []);
      setMessage("AI investigation completed successfully!");

      loadIncidents();
    } catch {
      setMessage("Could not connect to backend. Check that it is running.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmResolution() {
    if (!incidentId || !rootCause.trim() || !resolution.trim()) {
      setMessage("Enter both the confirmed root cause and resolution.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/incidents/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_id: incidentId,
          root_cause: rootCause,
          resolution: resolution,
        }),
      });

      if (!response.ok) throw new Error("Resolution saving failed");

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setMessage("Confirmed resolution saved to Hindsight memory!");
      setRootCause("");
      setResolution("");

      loadIncidents();
    } catch {
      setMessage("Could not save the resolution. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function loadIncidents() {
    try {
      const response = await fetch(`${API}/api/incidents`);
      const data = await response.json();
      setIncidents(data.incidents || []);
    } catch {
      console.error("Could not load incidents");
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">I</div>
          <div>
            <h2>IncidentIQ</h2>
            <span>AI INCIDENT INTELLIGENCE</span>
          </div>
        </div>

        <nav>
          <a className="active">▦ Overview</a>
          <a href="#investigate">⌕ Investigate</a>
          <a href="#memory">◈ Memory Bank</a>
          <a href="#history">◷ Incident History</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          AI Engine Ready
          <p>Powered by Groq + Hindsight</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">OPERATIONS CENTER / OVERVIEW</span>
            <h1>Incident Command Center</h1>
            <p>Investigate incidents. Learn from history. Resolve faster.</p>
          </div>
          <div className="live-status">
            <span className="status-dot" /> SYSTEM READY
          </div>
        </header>

        <section className="stats">
          <div className="stat-card">
            <span>Total Incidents</span>
            <h2>{incidents.length}</h2>
            <small>Recorded investigations</small>
          </div>
          <div className="stat-card">
            <span>Memory Retrieved</span>
            <h2>{memories.length}</h2>
            <small>Related historical memories</small>
          </div>
          <div className="stat-card">
            <span>AI Engine</span>
            <h2 className="green-text">Online</h2>
            <small>Groq analysis available</small>
          </div>
        </section>

        {message && <div className="message">{message}</div>}

        <section className="content-grid" id="investigate">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">NEW INVESTIGATION</span>
                <h2>Report an Incident</h2>
              </div>
              <span className="number-tag">01</span>
            </div>

            <label>Incident Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Database connection timeout"
            />

            <label>Service / Component</label>
            <input
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. Payment Service"
            />

            <label>Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>

            <label>Incident Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the errors, symptoms, affected users and observed behavior..."
              rows={5}
            />

            <button
              className="primary-button"
              onClick={analyzeIncident}
              disabled={loading}
            >
              {loading ? "Investigating..." : "✦  Analyze with IncidentIQ"}
            </button>
          </div>

          <div className="panel analysis-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">GROQ INTELLIGENCE</span>
                <h2>AI Investigation</h2>
              </div>
              <span className="number-tag">02</span>
            </div>

            {analysis ? (
              <div className="analysis-content">
                <div className="ai-badge">✦ Analysis Complete</div>
                <pre>{analysis}</pre>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">✧</div>
                <h3>Awaiting Investigation</h3>
                <p>
                  Submit an incident to receive AI-powered root cause
                  analysis and investigation recommendations.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="panel memory-panel" id="memory">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PERSISTENT INTELLIGENCE</span>
              <h2>Hindsight Memory Bank</h2>
            </div>
            <span className="memory-badge">◈ LONG-TERM MEMORY</span>
          </div>

          {memories.length > 0 ? (
            memories.map((memory, index) => (
              <div className="memory-item" key={index}>
                <span className="memory-icon">◈</span>
                <p>{memory}</p>
              </div>
            ))
          ) : (
            <div className="empty-memory">
              Historical memories will appear here after an investigation.
            </div>
          )}
        </section>

        <section className="panel resolution-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">HUMAN CONFIRMATION</span>
              <h2>Record Confirmed Resolution</h2>
            </div>
            <span className="number-tag">03</span>
          </div>

          <p className="helper-text">
            Verify the actual root cause and resolution. Confirmed knowledge
            is retained in Hindsight for future investigations.
          </p>

          <label>Incident ID</label>
          <input
            value={incidentId ?? ""}
            readOnly
            placeholder="Analyze an incident first"
          />

          <label>Confirmed Root Cause</label>
          <textarea
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
            placeholder="Enter the actual verified root cause..."
            rows={3}
          />

          <label>Resolution Applied</label>
          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            placeholder="Describe the solution that resolved the incident..."
            rows={3}
          />

          <button
            className="secondary-button"
            onClick={confirmResolution}
            disabled={loading || !incidentId}
          >
            ✓ Confirm & Save to Hindsight
          </button>
        </section>

        <section className="panel" id="history">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PAST INVESTIGATIONS</span>
              <h2>Incident History</h2>
            </div>
            <button className="refresh-button" onClick={loadIncidents}>
              ↻ Refresh
            </button>
          </div>

          {incidents.length > 0 ? (
            incidents.map((incident) => (
              <div className="history-item" key={incident.id}>
                <div>
                  <strong>#{incident.id} — {incident.title}</strong>
                  <p>{incident.service} · {incident.severity}</p>
                </div>
                <span className="history-date">
                  {new Date(incident.created_at).toLocaleDateString()}
                </span>
              </div>
            ))
          ) : (
            <div className="empty-memory">
              No incidents loaded yet.
              <button className="inline-button" onClick={loadIncidents}>
                Load history
              </button>
            </div>
          )}
        </section>

        <footer>
          IncidentIQ · Persistent AI Incident Investigation · Groq + Hindsight
        </footer>
      </main>
    </div>
  );
}

export default App;
