import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Vaccinations() {
  const [vaccinations, setVaccinations] = useState([]);
  const [cows, setCows] = useState([]);
  const [form, setForm] = useState({
    id: null,
    cow_id: "",
    vaccine: "",
    dosage: "",
    method: "",
    date_given: "",
    next_booster: "",
    vet: "",
    notes: "",
  });
  const [editing, setEditing] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // ✅ Fetch cows
  useEffect(() => {
    axios.get("http://localhost:5000/api/cows")
      .then((res) => setCows(res.data))
      .catch((err) => console.error("Error fetching cows:", err));
  }, []);

  // ✅ Fetch vaccinations
  useEffect(() => {
    axios.get("http://localhost:5000/api/vaccinations")
      .then((res) => {
        setVaccinations(res.data);
        generateAlerts(res.data);
      })
      .catch((err) => console.error("Error fetching vaccinations:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editing) {
        res = await axios.put(
          `http://localhost:5000/api/vaccinations/${form.id}`,
          form
        );
        setVaccinations(
          vaccinations.map((v) => (v.id === form.id ? res.data.vaccination : v))
        );
        setEditing(false);
      } else {
        res = await axios.post("http://localhost:5000/api/vaccinations", form);
        setVaccinations([...vaccinations, res.data.vaccination]);
      }

      generateAlerts([...vaccinations, res.data.vaccination]);

      setForm({
        id: null,
        cow_id: "",
        vaccine: "",
        dosage: "",
        method: "",
        date_given: "",
        next_booster: "",
        vet: "",
        notes: "",
      });
    } catch (err) {
      console.error("Error saving vaccination:", err);
    }
  };

  const handleEdit = (vac) => {
    setForm(vac);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/vaccinations/${id}`);
      const updated = vaccinations.filter((v) => v.id !== id);
      setVaccinations(updated);
      generateAlerts(updated);
    } catch (err) {
      console.error("Error deleting vaccination:", err);
    }
  };

  // ✅ Generate alerts based on booster dates
  const generateAlerts = (vaccs) => {
    const today = new Date();
    const upcoming = vaccs
      .filter((v) => v.next_booster)
      .map((v) => {
        const boosterDate = new Date(v.next_booster);
        const diffTime = boosterDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return {
          ...v,
          daysRemaining: diffDays,
        };
      })
      .filter((v) => v.daysRemaining <= 7 && v.daysRemaining >= 0);

    setAlerts(upcoming);
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", fontWeight: "600" }}>
        💉 Vaccinations
      </h2>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        style={{
          marginBottom: "2rem",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          background: "#f9f9f9",
          padding: "1rem",
          borderRadius: "8px",
        }}
      >
        <select
          name="cow_id"
          value={form.cow_id}
          onChange={handleChange}
          required
        >
          <option value="">Select Cow</option>
          {cows.map((c) => (
            <option key={c.id} value={c.id}>
              {c.tag || c.name || c.id}
            </option>
          ))}
        </select>

        <input
          name="vaccine"
          value={form.vaccine}
          onChange={handleChange}
          placeholder="Vaccine"
          required
        />
        <input
          name="dosage"
          value={form.dosage}
          onChange={handleChange}
          placeholder="Dosage"
        />
        <input
          name="method"
          value={form.method}
          onChange={handleChange}
          placeholder="Method (oral, injection)"
        />
        <input
          type="date"
          name="date_given"
          value={form.date_given}
          onChange={handleChange}
        />
        <label style={{ gridColumn: "1 / -1", fontWeight: "bold" }}>
          ⚠️ Next Booster Date
        </label>
        <input
          type="date"
          name="next_booster"
          value={form.next_booster}
          onChange={handleChange}
        />
        <input
          name="vet"
          value={form.vet}
          onChange={handleChange}
          placeholder="Vet / Responsible Person"
        />
        <input
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder="Notes"
        />

        <button
          type="submit"
          style={{
            gridColumn: "1 / -1",
            padding: "0.7rem",
            background: editing ? "#ff9800" : "#4caf50",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {editing ? "Update Vaccination" : "Add Vaccination"}
        </button>
      </form>

      {/* Table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "#fff",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <thead style={{ background: "#1976d2", color: "#fff" }}>
          <tr>
            <th style={{ padding: "0.75rem", textAlign: "left" }}>Cow</th>
            <th>Vaccine</th>
            <th>Dosage</th>
            <th>Method</th>
            <th>Date Given</th>
            <th>Next Booster</th>
            <th>Vet</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {vaccinations.length === 0 ? (
            <tr>
              <td colSpan="9" style={{ padding: "1rem", textAlign: "center" }}>
                No vaccinations recorded yet.
              </td>
            </tr>
          ) : (
            vaccinations.map((v) => (
              <tr key={v.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "0.5rem" }}>{v.cow_id}</td>
                <td>{v.vaccine}</td>
                <td>{v.dosage}</td>
                <td>{v.method}</td>
                <td>{v.date_given}</td>
                <td>{v.next_booster}</td>
                <td>{v.vet}</td>
                <td>{v.notes}</td>
                <td>
                  <button
                    onClick={() => handleEdit(v)}
                    style={{
                      marginRight: "0.5rem",
                      background: "#ff9800",
                      color: "#fff",
                      border: "none",
                      padding: "0.3rem 0.6rem",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    style={{
                      background: "#f44336",
                      color: "#fff",
                      border: "none",
                      padding: "0.3rem 0.6rem",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Alerts Section */}
      <div style={{ marginTop: "2rem" }}>
        <h3 style={{ fontSize: "1.2rem", fontWeight: "600" }}>⚠️ Booster Alerts</h3>
        {alerts.length === 0 ? (
          <p style={{ color: "green" }}>✅ No boosters due within the next 7 days.</p>
        ) : (
          <ul>
            {alerts.map((a) => (
              <li key={a.id} style={{ color: "red", margin: "0.5rem 0" }}>
                Cow <strong>{a.cow_id}</strong> needs booster for{" "}
                <strong>{a.vaccine}</strong> in{" "}
                <strong>{a.daysRemaining}</strong> days (Due: {a.next_booster})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
