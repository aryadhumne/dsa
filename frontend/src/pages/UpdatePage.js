import React, { useState } from "react";
import { api } from "../api";

export default function UpdatePage({ students, refresh, notify }) {
  const [idInput, setIdInput]   = useState("");
  const [student, setStudent]   = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState("");
  const [loading, setLoading]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");

  const fetchStudent = async () => {
    if (!idInput) return;
    setLoading(true); setError(""); setStudent(null);
    try {
      const data = await api.getStudent(parseInt(idInput));
      if (data.error) { setError(data.error); return; }
      setStudent(data);
      setSubjects(data.subjects.map(s => ({ ...s })));
      setAttendance(String(data.attendance));
    } catch {
      setError("Failed to reach backend.");
    } finally {
      setLoading(false);
    }
  };

  const updateMarks = (i, val) => {
    const updated = [...subjects];
    updated[i] = { ...updated[i], marks: val };
    setSubjects(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        attendance: parseFloat(attendance),
        subjects: subjects.map(s => ({ name: s.name, marks: parseFloat(s.marks) || 0 }))
      };
      const res = await api.updateStudent(student.id, payload);
      if (res.error) { notify(res.error, "error"); return; }
      notify(`"${res.name}" updated successfully!`);
      refresh();
      setStudent(res);
      setSubjects(res.subjects.map(s => ({ ...s })));
      setAttendance(String(res.attendance));
    } catch {
      notify("Update failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>✏️ Update Student</h1>
        <p>Modify marks and attendance for an existing student</p>
      </div>

      <div className="card" style={{ maxWidth: 480, marginBottom: 24 }}>
        <div className="form-group">
          <label>Student ID</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input type="number" placeholder="Enter student ID…"
              value={idInput} onChange={e => setIdInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchStudent()} />
            <button className="btn btn-primary" onClick={fetchStudent} disabled={loading || !idInput}>
              {loading ? "…" : "Load"}
            </button>
          </div>
        </div>
        {error && <p style={{ color: "var(--danger)", marginTop: 10, fontSize: "0.88rem" }}>❌ {error}</p>}
      </div>

      {student && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.15rem" }}>{student.name}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{student.department} · Semester {student.semester}</p>
          </div>

          <div className="form-section-title">Update Subject Marks</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
            {subjects.map((sub, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ flex: 1, fontSize: "0.9rem", color: "var(--text-muted)" }}>{sub.name}</span>
                <div className="form-group" style={{ width: 130, marginBottom: 0 }}>
                  <input type="number" min="0" max="100" step="0.1"
                    value={sub.marks}
                    onChange={e => updateMarks(i, e.target.value)} />
                </div>
              </div>
            ))}
          </div>

          <div className="form-group" style={{ maxWidth: 200, marginBottom: 24 }}>
            <label>Attendance (%)</label>
            <input type="number" min="0" max="100" step="0.1"
              value={attendance} onChange={e => setAttendance(e.target.value)} />
          </div>

          <div className="form-actions" style={{ justifyContent: "flex-start" }}>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "💾 Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
