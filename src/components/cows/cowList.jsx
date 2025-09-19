// src/components/cows/CowList.jsx
import React, { useState, useEffect } from "react";

const CowList = ({ cows = [], onSelectCow = () => {}, refreshCows = () => {} }) => {
  const [editIndex, setEditIndex] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Calculate age from DOB
  const calculateAge = (dob) => {
    if (!dob) return "";
    const today = new Date();
    const birthDate = new Date(dob);
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return `${years}y ${months}m`;
  };

  const handleEdit = (idx) => {
    setEditIndex(idx);
    setEditForm({ ...cows[idx] });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditForm((s) => ({ ...s, [name]: value }));
  };

  const saveUpdate = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/cows/${editForm.tag_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (res.ok) {
        setEditIndex(null);
        await refreshCows();
      } else {
        alert("Update failed: " + (data.error || "server error"));
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const handleDelete = async (tag_id) => {
    if (!window.confirm(`Delete ${tag_id}?`)) return;
    try {
      const res = await fetch(`http://localhost:5000/api/cows/${tag_id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      alert(data.message || "Deleted");
      await refreshCows();
    } catch (err) {
      alert("Delete failed");
    }
  };

  // Badge styles
  const badgeStyle = (bg) => ({
    display: "inline-block",
    padding: "2px 8px",
    fontSize: "0.75rem",
    borderRadius: "12px",
    background: bg,
    color: "#fff",
    marginRight: "6px",
  });

  const getStatusColor = (status) => {
    if (!status) return "#1976d2";
    const s = status.toLowerCase();
    if (s === "sick") return "#c62828";
    if (s === "dead") return "#fbc02d";
    if (s === "milker") return "#2e7d32";
    if (s === "dry") return "#6d4c41";
    return "#1976d2";
  };

  return (
    <div>
      {cows.length === 0 && <p className="helper-text">No cows registered yet.</p>}

      {cows.map((cow, idx) => (
        <div
          key={cow.tag_id}
          className="transition transform hover:-translate-y-1 hover:shadow-lg cursor-pointer"
          onClick={() => onSelectCow(cow)}
          style={{
            background: "#fff",
            padding: "1rem",
            borderRadius: "10px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            marginBottom: "1rem",
            border: "1px solid #eee",
          }}
        >
          {editIndex === idx ? (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <input className="input" name="tag_id" value={editForm.tag_id || ""} onChange={handleChange} disabled />
                <input className="input" name="name" value={editForm.name || ""} onChange={handleChange} />
                <input className="input" name="color" value={editForm.color || ""} onChange={handleChange} />
                <input className="input" name="breed" value={editForm.breed || ""} onChange={handleChange} />

                <select className="input" name="category" value={editForm.category || ""} onChange={handleChange}>
                  <option value="">-- Select Category --</option>
                  <option value="calf">Calf</option>
                  <option value="heifer">Heifer</option>
                  <option value="cow">Cow</option>
                  <option value="bull">Bull</option>
                  <option value="steer">Steer</option>
                </select>

                <select className="input" name="gender" value={editForm.gender || ""} onChange={handleChange}>
                  <option value="">-- Select Gender --</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>

                <input type="date" className="input" name="dob" value={editForm.dob || ""} onChange={handleChange} />

                <select className="input" name="status" value={editForm.status || ""} onChange={handleChange}>
                  <option value="">-- Select Status --</option>
                  <option value="active">Active</option>
                  <option value="dry">Dry</option>
                  <option value="milker">Milker</option>
                  <option value="sick">Sick</option>
                  <option value="dead">Dead</option>
                  <option value="healthy">Healthy</option>
                </select>

                <input className="input" name="location" value={editForm.location || ""} onChange={handleChange} />
                <input className="input" name="origin" value={editForm.origin || ""} onChange={handleChange} />
                <input className="input" name="sire" value={editForm.sire || ""} onChange={handleChange} />
                <input className="input" name="dam" value={editForm.dam || ""} onChange={handleChange} />
                <input className="input" type="number" step="0.1" name="daily_milk_avg" value={editForm.daily_milk_avg || ""} onChange={handleChange} />
              </div>
              <div style={{ marginTop: 10 }}>
                <button className="btn-primary" onClick={(e)=>{ e.stopPropagation(); saveUpdate(); }}>💾 Save</button>
                <button
                  className="btn-primary"
                  style={{ marginLeft: 8, backgroundColor: "#777" }}
                  onClick={(e)=>{ e.stopPropagation(); setEditIndex(null); }}
                >
                  ✖ Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 600 }}>
                    {cow.name}{" "}
                    <span style={{ fontSize: "0.85rem", color: "#777" }}>({cow.tag_id})</span>
                  </h3>
                  <div style={{ marginTop: 4 }}>
                    {cow.breed && <span style={badgeStyle("#1976d2")}>{cow.breed}</span>}
                    {cow.category && <span style={badgeStyle("#6d4c41")}>{cow.category}</span>}
                    {cow.gender && <span style={badgeStyle("#4db6ac")}>{cow.gender}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleEdit(idx); }}
                    className="btn-primary"
                    style={{ padding: "6px 10px", fontSize: "0.85rem" }}
                  >
                    ✏ Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(cow.tag_id); }}
                    className="btn-primary"
                    style={{ padding: "6px 10px", fontSize: "0.85rem", backgroundColor: "#e53935" }}
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>

              {/* Info */}
              <p style={{ margin: "8px 0 4px", fontSize: "0.9rem", color: "#555" }}>
                Age: {calculateAge(cow.dob) || "—"}
              </p>
              <p style={{ margin: "4px 0", fontSize: "0.9rem" }}>
                <strong>Milk Avg:</strong>{" "}
                <span
                  style={{
                    padding: "2px 6px",
                    borderRadius: "8px",
                    fontWeight: 600,
                    color: "#fff",
                    background: cow.daily_milk_avg ? getStatusColor(cow.status) : "#1976d2",
                  }}
                >
                  {cow.daily_milk_avg || "—"} L/day
                </span>
              </p>
              <p style={{ margin: "4px 0", fontSize: "0.85rem" }}>
                <strong>Status:</strong>{" "}
                <span style={{ ...badgeStyle(getStatusColor(cow.status)) }}>{cow.status || "—"}</span>{" "}
                • {cow.origin || cow.location || "—"}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CowList;
