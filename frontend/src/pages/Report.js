import React, { useEffect, useState } from "react";
import { api } from "../api";
import { IconAlert, IconFileText } from "../components/Icons";

export default function Report() {
  const [report, setReport]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    api.getReport()
      .then(data => { if (data.error) setError(data.error); else setReport(data); })
      .catch(() => setError("Failed to load report."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (error) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-icon"><IconFileText width={20} height={20} /></div>
          <h3>{error}</h3>
          <p>Add student records before generating an academic report.</p>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Total Enrolled",        value: report.total },
    { label: "Mean Marks",            value: report.avgMarks.toFixed(1) + "%" },
    { label: "Mean Attendance",       value: report.avgAttendance.toFixed(1) + "%" },
    { label: "Passing Students",      value: report.passed, color: "var(--success)" },
    { label: "Failing Students",      value: report.failed, color: report.failed > 0 ? "var(--danger)" : "var(--text)" },
    { label: "Pass Rate",             value: report.passPercent.toFixed(1) + "%" },
    { label: "Distinction (90%+)",    value: report.toppers },
    { label: "Attendance Shortage",   value: report.attendanceShortage, color: report.attendanceShortage > 0 ? "var(--warning)" : "var(--text)" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Academic Summary Report</h1>
          <p>Aggregate performance, pass rate, and attendance compliance metrics</p>
        </div>
      </div>

      <div className="report-grid">
        {stats.map(s => (
          <div className="report-stat" key={s.label}>
            <div className="label">{s.label}</div>
            <div className="value" style={s.color ? { color: s.color } : undefined}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Distribution Breakdown</h3>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="progress-bar-wrap">
            <div className="progress-label">
              <span>Pass Rate</span>
              <span>{report.passPercent.toFixed(1)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${report.passPercent}%`, background: "#16a34a" }} />
            </div>
          </div>

          <div className="progress-bar-wrap">
            <div className="progress-label">
              <span>Mean Academic Score</span>
              <span>{report.avgMarks.toFixed(1)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${report.avgMarks}%`, background: "var(--accent)" }} />
            </div>
          </div>

          <div className="progress-bar-wrap">
            <div className="progress-label">
              <span>Mean Attendance</span>
              <span>{report.avgAttendance.toFixed(1)}%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${report.avgAttendance}%`, background: report.avgAttendance < 75 ? "var(--danger)" : "var(--info)" }}
              />
            </div>
          </div>
        </div>

        {report.attendanceShortage > 0 && (
          <div className="alert alert-warning" style={{ marginTop: 20, marginBottom: 0 }}>
            <IconAlert width={15} height={15} />
            <span>
              {report.attendanceShortage} student{report.attendanceShortage > 1 ? "s have" : " has"} attendance below the 75% requirement.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
