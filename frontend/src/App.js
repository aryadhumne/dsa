import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { api } from "./api";
import Dashboard   from "./pages/Dashboard";
import AddStudent  from "./pages/AddStudent";
import AllStudents from "./pages/AllStudents";
import SearchPage  from "./pages/SearchPage";
import UpdatePage  from "./pages/UpdatePage";
import Rankings    from "./pages/Rankings";
import Top5        from "./pages/Top5";
import Report      from "./pages/Report";
import History     from "./pages/History";

const NAV = [
  { id: "dashboard",  icon: "🏠", label: "Dashboard" },
  { id: "add",        icon: "➕", label: "Add Student" },
  { id: "all",        icon: "👥", label: "All Students" },
  { id: "search",     icon: "🔍", label: "Search" },
  { id: "update",     icon: "✏️",  label: "Update" },
  { id: "rankings",   icon: "📊", label: "Rankings" },
  { id: "top5",       icon: "🏆", label: "Top 5" },
  { id: "report",     icon: "📋", label: "Report" },
  { id: "history",    icon: "🕒", label: "History" },
];

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span>{t.type === "success" ? "✅" : "❌"}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage]     = useState("dashboard");
  const [toasts, setToasts] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [backendOk, setBackendOk] = useState(true);

  const notify = (msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };

  const refresh = useCallback(() => {
    setLoading(true);
    api.getStudents()
      .then(data => { setStudents(Array.isArray(data) ? data : []); setBackendOk(true); })
      .catch(() => { setBackendOk(false); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const pages = { dashboard: Dashboard, add: AddStudent, all: AllStudents,
    search: SearchPage, update: UpdatePage, rankings: Rankings,
    top5: Top5, report: Report, history: History };
  const PageComponent = pages[page] || Dashboard;

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🎓 AcadDash</h2>
          <p>Student Management</p>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(item => (
            <div
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="main-content">
        {!backendOk && (
          <div className="toast toast-error" style={{ marginBottom: 20, maxWidth: "none" }}>
            ❌ Cannot connect to C++ backend. Make sure <strong>server.exe</strong> is running on port 8080.
          </div>
        )}
        <PageComponent
          students={students}
          loading={loading}
          refresh={refresh}
          notify={notify}
          navigate={setPage}
        />
      </main>

      <Toast toasts={toasts} />
    </div>
  );
}
