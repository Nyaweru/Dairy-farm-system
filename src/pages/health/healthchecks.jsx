import React, {useState, useEffect} from "react";

   export default function HealthChecks() {
  const [healthChecks, setHealthChecks] = useState([]);
  const [cows, setCows] = useState([]);
  const [formData, setFormData] = useState({
    cow: "",
    date: "",
    temperature: "",
    weight: "",
    symptoms: "",
    diagnosis: "",
    vet: "",
    notes: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch cows
  useEffect(() => {
    fetch("http://localhost:5000/api/cows")
      .then((res) => res.json())
      .then((data) => setCows(data))
      .catch((err) => console.error("Error fetching cows:", err));
  }, []);

  // Fetch health checks
  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((res) => res.json())
      .then((data) => setHealthChecks(data))
      .catch((err) => console.error("Error fetching health checks:", err));
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId
      ? `http://localhost:5000/api/health/${editingId}`
      : "http://localhost:5000/api/health";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      const newData = await res.json();
      if (editingId) {
        setHealthChecks((prev) =>
          prev.map((item) =>
            item.id === editingId ? newData.healthcheck : item
          )
        );
        setEditingId(null);
      } else {
        setHealthChecks((prev) => [...prev, newData.healthcheck]);
      }
      setFormData({
        cow: "",
        date: "",
        temperature: "",
        weight: "",
        symptoms: "",
        diagnosis: "",
        vet: "",
        notes: "",
      });
    }
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    await fetch(`http://localhost:5000/api/health/${id}`, {
      method: "DELETE",
    });
    setHealthChecks((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1rem" }}>
        🐄 Health Checks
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
          name="cow"
          value={formData.cow}
          onChange={handleChange}
          required
        >
          <option value="">Select Cow</option>
          {Array.isArray(cows) &&
            cows.map((cow) => (
              <option key={cow.id} value={cow.id}>
                {cow.cowid || cow.id}
              </option>
            ))}
        </select>

        <input type="date" name="date" value={formData.date} onChange={handleChange} />
        <input type="text" name="temperature" placeholder="Temperature" value={formData.temperature} onChange={handleChange} />
        <input type="text" name="weight" placeholder="Weight" value={formData.weight} onChange={handleChange} />
        <input type="text" name="symptoms" placeholder="Symptoms" value={formData.symptoms} onChange={handleChange} />
        <input type="text" name="diagnosis" placeholder="Diagnosis" value={formData.diagnosis} onChange={handleChange} />
        <input type="text" name="vet" placeholder="Vet/Officer" value={formData.vet} onChange={handleChange} />
        <textarea name="notes" placeholder="Notes" value={formData.notes} onChange={handleChange} style={{ gridColumn: "1 / -1" }} />

        <button
          type="submit"
          style={{
            gridColumn: "1 / -1",
            padding: "0.7rem",
            background: editingId ? "#ff9800" : "#4caf50",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {editingId ? "Update Health Check" : "Add Health Check"}
        </button>
      </form>

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: "8px", overflow: "hidden" }}>
        <thead style={{ background: "#1976d2", color: "#fff" }}>
          <tr>
            <th style={{ padding: "0.75rem", textAlign: "left" }}>Cow</th>
            <th>Date</th>
            <th>Temp</th>
            <th>Weight</th>
            <th>Symptoms</th>
            <th>Diagnosis</th>
            <th>Observation</th>
            <th>Vet</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {healthChecks.length === 0 ? (
            <tr>
              <td colSpan="10" style={{ padding: "1rem", textAlign: "center" }}>
                No health checks recorded yet.
              </td>
            </tr>
          ) : (
            healthChecks.map((item) => {
              const flagged = item.flagged || false; // default to false
              return (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: "1px solid #ddd",
                    textAlign: "center",
                    background: flagged ? "#ffe5e5" : "transparent",
                    fontWeight: flagged ? 600 : 400,
                    color: flagged ? "#d32f2f" : "#000",
                  }}
                >
                  <td style={{ padding: "0.5rem" }}>
                    {item.cowname || item.cow || "—"}
                  </td>
                  <td>{item.date}</td>
                  <td>{item.temperature}</td>
                  <td>{item.weight}</td>
                  <td>{item.symptoms}</td>
                  <td>{item.diagnosis}</td>
                  <td>{flagged ? "🚩 Under Observation" : "—"}</td>
                  <td>{item.vet}</td>
                  <td>{item.notes}</td>
                  <td>
                    <button onClick={() => handleEdit(item)} style={{ marginRight: "0.5rem", background: "#ff9800", color: "#fff", border: "none", padding: "0.3rem 0.6rem", borderRadius: "4px", cursor: "pointer" }}>Edit</button>
                    <button onClick={() => handleDelete(item.id)} style={{ background: "#f44336", color: "#fff", border: "none", padding: "0.3rem 0.6rem", borderRadius: "4px", cursor: "pointer" }}>Delete</button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
