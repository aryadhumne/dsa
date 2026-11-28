import React from "react";

function ProgressBar({ value, color = "#6366f1", label }) {
  return (
    <div className="progress-bar-wrap">
      <div className="progress-label">
        <span>{label}</span>
        <span>{value.toFixed(1)}%</span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(value, 100)}%`, background: color }}
        />
      </div>
    </div>
  );
}

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

export default function Dashboard({ students, loading, navigate }) {
  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  const total = students.length;
  const passed   = students.filter(s => s.average >= 40).length;
  const toppers  = students.filter(s => s.average >= 90).length;
  const shortage = students.filter(s => s.attendance < 75).length;
  const avgMark  = total ? students.reduce((a,s) => a + s.average, 0) / total : 0;
  const avgAtt   = total ? students.reduce((a,s) => a + s.attendance, 0) / total : 0;

  const stats = [
    { icon: "👥", label: "Total Students", value: total,   color: "rgba(99,102,241,0.15)", iconColor: "#6366f1" },
    { icon: "✅", label: "Passed",          value: passed,  color: "rgba(34,197,94,0.15)",  iconColor: "#22c55e" },
    { icon: "🏆", label: "Top Performers",  value: toppers, color: "rgba(234,179,8,0.15)",  iconColor: "#eab308" },
    { icon: "⚠️", label: "Att. Shortage",   value: shortage,color: "rgba(239,68,68,0.15)",  iconColor: "#ef4444" },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of all student academic records</p>
      </div>

      {/* Stat Cards */}
      <div className="card-grid" style={{ marginBottom: 28 }}>
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.color }}>
              <span style={{ fontSize: "1.3rem" }}>{s.icon}</span>
            </div>
            <div className="stat-info">
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Class averages */}
      {total > 0 && (
        <div className="card" style={{ marginBottom: 28 }}>
          <h3 style={{ marginBottom: 20, fontSize: "1rem", fontWeight: 600 }}>Class Averages</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <ProgressBar value={avgMark}  label="Average Marks"      color="#6366f1" />
            <ProgressBar value={avgAtt}   label="Average Attendance"  color="#0ea5e9" />
            <ProgressBar value={total ? passed/total*100 : 0} label="Pass Rate" color="#22c55e" />
          </div>
        </div>
      )}

      {/* Recent students */}
      {total > 0 ? (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Recent Students</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("all")}>View All</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Dept</th><th>Sem</th>
                  <th>Average</th><th>Attendance</th><th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(-5).reverse().map(s => (
                  <tr key={s.id}>
                    <td style={{ color: "var(--text-muted)" }}>#{s.id}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.department}</td>
                    <td>{s.semester}</td>
                    <td>{s.average.toFixed(1)}%</td>
                    <td>{s.attendance.toFixed(1)}%</td>
                    <td><GradeBadge grade={s.grade} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <h3>No students yet</h3>
            <p>Add your first student to get started</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("add")}>
              ➕ Add Student
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
