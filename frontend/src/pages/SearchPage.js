import React, { useState } from "react";
import { api } from "../api";

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

export default function SearchPage() {
  const [idInput, setIdInput] = useState("");
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!idInput) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await api.getStudent(parseInt(idInput));
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Failed to reach backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🔍 Search Student</h1>
        <p>Find a student instantly by their ID using the hash map lookup</p>
      </div>

      <div className="card" style={{ maxWidth: 480, marginBottom: 24 }}>
        <div className="form-group">
          <label>Student ID</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="number" placeholder="Enter student ID…"
              value={idInput} onChange={e => setIdInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && search()}
            />
            <button className="btn btn-primary" onClick={search} disabled={loading || !idInput}>
              {loading ? "…" : "Search"}
            </button>
          </div>
        </div>
        {error && <p style={{ color: "var(--danger)", marginTop: 10, fontSize: "0.88rem" }}>❌ {error}</p>}
      </div>

      {result && (
        <div className="card" style={{ maxWidth: 520 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: "1.3rem" }}>{result.name}</h2>
              <p style={{ color: "var(--text-muted)", marginTop: 4 }}>{result.department} · Semester {result.semester}</p>
            </div>
            <GradeBadge grade={result.grade} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 16px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Average Marks</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#6366f1" }}>{result.average.toFixed(1)}%</div>
            </div>
            <div style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 16px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Attendance</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: result.attendance < 75 ? "#ef4444" : "#22c55e" }}>
                {result.attendance.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="form-section-title">Subject-wise Marks</div>
          <div className="subject-list">
            {result.subjects.map((sub, i) => (
              <div className="subject-item" key={i}>
                <span>{sub.name}</span>
                <span>{sub.marks}/100</span>
              </div>
            ))}
          </div>

          {result.attendance < 75 && (
            <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(239,68,68,0.1)",
              borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.85rem" }}>
              ⚠️ Attendance below 75% — shortage detected
            </div>
          )}
        </div>
      )}
    </div>
  );
}
