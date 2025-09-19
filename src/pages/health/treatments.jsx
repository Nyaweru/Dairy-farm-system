import React, { useState, useEffect } from "react";

const Treatments = () => {
  const [treatments, setTreatments] = useState([]);
  const [cows, setCows] = useState([]);
  const [form, setForm] = useState({
    id: null,
    cow: "",
    disease: "",
    drug: "",
    dosage: "",
    method: "",
    date: "",
    followUp: "",
    vet: "",
    notes: "",
    autoCreated: false, // ✅ track if auto-created
  });
  const [editing, setEditing] = useState(false);

  // Fetch cows & treatments
  useEffect(() => {
    const fetchData = async () => {
      try {
        const cowRes = await fetch("http://localhost:5000/api/cows");
        const cowsData = await cowRes.json();
        setCows(cowsData);

        const treatmentRes = await fetch("http://localhost:5000/api/treatments");
        const treatmentsData = await treatmentRes.json();
        setTreatments(treatmentsData);
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Update existing treatment
        const res = await fetch(`http://localhost:5000/api/treatments/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const updated = await res.json();
        setTreatments(
          treatments.map((t) => (t.id === form.id ? updated.treatment : t))
        );
        setEditing(false);
      } else {
        // Create new treatment
        const res = await fetch("http://localhost:5000/api/treatments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();

        setTreatments([...treatments, data.treatment]);
      }
    } catch (error) {
      console.error("Error saving treatment:", error);
    }

    setForm({
      id: null,
      cow: "",
      disease: "",
      drug: "",
      dosage: "",
      method: "",
      date: "",
      followUp: "",
      vet: "",
      notes: "",
      autoCreated: false,
    });
  };

  const handleEdit = (treatment) => {
    setForm(treatment);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/treatments/${id}`, {
        method: "DELETE",
      });
      setTreatments(treatments.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error deleting treatment:", error);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", fontWeight: "600" }}>
        💊 Treatments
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
        <select name="cow" value={form.cow} onChange={handleChange} required>
          <option value="">Select Cow</option>
          {cows.map((c) => (
            <option key={c.id} value={c.id}>
              {c.tag || c.name}
            </option>
          ))}
        </select>

        <input
          name="disease"
          value={form.disease}
          onChange={handleChange}
          placeholder="Disease"
          required
          readOnly={form.autoCreated}
          style={form.autoCreated ? { background: "#f0f0f0" } : {}}
        />
        <input name="drug" value={form.drug} onChange={handleChange} placeholder="Drug Used" />
        <input name="dosage" value={form.dosage} onChange={handleChange} placeholder="Dosage" />
        <input name="method" value={form.method} onChange={handleChange} placeholder="Method" />
        <input type="date" name="date" value={form.date} onChange={handleChange} />
        <label style={{ gridColumn: "1 / -1", fontWeight: "bold" }}>
          ⚠️ Follow-up Date (Alert for next check-up)
        </label>
        <input type="date" name="followUp" value={form.followUp} onChange={handleChange} />
        <input name="vet" value={form.vet} onChange={handleChange} placeholder="Vet / Person Responsible" />
        <input name="notes" value={form.notes} onChange={handleChange} placeholder="Notes" />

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
          {editing ? "Update Treatment" : "Add Treatment"}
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
            <th>Disease</th>
            <th>Drug</th>
            <th>Dosage</th>
            <th>Method</th>
            <th>Date</th>
            <th>Follow-up (Alert)</th>
            <th>Vet</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {treatments.length === 0 ? (
            <tr>
              <td colSpan="10" className="p-4 text-center">
                No treatments recorded yet.
              </td>
            </tr>
          ) : (
            treatments.map((t) => (
              <tr key={t.id} className="border-b">
                <td className="p-2">{t.cowname || t.cow}</td>
                <td>
                  {t.disease}
                  {t.autoCreated && (
                    <span className="ml-2 px-2 py-1 text-xs bg-yellow-200 text-black rounded">
                      Auto
                    </span>
                  )}
                </td>
                <td>{t.drug}</td>
                <td>{t.dosage}</td>
                <td>{t.method}</td>
                <td>{t.date}</td>
                <td>{t.followUp || "—"}</td>
                <td>{t.vet}</td>
                <td>{t.notes}</td>
                <td>
                  <button
                    onClick={() => handleEdit(t)}
                    className="mr-2 bg-orange-500 text-white px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Treatments;
