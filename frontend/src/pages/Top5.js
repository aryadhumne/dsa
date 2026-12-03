import React, { useEffect, useState } from "react";
import { api } from "../api";
import { IconAward } from "../components/Icons";

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

export default function Top5() {
  const [top, setTop]         = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTop5()
      .then(data => setTop(Array.isArray(data) ? data : []))
      .catch(() => setTop([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Top 5 Performers</h1>
          <p>Highest-achieving students ranked by average marks</p>
        </div>
      </div>

      {top.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><IconAward width={20} height={20} /></div>
            <h3>No student records yet</h3>
            <p>Add students to view the top 5 academic performers.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {top.map((s, i) => (
            <div key={s.id} className="card" style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
              <div
                className={`rank-badge rank-${i < 3 ? i + 1 : "other"}`}
                style={{ width: 38, height: 38, fontSize: "0.9rem", flexShrink: 0 }}
              >
                #{i + 1}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "0.98rem", fontWeight: 600 }}>{s.name}</span>
                      <span className="student-id">#{s.id}</span>
                    </div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginTop: 2 }}>
                      {s.department} · Semester {s.semester}
                    </div>
                  </div>
                  <GradeBadge grade={s.grade} />
                </div>

                <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
                  <div className="progress-bar-wrap">
                    <div className="progress-label">
                      <span>Average Score</span>
                      <span>{s.average.toFixed(1)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${s.average}%`, background: "var(--accent)" }} />
                    </div>
                  </div>
                  <div className="progress-bar-wrap">
                    <div className="progress-label">
                      <span>Attendance</span>
                      <span>{s.attendance.toFixed(1)}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${s.attendance}%`, background: s.attendance < 75 ? "var(--danger)" : "#16a34a" }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {s.subjects.map((sub, j) => (
                    <span key={j} className="subject-chip">
                      {sub.name}: <strong>{sub.marks}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
