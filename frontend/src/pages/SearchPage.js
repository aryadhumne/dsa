import React, { useState } from "react";
import { api } from "../api";
import { IconAlert, IconSearch } from "../components/Icons";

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
      const data = await api.getStudent(parseInt(idInput, 10));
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
        <div>
          <h1>Search Student by ID</h1>
          <p>Direct O(1) hash map lookup via the C++ student index</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 480, marginBottom: 20 }}>
        <div className="form-group">
          <label>Student ID</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="number"
              style={{ flex: 1 }}
              placeholder="Enter numeric student ID..."
              value={idInput}
              onChange={e => setIdInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && search()}
            />
            <button type="button" className="btn btn-primary" onClick={search} disabled={loading || !idInput}>
              <IconSearch width={14} height={14} />
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>
        {error && (
          <div className="alert alert-danger" style={{ marginTop: 14, marginBottom: 0 }}>
            <IconAlert width={15} height={15} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="card" style={{ maxWidth: 540 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>{result.name}</h2>
                <span className="student-id">#{result.id}</span>
              </div>
              <p style={{ color: "var(--text-muted)", marginTop: 3, fontSize: "0.83rem" }}>
                {result.department} · Semester {result.semester}
              </p>
            </div>
            <GradeBadge grade={result.grade} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div style={{ background: "var(--surface-subtle)", border: "1px solid var(--border)", borderRadius: 6, padding: "12px 14px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Average Score</div>
              <div style={{ fontSize: "1.35rem", fontWeight: 600, color: "var(--accent)", fontVariantNumeric: "tabular-nums" }}>
                {result.average.toFixed(1)}%
              </div>
            </div>
            <div style={{ background: "var(--surface-subtle)", border: "1px solid var(--border)", borderRadius: 6, padding: "12px 14px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Attendance</div>
              <div style={{ fontSize: "1.35rem", fontWeight: 600, color: result.attendance < 75 ? "var(--danger)" : "var(--success)", fontVariantNumeric: "tabular-nums" }}>
                {result.attendance.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="form-section-title">Subject-wise Breakdown</div>
          <div className="subject-list">
            {result.subjects.map((sub, i) => (
              <div className="subject-item" key={i}>
                <span>{sub.name}</span>
                <span>{sub.marks}/100</span>
              </div>
            ))}
          </div>

          {result.attendance < 75 && (
            <div className="alert alert-warning" style={{ marginTop: 14, marginBottom: 0 }}>
              <IconAlert width={15} height={15} />
              <span>Attendance is below the 75% minimum threshold.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
