import React from "react";
import {
  IconUsers, IconCheckCircle, IconAward, IconAlert, IconGraduation, IconPlus
} from "../components/Icons";

function ProgressBar({ value, color = "var(--accent)", label }) {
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

  const total    = students.length;
  const passed   = students.filter(s => s.average >= 40).length;
  const toppers  = students.filter(s => s.average >= 90).length;
  const shortage = students.filter(s => s.attendance < 75).length;
  const avgMark  = total ? students.reduce((a, s) => a + s.average, 0) / total : 0;
  const avgAtt   = total ? students.reduce((a, s) => a + s.attendance, 0) / total : 0;

  const stats = [
    { Icon: IconUsers,       label: "Total Students",      value: total,    bg: "var(--accent-soft)",  fg: "var(--accent)" },
    { Icon: IconCheckCircle, label: "Passing Students",    value: passed,   bg: "var(--success-soft)", fg: "var(--success)" },
    { Icon: IconAward,       label: "Top Performers (90%+)", value: toppers, bg: "var(--warning-soft)", fg: "var(--warning)" },
    { Icon: IconAlert,       label: "Attendance Shortage", value: shortage, bg: "var(--danger-soft)",  fg: "var(--danger)" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Academic Overview</h1>
          <p>Summary of enrolled students, academic standing, and attendance metrics</p>
        </div>
      </div>

      <div className="kpi-grid">
        {stats.map(s => {
          const Icon = s.Icon;
          return (
            <div className="stat-card" key={s.label}>
              <div className="stat-info">
                <p>{s.label}</p>
                <h3>{s.value}</h3>
              </div>
              <div className="stat-icon" style={{ background: s.bg, color: s.fg }}>
                <Icon />
              </div>
            </div>
          );
        })}
      </div>

      {total > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h3 className="card-title">Cohort Performance Benchmarks</h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
            <ProgressBar value={avgMark} label="Mean Academic Score" color="var(--accent)" />
            <ProgressBar value={avgAtt}  label="Mean Attendance Rate" color="var(--info)" />
            <ProgressBar value={total ? (passed / total) * 100 : 0} label="Overall Pass Rate" color="#16a34a" />
          </div>
        </div>
      )}

      {total > 0 ? (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Enrollments</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate("all")}>
              View All Records
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Average</th>
                  <th>Attendance</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(-5).reverse().map(s => (
                  <tr key={s.id}>
                    <td className="mono">#{s.id}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.department}</td>
                    <td>Sem {s.semester}</td>
                    <td>{s.average.toFixed(1)}%</td>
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
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><IconGraduation width={22} height={22} /></div>
            <h3>No student records found</h3>
            <p>Add your first student record to begin tracking performance and attendance.</p>
            <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("add")}>
              <IconPlus width={15} height={15} />
              Add Student
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
