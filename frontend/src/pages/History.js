import React, { useEffect, useState } from "react";
import { api } from "../api";
import { IconClock } from "../components/Icons";

export default function History() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHistory()
      .then(data => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Activity Log</h1>
          <p>Recent session operations maintained in LIFO stack order</p>
        </div>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconClock width={20} height={20} /></div>
            <h3>No recent activity</h3>
            <p>Create, update, or delete student records to record entries in the log.</p>
          </div>
        ) : (
          <>
            <div className="card-header">
              <h3 className="card-title">{items.length} Recorded Operation{items.length !== 1 ? "s" : ""}</h3>
            </div>
            {items.map((item, i) => {
              const dotColor = item.startsWith("Added")
                ? "#16a34a"
                : item.startsWith("Deleted")
                  ? "#dc2626"
                  : "var(--accent)";
              return (
                <div className="history-item" key={i}>
                  <div className="history-dot" style={{ background: dotColor }} />
                  <span style={{ flex: 1 }}>{item}</span>
                  <span className="mono">#{items.length - i}</span>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
