import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

// Styles (move these to the top of your file, before the component)
const btnBlue = {
  padding: "8px 12px",
  borderRadius: 6,
  border: "none",
  background: "#1e90ff",
  color: "#fff",
  cursor: "pointer",
};

const btnGreen = {
  padding: "8px 12px",
  borderRadius: 6,
  border: "none",
  background: "#2e8b57",
  color: "#fff",
  cursor: "pointer",
};

const btnDelete = {
  background: "#f44336",
  color: "#fff",
  border: "none",
  padding: "6px 10px",
  borderRadius: 6,
  cursor: "pointer",
};

const thStyle = {
  textAlign: "left",
  padding: "10px 12px",
  fontSize: 13,
  color: "#333",
};

const tdStyle = {
  padding: "10px 12px",
  verticalAlign: "top",
  fontSize: 14,
};

const API_BASE = "http://localhost:5000";

export default function Feeding() {
  const [cows, setCows] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedCow, setSelectedCow] = useState("");
  const [viewMode, setViewMode] = useState("daily"); // daily | weekly | monthly
  const [showRules, setShowRules] = useState(true);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchCows();
    fetchRecords();
    return () => stopAutoRefresh();
  }, []);

  useEffect(() => {
    if (autoRefresh) startAutoRefresh();
    else stopAutoRefresh();
  }, [autoRefresh]);

  const fetchCows = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/cows`);
      setCows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching cows:", err);
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await axios.get(`${API_BASE}/feeding/records`);
      setRecords(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching feeding records:", err);
    }
  };

  const startAutoRefresh = () => {
    stopAutoRefresh();
    intervalRef.current = setInterval(() => {
      fetchRecords();
      fetchCows();
    }, 30000);
  };

  const stopAutoRefresh = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const generateSingle = async () => {
    if (!selectedCow) return alert("Please select a cow first.");
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/feeding/generate/${selectedCow}`);
      await fetchRecords();
    } catch (err) {
      console.error("Error generating feeding for cow:", err);
      alert("Failed to generate feeding plan for selected cow.");
    } finally {
      setLoading(false);
    }
  };

  const generateAll = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/feeding/generate_and_save`);
      await fetchRecords();
    } catch (err) {
      console.error("Error generating feeding for all cows:", err);
      alert("Failed to generate feeding plans for all cows.");
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Delete this feeding record?")) return;
    try {
      await axios.delete(`${API_BASE}/feeding/records/${id}`);
      setRecords((r) => r.filter((x) => x.id !== id));
    } catch (err) {
      console.error("Error deleting feeding record:", err);
      alert("Failed to delete record.");
    }
  };

  // Normalize feed items
  const getFeedItems = (plan) => {
    if (Array.isArray(plan.feeds) && plan.feeds.length) {
      return plan.feeds.map((f) => ({
        label: f.type || f.label,
        amount: f.amount,
        unit: f.unit || (typeof f.amount === "number" ? "kg" : ""),
      }));
    }

    const items = [];
    if (plan.dairy_meal_kg !== undefined) items.push({ label: "Dairy Meal", amount: plan.dairy_meal_kg, unit: "kg" });
    if (plan.calf_meal_kg !== undefined) items.push({ label: "Calf Meal", amount: plan.calf_meal_kg, unit: "kg" });
    if (plan.silage_kg !== undefined) items.push({ label: "Silage", amount: plan.silage_kg, unit: "kg" });
    if (plan.salt_g !== undefined) items.push({ label: "Salt", amount: plan.salt_g, unit: "g" });
    if (plan.milk_l !== undefined) items.push({ label: "Milk", amount: plan.milk_l, unit: "L" });
    if (plan.water_l !== undefined) items.push({ label: "Water", amount: plan.water_l, unit: "L" });
    if (plan.hay !== undefined) items.push({ label: "Hay", amount: plan.hay, unit: "" });

    Object.keys(plan).forEach((k) => {
      if (["id", "cow", "cow_name", "category", "notes", "date", "feeds", "createdAt"].includes(k)) return;
      const v = plan[k];
      if (typeof v === "number") {
        const unit = k.includes("_g") ? "g" : k.includes("_kg") ? "kg" : "";
        items.push({ label: k.replace(/_/g, " "), amount: v, unit });
      }
    });
    return items;
  };

  // Multiply amounts based on viewMode
  const multiplyAmount = (amount) => {
    if (typeof amount !== "number") return amount;
    const factor = viewMode === "daily" ? 1 : viewMode === "weekly" ? 7 : 30;
    return +(amount * factor).toFixed(2);
  };

  const stockSummary = () => {
    const totals = {};
    records.forEach((rec) => {
      const items = getFeedItems(rec);
      items.forEach((it) => {
        if (typeof it.amount === "number") {
          const key = `${it.label}||${it.unit || "unit"}`;
          totals[key] = (totals[key] || 0) + multiplyAmount(it.amount);
        }
      });
    });

    const tidy = {};
    Object.entries(totals).forEach(([k, v]) => {
      const [label, unit] = k.split("||");
      tidy[label] = tidy[label] || { amount: 0, unit };
      tidy[label].amount += v;
    });
    return tidy;
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 1100 }}>
        {/* Title */}
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          <h1 style={{ margin: "0 0 12px 0", fontSize: 24 }}>🐄 Feeding Planner</h1>
          <p style={{ margin: 0, color: "#555" }}>
            Generate and save feeding plans based on cow type, age and milk production.
          </p>
        </div>

        {/* Rules */}
        <div style={{ marginBottom: 18 }}>
          <button
            onClick={() => setShowRules((s) => !s)}
            style={{
              background: showRules ? "#1976d2" : "#eee",
              color: showRules ? "#fff" : "#333",
              border: "none",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {showRules ? "Hide Feeding Rules" : "Show Feeding Rules"}
          </button>
        </div>

        {showRules && (
          <div style={{ background: "#f4f6fb", padding: 16, borderRadius: 8, marginBottom: 18 }}>
            <h3 style={{ marginTop: 0 }}>📋 Feeding Rules</h3>
            <ul style={{ marginTop: 8, color: "#333" }}>
              <li>Dairy meal formula (milkers): <strong>(Production - 7) ÷ 2</strong></li>
              <li>Calf 1st month: <strong>6 L/day</strong> split 3×</li>
              <li>Calf 2nd month: <strong>4 L/day</strong> split 2× + 1 L water + calf meal</li>
              <li>Calf 3rd month: <strong>2 L/day</strong> split 2× + 2 kg calf meal + hay</li>
              <li>Calf >3 months: <strong>4 kg calf meal</strong> + hay</li>
              <li>Salt: Milker <strong>250 g</strong>, Dry cow <strong>200 g</strong>, Calf <strong>100 g</strong></li>
              <li>Dry period / steaming up: silage + hay; add 4 kg dairy meal last month</li>
            </ul>
          </div>
        )}

        {/* Controls */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
          <select
            value={selectedCow}
            onChange={(e) => setSelectedCow(e.target.value)}
            style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", minWidth: 260 }}
          >
            <option value="">-- Select Cow (optional) --</option>
            {cows.map((cow) => (
              <option key={cow.id} value={cow.id}>
                {cow.name} {cow.type ? `(${cow.type})` : ""}
              </option>
            ))}
          </select>

          <button onClick={generateSingle} disabled={loading} style={btnBlue}>
            {loading ? "Generating..." : "Generate Selected"}
          </button>

          <button onClick={generateAll} disabled={loading} style={btnGreen}>
            {loading ? "Generating..." : "Generate All"}
          </button>

          <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
              <span style={{ fontSize: 13 }}>Auto-refresh</span>
            </label>

            <select value={viewMode} onChange={(e) => setViewMode(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6 }}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        {/* Records */}
<div
  style={{
    background: "#fff",
    padding: 12,
    borderRadius: 8,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  }}
>
  <h3 style={{ marginTop: 0 }}>Feeding Records</h3>
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead style={{ background: "#f0f4f8" }}>
        <tr>
          <th style={thStyle}>Date</th>
          <th style={thStyle}>Cow</th>
          <th style={thStyle}>Category</th>
          <th style={thStyle}>Feeding ({viewMode})</th>
          <th style={thStyle}>Notes</th>
          <th style={thStyle}>Action</th>
        </tr>
      </thead>
      <tbody>
        {records.length === 0 && (
          <tr>
            <td
              colSpan="6"
              style={{ padding: 16, textAlign: "center", color: "#666" }}
            >
              No feeding records yet.
            </td>
          </tr>
        )}

        {records.map((r) => {
          const items = getFeedItems(r);
          return (
            <tr key={r.id} style={{ borderTop: "1px solid #eee" }}>
              <td style={tdStyle}>{r.date || r.createdAt || "-"}</td>
              <td style={tdStyle}>{r.cow || r.cow_name || "-"}</td>
              <td style={tdStyle}>{r.category || "-"}</td>
              <td style={tdStyle}>
                {items.map((it, i) => (
                  <div key={i} style={{ marginBottom: 6 }}>
                    <strong>{it.label}:</strong>{" "}
                    {typeof it.amount === "number"
                      ? `${multiplyAmount(it.amount)} ${it.unit || "kg"}`
                      : it.amount}
                  </div>
                ))}
              </td>
              <td style={tdStyle}>{r.notes || "-"}</td>
              <td style={tdStyle}>
                <button
                  onClick={() => deleteRecord(r.id)}
                  style={btnDelete}
                >
                  Delete
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
</div>

{/* Stock Summary */}
<div
  style={{
    marginTop: 16,
    background: "#fff",
    padding: 12,
    borderRadius: 8,
  }}
>
  <h4 style={{ marginTop: 0 }}>Stock Summary ({viewMode})</h4>
  <div>
    {Object.keys(stockSummary()).length === 0 && (
      <div style={{ color: "#666" }}>No totals yet.</div>
    )}

    {Object.entries(stockSummary()).map(([label, info]) => {
      let conversion = "";

      if (info.unit === "kg") {
        conversion = `(${info.amount * 1000} g)`;
      } else if (info.unit === "g") {
        conversion = `(${(info.amount / 1000).toFixed(2)} kg)`;
      }

      return (
        <div key={label} style={{ marginBottom: 6 }}>
          <strong>{label}:</strong> {info.amount} {info.unit}{" "}
          <span style={{ color: "#888", fontSize: 12 }}>{conversion}</span>
        </div>
      );
    })}

    {/* Grand Totals */}
    <div
      style={{
        marginTop: 10,
        paddingTop: 6,
        borderTop: "1px solid #ddd",
      }}
    >
      <strong>Total (kg):</strong>{" "}
      {Object.entries(stockSummary())
        .reduce((sum, [_, info]) => {
          return sum + (info.unit === "g" ? info.amount / 1000 : info.amount);
        }, 0)
        .toFixed(2)}{" "}
      kg
    </div>

    <div>
      <strong>Total (g):</strong>{" "}
      {Object.entries(stockSummary()).reduce((sum, [_, info]) => {
        return sum + (info.unit === "kg" ? info.amount * 1000 : info.amount);
      }, 0)}{" "}
      g
    </div>
  </div>
</div>
</div>
</div>
  )};

  