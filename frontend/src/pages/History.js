import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function History() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHistory()
      .then(data => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const getIcon = (entry) => {
    if (entry.startsWith("Added"))   return "➕";
    if (entry.startsWith("Updated")) return "✏️";
    if (entry.startsWith("Deleted")) return "🗑";
    return "📌";
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>🕒 Recent Activities</h1>
        <p>Last operations tracked via stack (LIFO order)</p>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🕒</div>
            <h3>No activity yet</h3>
            <p>Actions like add, update, and delete will appear here.</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 16 }}>
              {items.length} recent action{items.length !== 1 ? "s" : ""} (most recent first)
            </p>
            {items.map((item, i) => (
              <div className="history-item" key={i}>
                <div className="history-dot" style={{
                  background: item.startsWith("Added") ? "#22c55e"
                    : item.startsWith("Deleted") ? "#ef4444" : "#6366f1"
                }} />
                <span style={{ fontSize: "1rem", width: 22 }}>{getIcon(item)}</span>
                <span style={{ flex: 1 }}>{item}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", flexShrink: 0 }}>
                  #{items.length - i}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
