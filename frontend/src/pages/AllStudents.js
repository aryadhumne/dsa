import React, { useState } from "react";
import { api } from "../api";
import { IconSearch, IconTrash, IconUsers } from "../components/Icons";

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
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.deleteStudent(id);
      notify(`Record for "${name}" deleted.`);
      refresh();
    } catch {
      notify("Failed to delete student.", "error");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Student Directory</h1>
          <p>{students.length} registered student{students.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="search-bar">
        <span className="search-bar-icon"><IconSearch width={15} height={15} /></span>
        <input
          placeholder="Filter by name, department, or ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><IconUsers width={20} height={20} /></div>
            <h3>No matching records</h3>
            <p>{search ? "Adjust your search filter and try again." : "Add a student record to populate the directory."}</p>
          </div>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map(s => (
            <div className="student-card" key={s.id}>
              <div className="student-card-header">
                <div>
                  <div className="student-name">{s.name}</div>
                  <div className="student-dept">{s.department} · Semester {s.semester}</div>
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
                <div className="student-metrics">
                  Avg <strong>{s.average.toFixed(1)}%</strong>
                  &nbsp;·&nbsp;Att <strong style={{ color: s.attendance < 75 ? "var(--danger)" : "var(--text)" }}>
                    {s.attendance.toFixed(1)}%
                  </strong>
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(s.id, s.name)}
                    disabled={deleting === s.id}
                    title="Delete student"
                  >
                    <IconTrash width={13} height={13} />
                    {deleting === s.id ? "..." : "Delete"}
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
