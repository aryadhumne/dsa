import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { api } from "./api";
import {
  IconDashboard, IconUserPlus, IconUsers, IconSearch, IconEdit,
  IconBarChart, IconAward, IconFileText, IconClock,
  IconGraduation, IconCheckCircle, IconAlert, IconRefresh
} from "./components/Icons";
import Dashboard   from "./pages/Dashboard";
import AddStudent  from "./pages/AddStudent";
import AllStudents from "./pages/AllStudents";
import SearchPage  from "./pages/SearchPage";
import UpdatePage  from "./pages/UpdatePage";
import Rankings    from "./pages/Rankings";
import Top5        from "./pages/Top5";
import Report      from "./pages/Report";
import History     from "./pages/History";

const NAV_GROUPS = [
  {
    title: "Overview",
    items: [
      { id: "dashboard", icon: IconDashboard, label: "Dashboard" },
      { id: "report",    icon: IconFileText,  label: "Academic Report" },
    ],
  },
  {
    title: "Student Records",
    items: [
      { id: "all",    icon: IconUsers,    label: "All Students" },
      { id: "add",    icon: IconUserPlus, label: "Add Student" },
      { id: "search", icon: IconSearch,   label: "Search by ID" },
      { id: "update", icon: IconEdit,     label: "Update Record" },
    ],
  },
  {
    title: "Performance",
    items: [
      { id: "rankings", icon: IconBarChart, label: "Rankings" },
      { id: "top5",     icon: IconAward,    label: "Top 5 Performers" },
      { id: "history",  icon: IconClock,    label: "Activity Log" },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  add:       "Add Student",
  all:       "All Students",
  search:    "Search Student",
  update:    "Update Record",
  rankings:  "Student Rankings",
  top5:      "Top 5 Performers",
  report:    "Academic Report",
  history:   "Activity Log",
};

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{ color: t.type === "success" ? "var(--success)" : "var(--danger)", display: "flex" }}>
            {t.type === "success" ? <IconCheckCircle /> : <IconAlert />}
          </span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage]         = useState("dashboard");
  const [toasts, setToasts]     = useState([]);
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

  const pages = {
    dashboard: Dashboard,
    add: AddStudent,
    all: AllStudents,
    search: SearchPage,
    update: UpdatePage,
    rankings: Rankings,
    top5: Top5,
    report: Report,
    history: History,
  };
  const PageComponent = pages[page] || Dashboard;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="brand-mark">
            <IconGraduation />
          </div>
          <div>
            <h2>AcadDash</h2>
            <p>Academic Records</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map(group => (
            <div key={group.title}>
              <div className="nav-section-label">{group.title}</div>
              <div className="nav-group">
                {group.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={`nav-item ${page === item.id ? "active" : ""}`}
                      onClick={() => setPage(item.id)}
                    >
                      <span className="nav-icon"><Icon /></span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-pill">
            <span className={`status-dot ${backendOk ? "online" : "offline"}`} />
            {backendOk ? "C++ API Online" : "C++ API Offline"}
          </span>
          <span>:8080</span>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-breadcrumb">
            <span>Academic Portal</span>
            <span>/</span>
            <strong>{PAGE_TITLES[page] || "Dashboard"}</strong>
          </div>
          <div className="topbar-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={refresh} disabled={loading}>
              <IconRefresh width={14} height={14} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setPage("add")}>
              Add Student
            </button>
          </div>
        </header>

        <main className="main-content">
          {!backendOk && (
            <div className="alert alert-danger">
              <IconAlert />
              <span>
                Unable to reach C++ backend on port 8080. Ensure <strong>server.exe</strong> is running.
              </span>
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
      </div>

      <Toast toasts={toasts} />
    </div>
  );
}
