import React, { useState } from "react";
import { api } from "../api";
import { IconPlus, IconTrash } from "../components/Icons";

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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text)" }}>
          Coursework &amp; Marks ({subjects.length})
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={add}>
          <IconPlus width={14} height={14} />
          Add Subject
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {subjects.map((sub, i) => (
          <div key={i} className="subject-row">
            <div className="form-group">
              {i === 0 && <label>Subject Name</label>}
              <input
                placeholder={`Subject ${i + 1} name`}
                value={sub.name}
                onChange={e => update(i, "name", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              {i === 0 && <label>Marks (0–100)</label>}
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="number" min="0" max="100" step="0.1"
                  placeholder="0"
                  style={{ width: "100%" }}
                  value={sub.marks}
                  onChange={e => update(i, "marks", e.target.value)}
                  required
                />
                {subjects.length > 1 && (
                  <button type="button" className="btn-icon" onClick={() => remove(i)} title="Remove subject">
                    <IconTrash width={15} height={15} />
                  </button>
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
        id: parseInt(form.id, 10),
        name: form.name.trim(),
        department: form.department.trim(),
        semester: parseInt(form.semester, 10),
        attendance: parseFloat(form.attendance),
        subjects: subjects.map(s => ({ name: s.name.trim(), marks: parseFloat(s.marks) || 0 }))
      };
      const res = await api.addStudent(payload);
      if (res.error) { notify(res.error, "error"); return; }
      notify(`Student "${res.name}" added successfully.`);
      refresh();
      setForm({ id: "", name: "", department: "", semester: "1", attendance: "" });
      setSubjects([{ name: "", marks: "" }, { name: "", marks: "" }, { name: "", marks: "" }]);
      navigate("all");
    } catch {
      notify("Failed to add student. Verify the C++ backend is running.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Add Student Record</h1>
          <p>Register a new student profile along with subject-wise marks and attendance</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 780 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-section-title">Student Information</div>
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
            <div className="form-group">
              <label>Number of Subjects (1–20)</label>
              <input
                type="number" min="1" max="20"
                value={subjects.length}
                onChange={e => {
                  const n = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1));
                  if (n > subjects.length)
                    setSubjects([...subjects, ...Array.from({ length: n - subjects.length }, () => ({ name: "", marks: "" }))]);
                  else
                    setSubjects(subjects.slice(0, n));
                }}
              />
            </div>
          </div>

          <SubjectInput subjects={subjects} setSubjects={setSubjects} />

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate("all")}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving Record..." : "Save Student Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
