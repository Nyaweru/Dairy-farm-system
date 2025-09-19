import React from "react";

const CowDetails = ({ cow }) => {
  if (!cow) {
    return <p style={{ fontStyle: "italic", color: "#777" }}>Select a cow to see details</p>;
  }

  const calculateAge = (dob) => {
    if (!dob) return "";
    const today = new Date();
    const birthDate = new Date(dob);
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    if (today.getDate() < birthDate.getDate()) months -= 1;
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return `${years}y ${months}m`;
  };

  // Status color mapping
  const statusColor = () => {
    if (!cow.status) return "#333";
    const s = cow.status.toLowerCase();
    if (s === "sick") return "#d32f2f"; // red
    if (s === "dead") return "#fbc02d"; // yellow
    return "#1976d2"; // default blue
  };

  // Determine feeding state display
  const feedingState = () => {
    if (!cow.type) return "—";
    const t = cow.type.toLowerCase();
    if (t === "milker") return "Milker 🥛";
    if (t === "dry") return "Dry Cow 🌾";
    if (t === "calf") return "Calf 🍼";
    if (t === "heifer") return "Heifer 🐄";
    if (t === "bull") return "Bull 🐂";
    if (t === "steer") return "Steer";
    return t;
  };

  return (
    <div
      style={{
        background: "#fff",
        padding: "1.5rem",
        borderRadius: "12px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ marginTop: 0, fontWeight: 600 }}>
        {cow.name || cow.tag_id} ({cow.tag_id})
      </h2>

      <p><strong>Category:</strong> {cow.category || "—"}</p>
      <p><strong>Type / Feeding State:</strong> {feedingState()}</p>
      <p><strong>Gender:</strong> {cow.gender || "—"}</p>
      <p><strong>Age:</strong> {calculateAge(cow.dob) || "—"}</p>
      <p><strong>Milk Avg:</strong> {cow.daily_milk_avg ? `${cow.daily_milk_avg} L/day` : "—"}</p>

      <p>
        <strong>Status:</strong>{" "}
        <span style={{ color: statusColor(), fontWeight: 600 }}>
          {cow.status || "—"}
        </span>
        {cow.status?.toLowerCase() === "sick" && (
          <span style={{ color: "#d32f2f", marginLeft: 8 }}>⚠ Observation needed</span>
        )}
        {cow.status?.toLowerCase() === "dead" && (
          <span style={{ color: "#fbc02d", marginLeft: 8 }}>☠ Inactive / Dead</span>
        )}
      </p>

      <p><strong>Origin:</strong> {cow.origin || "—"}</p>
      <p><strong>Location:</strong> {cow.location || "—"}</p>

      {/* Family tree */}
      <div style={{ marginTop: "1rem", borderTop: "1px solid #eee", paddingTop: "0.75rem" }}>
        <h3 style={{ margin: 0, marginBottom: 6 }}>Family Tree</h3>
        <p><strong>Sire (Father):</strong> {cow.sire || "—"}</p>
        <p><strong>Dam (Mother):</strong> {cow.dam || "—"}</p>
      </div>

      {/* Milker/Dry transition info */}
      {cow.type === "milker" && cow.createdAt && (
        <p style={{ marginTop: 12, fontSize: 14, color: "#2e7d32" }}>
          🟢 Became milker on: {new Date(cow.createdAt).toLocaleDateString()}
        </p>
      )}
      {cow.type === "dry" && cow.createdAt && (
        <p style={{ marginTop: 12, fontSize: 14, color: "#f9a825" }}>
          🌾 Became dry cow on: {new Date(cow.createdAt).toLocaleDateString()}
        </p>
      )}
    </div>
  );
};

export default CowDetails;
