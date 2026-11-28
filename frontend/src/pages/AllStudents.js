import React, { useState } from "react";
import { api } from "../api";

function GradeBadge({ grade }) {
  return <span className={`grade-badge grade-${grade}`}>{grade}</span>;
}

export default function AllStudents({ students, loading, refresh, notify }) {
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase()) ||
    String(s.id).includes(search)
  );

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.deleteStudent(id);
      notify(`"${name}" deleted.`);
      refresh();
    } catch {
      notify("Delete failed.", "error");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>👥 All Students</h1>
        <p>{students.length} student{students.length !== 1 ? "s" : ""} registered</p>
      </div>

      <div className="search-bar">
        <input
          placeholder="🔍  Search by name, department or ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No students found</h3>
            <p>{search ? "Try a different search term." : "Add a student to get started."}</p>
          </div>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map(s => (
            <div className="student-card" key={s.id}>
              <div className="student-card-header">
                <div>
                  <div className="student-name">{s.name}</div>
                  <div className="student-dept">{s.department} · Sem {s.semester}</div>
                </div>
                <span className="student-id">#{s.id}</span>
              </div>

              <div className="subject-list">
                {s.subjects.map((sub, i) => (
                  <div className="subject-item" key={i}>
                    <span>{sub.name}</span>
                    <span>{sub.marks}/100</span>
                  </div>
                ))}
              </div>

              <div className="student-footer">
                <GradeBadge grade={s.grade} />
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Avg: <strong style={{ color: "var(--text)" }}>{s.average.toFixed(1)}%</strong>
                  &nbsp;·&nbsp;Att: <strong style={{ color: s.attendance < 75 ? "#ef4444" : "var(--text)" }}>
                    {s.attendance.toFixed(1)}%
                  </strong>
                </div>
                <div className="card-actions">
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(s.id, s.name)}
                    disabled={deleting === s.id}
                  >
                    {deleting === s.id ? "…" : "🗑"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
