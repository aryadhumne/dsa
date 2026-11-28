const BASE = "http://localhost:8080/api";

export const api = {
  getStudents:   () => fetch(`${BASE}/students`).then(r => r.json()),
  getStudent:    (id) => fetch(`${BASE}/students/${id}`).then(r => r.json()),
  addStudent:    (data) => fetch(`${BASE}/students`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  updateStudent: (id, data) => fetch(`${BASE}/students/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  deleteStudent: (id) => fetch(`${BASE}/students/${id}`, { method: "DELETE" }).then(r => r.json()),
  getReport:     () => fetch(`${BASE}/report`).then(r => r.json()),
  getRankings:   () => fetch(`${BASE}/rankings`).then(r => r.json()),
  getTop5:       () => fetch(`${BASE}/top5`).then(r => r.json()),
  getHistory:    () => fetch(`${BASE}/history`).then(r => r.json()),
};
