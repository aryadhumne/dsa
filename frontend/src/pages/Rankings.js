import React, { useEffect, useState } from "react";
import { api } from "../api";
import { IconBarChart } from "../components/Icons";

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
        <div>
          <h1>Student Rankings</h1>
          <p>Cohort ordered by descending academic average</p>
        </div>
      </div>

      {ranked.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><IconBarChart width={20} height={20} /></div>
            <h3>No ranking data available</h3>
            <p>Add student records to generate academic standings.</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Subjects</th>
                  <th>Average</th>
                  <th>Attendance</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((s, i) => (
                  <tr key={s.id}>
                    <td>
                      <span className={`rank-badge rank-${i < 3 ? i + 1 : "other"}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="mono">#{s.id}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.department}</td>
                    <td>Sem {s.semester}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.subjects.length}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 64, height: 5, background: "var(--surface-subtle)", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ width: `${s.average}%`, height: "100%", background: "var(--accent)", borderRadius: 99 }} />
                        </div>
                        <span>{s.average.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td style={{ color: s.attendance < 75 ? "var(--danger)" : "var(--text)" }}>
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
