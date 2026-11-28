import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function Report() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getReport()
      .then(data => { if (data.error) setError(data.error); else setReport(data); })
      .catch(() => setError("Failed to load report."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (error)   return <div className="card"><div className="empty-state"><div className="empty-icon">📋</div><h3>{error}</h3></div></div>;

  const stats = [
    { label: "Total Students",        value: report.total,                    icon: "👥", color: "#6366f1" },
    { label: "Average Marks",         value: report.avgMarks.toFixed(1) + "%", icon: "📈", color: "#0ea5e9" },
    { label: "Average Attendance",    value: report.avgAttendance.toFixed(1) + "%", icon: "📅", color: "#8b5cf6" },
    { label: "Passed",                value: report.passed,                   icon: "✅", color: "#22c55e" },
    { label: "Failed",                value: report.failed,                   icon: "❌", color: "#ef4444" },
    { label: "Pass Rate",             value: report.passPercent.toFixed(1) + "%", icon: "🎯", color: "#22c55e" },
    { label: "Top Performers (90%+)", value: report.toppers,                  icon: "🏆", color: "#eab308" },
    { label: "Attendance Shortage",   value: report.attendanceShortage,       icon: "⚠️", color: "#f97316" },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>📋 Academic Report</h1>
        <p>Class-wide summary statistics</p>
      </div>

      <div className="report-grid" style={{ marginBottom: 28 }}>
        {stats.map(s => (
          <div className="report-stat" key={s.label}>
            <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>{s.icon}</div>
            <div className="value" style={{ color: s.color }}>{s.value}</div>
            <div className="label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Visual bars */}
      <div className="card">
        <h3 style={{ marginBottom: 20, fontSize: "1rem", fontWeight: 600 }}>Visual Breakdown</h3>

        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 6 }}>
            <span>Pass Rate</span><span>{report.passPercent.toFixed(1)}%</span>
          </div>
          <div style={{ height: 10, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${report.passPercent}%`, height: "100%", background: "#22c55e", borderRadius: 99 }} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 6 }}>
            <span>Average Marks</span><span>{report.avgMarks.toFixed(1)}%</span>
          </div>
          <div style={{ height: 10, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${report.avgMarks}%`, height: "100%", background: "#6366f1", borderRadius: 99 }} />
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 6 }}>
            <span>Average Attendance</span><span>{report.avgAttendance.toFixed(1)}%</span>
          </div>
          <div style={{ height: 10, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${report.avgAttendance}%`, height: "100%",
              background: report.avgAttendance < 75 ? "#ef4444" : "#0ea5e9", borderRadius: 99 }} />
          </div>
        </div>

        {report.attendanceShortage > 0 && (
          <div style={{ marginTop: 20, padding: "12px 16px",
            background: "rgba(239,68,68,0.1)", borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)",
            color: "#ef4444", fontSize: "0.85rem" }}>
            ⚠️ {report.attendanceShortage} student{report.attendanceShortage > 1 ? "s have" : " has"} attendance below 75%
          </div>
        )}
      </div>
    </div>
  );
}
