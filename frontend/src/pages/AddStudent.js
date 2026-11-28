import React, { useState } from "react";
import { api } from "../api";

function SubjectInput({ subjects, setSubjects }) {
  const update = (i, field, val) => {
    const updated = [...subjects];
    updated[i] = { ...updated[i], [field]: val };
    setSubjects(updated);
  };
  const add    = () => setSubjects([...subjects, { name: "", marks: "" }]);
  const remove = (i) => setSubjects(subjects.filter((_, idx) => idx !== i));

  return (
    <div className="form-section">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="form-section-title" style={{ marginBottom: 0 }}>
          Subjects ({subjects.length})
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={add}>
          + Add Subject
        </button>
      </div>
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {subjects.map((sub, i) => (
          <div key={i} className="subject-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              {i === 0 && <label>Subject Name</label>}
              <input
                placeholder={`Subject ${i + 1} name`}
                value={sub.name}
                onChange={e => update(i, "name", e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              {i === 0 && <label>Marks (0–100)</label>}
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="number" min="0" max="100" step="0.1"
                  placeholder="0"
                  value={sub.marks}
                  onChange={e => update(i, "marks", e.target.value)}
                  required
                />
                {subjects.length > 1 && (
                  <button type="button" className="btn-icon" onClick={() => remove(i)} title="Remove">🗑</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AddStudent({ refresh, notify, navigate }) {
  const [form, setForm] = useState({
    id: "", name: "", department: "", semester: "1", attendance: ""
  });
  const [subjects, setSubjects] = useState([
    { name: "", marks: "" }, { name: "", marks: "" }, { name: "", marks: "" }
  ]);
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (subjects.some(s => !s.name.trim())) {
      notify("All subject names are required.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        id: parseInt(form.id),
        name: form.name.trim(),
        department: form.department.trim(),
        semester: parseInt(form.semester),
        attendance: parseFloat(form.attendance),
        subjects: subjects.map(s => ({ name: s.name.trim(), marks: parseFloat(s.marks) || 0 }))
      };
      const res = await api.addStudent(payload);
      if (res.error) { notify(res.error, "error"); return; }
      notify(`Student "${res.name}" added successfully!`);
      refresh();
      setForm({ id: "", name: "", department: "", semester: "1", attendance: "" });
      setSubjects([{ name: "", marks: "" }, { name: "", marks: "" }, { name: "", marks: "" }]);
      navigate("all");
    } catch {
      notify("Failed to add student. Is the backend running?", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>➕ Add Student</h1>
        <p>Register a new student with academic details</p>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div className="form-section-title">Basic Information</div>
          <div className="form-grid">
            <div className="form-group">
              <label>Student ID</label>
              <input type="number" min="1" placeholder="e.g. 1001" value={form.id}
                onChange={e => set("id", e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="e.g. Alice Johnson" value={form.name}
                onChange={e => set("name", e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Department</label>
              <input type="text" placeholder="e.g. Computer Science" value={form.department}
                onChange={e => set("department", e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Semester</label>
              <select value={form.semester} onChange={e => set("semester", e.target.value)}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Attendance (%)</label>
              <input type="number" min="0" max="100" step="0.1" placeholder="e.g. 85.5"
                value={form.attendance} onChange={e => set("attendance", e.target.value)} required />
            </div>
          </div>

          {/* Number of subjects prompt */}
          <div className="form-section">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div className="form-section-title" style={{ marginBottom: 0 }}>
                How many subjects?
              </div>
              <input
                type="number" min="1" max="20" style={{ width: 70 }}
                className="form-group input"
                value={subjects.length}
                onChange={e => {
                  const n = Math.max(1, Math.min(20, parseInt(e.target.value) || 1));
                  if (n > subjects.length)
                    setSubjects([...subjects, ...Array(n - subjects.length).fill({ name: "", marks: "" })]);
                  else
                    setSubjects(subjects.slice(0, n));
                }}
                style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8,
                  color: "var(--text)", padding: "7px 10px", width: 70, fontFamily: "inherit", fontSize: "0.9rem" }}
              />
            </div>
          </div>

          {/* Subjects */}
          <SubjectInput subjects={subjects} setSubjects={setSubjects} />

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate("all")}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Adding…" : "✅ Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
