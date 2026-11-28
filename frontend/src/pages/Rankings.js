import React, { useEffect, useState } from "react";
import { api } from "../api";

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

export default function Rankings() {
  const [ranked, setRanked] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRankings()
      .then(data => setRanked(Array.isArray(data) ? data : []))
      .catch(() => setRanked([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>📊 Student Rankings</h1>
        <p>All students sorted by average marks (highest first)</p>
      </div>

      {ranked.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">📊</div><h3>No data</h3></div></div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rank</th><th>Name</th><th>Department</th><th>Sem</th>
                  <th>Subjects</th><th>Average</th><th>Attendance</th><th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((s, i) => (
                  <tr key={s.id}>
                    <td>
                      <div className={`rank-badge rank-${i < 3 ? i+1 : "other"}`}>
                        {i + 1}
                      </div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.department}</td>
                    <td>{s.semester}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.subjects.length}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 60, height: 5, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ width: `${s.average}%`, height: "100%", background: "#6366f1", borderRadius: 99 }} />
                        </div>
                        {s.average.toFixed(1)}%
                      </div>
                    </td>
                    <td style={{ color: s.attendance < 75 ? "#ef4444" : "var(--text)" }}>
                      {s.attendance.toFixed(1)}%
                    </td>
                    <td><GradeBadge grade={s.grade} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
