import React, { useEffect, useState } from "react";
import { api } from "../api";

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

const MEDALS = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];

export default function Top5() {
  const [top, setTop]       = useState([]);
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
        <h1>🏆 Top 5 Performers</h1>
        <p>Best performing students extracted using a priority queue</p>
      </div>

      {top.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">🏆</div><h3>No data yet</h3></div></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {top.map((s, i) => (
            <div key={s.id} className="card" style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ fontSize: "2.5rem", width: 56, textAlign: "center", flexShrink: 0 }}>{MEDALS[i]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{s.name}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                      {s.department} · Semester {s.semester}
                    </div>
                  </div>
                  <GradeBadge grade={s.grade} />
                </div>

                {/* Progress */}
                <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>
                      Average — {s.average.toFixed(1)}%
                    </div>
                    <div style={{ height: 8, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ width: `${s.average}%`, height: "100%", borderRadius: 99,
                        background: i === 0 ? "#eab308" : i === 1 ? "#94a3b8" : i === 2 ? "#ea580c" : "#6366f1" }} />
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4 }}>
                      Attendance — {s.attendance.toFixed(1)}%
                    </div>
                    <div style={{ height: 8, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ width: `${s.attendance}%`, height: "100%", borderRadius: 99,
                        background: s.attendance < 75 ? "#ef4444" : "#22c55e" }} />
                    </div>
                  </div>
                </div>

                {/* Subjects */}
                <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {s.subjects.map((sub, j) => (
                    <span key={j} style={{
                      background: "var(--surface2)", borderRadius: 6,
                      padding: "3px 10px", fontSize: "0.78rem", color: "var(--text-muted)"
                    }}>
                      {sub.name}: <strong style={{ color: "var(--text)" }}>{sub.marks}</strong>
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
