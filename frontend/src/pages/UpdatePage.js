import React, { useState } from "react";
import { api } from "../api";
import { IconAlert, IconSearch } from "../components/Icons";

export default function UpdatePage({ refresh, notify }) {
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
      const data = await api.getStudent(parseInt(idInput, 10));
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
      notify(`Record for "${res.name}" updated.`);
      refresh();
      setStudent(res);
      setSubjects(res.subjects.map(s => ({ ...s })));
      setAttendance(String(res.attendance));
    } catch {
      notify("Failed to save updates.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Update Academic Record</h1>
          <p>Look up a student by ID to edit subject marks and attendance</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 480, marginBottom: 20 }}>
        <div className="form-group">
          <label>Student ID</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="number"
              style={{ flex: 1 }}
              placeholder="Enter numeric student ID..."
              value={idInput}
              onChange={e => setIdInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchStudent()}
            />
            <button type="button" className="btn btn-primary" onClick={fetchStudent} disabled={loading || !idInput}>
              <IconSearch width={14} height={14} />
              {loading ? "Loading..." : "Load Record"}
            </button>
          </div>
        </div>
        {error && (
          <div className="alert alert-danger" style={{ marginTop: 14, marginBottom: 0 }}>
            <IconAlert width={15} height={15} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {student && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 600 }}>{student.name}</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginTop: 2 }}>
                {student.department} · Semester {student.semester}
              </p>
            </div>
            <span className="student-id">#{student.id}</span>
          </div>

          <div className="form-section-title">Subject Marks (0–100)</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            {subjects.map((sub, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{sub.name}</span>
                <div className="form-group" style={{ width: 120 }}>
                  <input
                    type="number" min="0" max="100" step="0.1"
                    value={sub.marks}
                    onChange={e => updateMarks(i, e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="form-group" style={{ maxWidth: 180 }}>
            <label>Attendance (%)</label>
            <input
              type="number" min="0" max="100" step="0.1"
              value={attendance}
              onChange={e => setAttendance(e.target.value)}
            />
          </div>

          <div className="form-actions" style={{ justifyContent: "flex-start" }}>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
