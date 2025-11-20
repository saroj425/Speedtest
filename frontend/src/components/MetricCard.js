import React from "react";

export default function MetricCard({ title, value, unit }) {
  return (
    <div style={{ padding: 8, border: "1px solid #ccc", borderRadius: 8, textAlign: "center", background: "#f9f9f9" }}>
      <div style={{ fontSize: 14, color: "#555",textAlign: "center" }}>{title}</div>
      <div style={{ fontSize: 24, fontWeight: "bold" }}>
        {value} <span style={{ fontSize: 16 }}>{unit}</span>
      </div>
    </div>
  );
}
