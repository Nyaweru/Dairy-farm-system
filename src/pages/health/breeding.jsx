import React, { useState, useEffect } from "react";

const Breeding = () => {
  const [cows, setCows] = useState([]);
  const [breedingRecords, setBreedingRecords] = useState([]);
  const [form, setForm] = useState({
    id: null,
    cow: "",
    cowname: "",
    dam: "",
    sire: "",
    method: "natural",
    bull: "",
    bullDam: "",
    bullSire: "",
    breedingDate: "",
    expectedBirth: "",
    repeatDate: "",
    vet: "",
    notes: "",
  });
  const [editing, setEditing] = useState(false);

  // Fetch cows & breeding records
  useEffect(() => {
    const fetchData = async () => {
      try {
        const cowRes = await fetch("http://localhost:5000/api/cows");
        const cowData = await cowRes.json();
        setCows(cowData);

        const breedRes = await fetch("http://localhost:5000/api/breeding");
        const breedData = await breedRes.json();
        setBreedingRecords(breedData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
  const { name, value } = e.target;
  let updatedForm = { ...form, [name]: value };

  // Auto-fill cow's dam and sire
  if (name === "cow") {
    const selectedCow = cows.find((c) => c.id === value);
    if (selectedCow) {
      updatedForm.dam = selectedCow.dam || "";
      updatedForm.sire = selectedCow.sire || "";
      updatedForm.cowname = selectedCow.cowid || selectedCow.name;
    }
  }

  // Auto-fill bull's sire & dam if method is natural and bull selected
  if (name === "bull" && value && updatedForm.method === "natural") {
    const selectedBull = cows.find((c) => c.id === value);
    if (selectedBull) {
      updatedForm.bullSire = selectedBull.sire || "";
      updatedForm.bullDam = selectedBull.dam || "";
    }
  }

  // Inbreeding check for both AI and Natural
  if (updatedForm.sire && updatedForm.dam && updatedForm.bullSire && updatedForm.bullDam) {
    if (updatedForm.sire === updatedForm.bullSire || updatedForm.dam === updatedForm.bullDam) {
      alert("⚠️ Warning: Selected bull may be related to the cow. Check for inbreeding!");
    }
  }

  // Auto-calculate expected birth
  if (name === "breedingDate" && value) {
    const breedDate = new Date(value);
    const expectedBirth = new Date(breedDate);
    expectedBirth.setDate(expectedBirth.getDate() + 283); // gestation
    let repeatDate = "";
    if (updatedForm.method === "AI") {
      const temp = new Date(breedDate);
      temp.setDate(temp.getDate() + 21);
      repeatDate = temp.toISOString().split("T")[0];
    }
    updatedForm.expectedBirth = expectedBirth.toISOString().split("T")[0];
    updatedForm.repeatDate = repeatDate;
  }

  // Recalculate repeat date if method changes
  if (name === "method") {
    if (value === "AI" && updatedForm.breedingDate) {
      const breedDate = new Date(updatedForm.breedingDate);
      const temp = new Date(breedDate);
      temp.setDate(temp.getDate() + 21);
      updatedForm.repeatDate = temp.toISOString().split("T")[0];
    } else {
      updatedForm.repeatDate = "";
      updatedForm.bullDam = "";
      updatedForm.bullSire = "";
    }
  }

  setForm(updatedForm);
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editing) {
        res = await fetch(`http://localhost:5000/api/breeding/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const updated = await res.json();
        setBreedingRecords(
          breedingRecords.map((b) => (b.id === form.id ? updated.record : b))
        );
        setEditing(false);
      } else {
        res = await fetch("http://localhost:5000/api/breeding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        setBreedingRecords([...breedingRecords, data.record]);
      }

      // Reset form
      setForm({
        id: null,
        cow: "",
        cowname: "",
        dam: "",
        sire: "",
        method: "natural",
        bull: "",
        bullDam: "",
        bullSire: "",
        breedingDate: "",
        expectedBirth: "",
        repeatDate: "",
        vet: "",
        notes: "",
      });
    } catch (error) {
      console.error("Error saving record:", error);
    }
  };

  const handleEdit = (record) => {
    setForm(record);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this breeding record?")) return;
    await fetch(`http://localhost:5000/api/breeding/${id}`, { method: "DELETE" });
    setBreedingRecords(breedingRecords.filter((b) => b.id !== id));
  };
const [alerts, setAlerts] = useState([]);

useEffect(() => {
  const fetchAlerts = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/breeding-alerts");
      const data = await res.json();
      setAlerts(data);
    } catch (err) {
      console.error("Error fetching alerts:", err);
    }
  };
  fetchAlerts();
}, []);

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: "1200px" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1rem", textAlign: "center" }}>
          🐄 Breeding Records
        </h2>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            padding: "1rem",
            borderRadius: "8px",
            background: "#f9f9f9",
            marginBottom: "2rem",
          }}
        >
          <select name="cow" value={form.cow} onChange={handleChange} required>
            <option value="">Select Cow</option>
            {cows.map((c) => (
              <option key={c.id} value={c.id}>
                {c.cowid || c.name}
              </option>
            ))}
          </select>

          <input name="dam" value={form.dam} readOnly placeholder="Dam" />
          <input name="sire" value={form.sire} readOnly placeholder="Sire" />

          <select name="method" value={form.method} onChange={handleChange}>
            <option value="natural">Natural</option>
            <option value="AI">AI</option>
          </select>

          {/* Bull input depending on method */}
          {form.method === "AI" ? (
            <>
              <input name="bull" value={form.bull} onChange={handleChange} placeholder="Bull Name (AI)" />
              <input name="bullDam" value={form.bullDam || ""} onChange={handleChange} placeholder="Bull Dam (AI)" />
              <input name="bullSire" value={form.bullSire || ""} onChange={handleChange} placeholder="Bull Sire (AI)" />
            </>
          ) : (
            <select name="bull" value={form.bull} onChange={handleChange}>
              <option value="">Select Bull</option>
              {cows.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.cowid || c.name}
                </option>
              ))}
            </select>
          )}

          <input type="date" name="breedingDate" value={form.breedingDate} onChange={handleChange} />
          <input type="date" name="expectedBirth" value={form.expectedBirth} readOnly placeholder="Expected Birth" />
          {form.method === "AI" && (
            <input type="date" name="repeatDate" value={form.repeatDate} readOnly placeholder="Repeat Date (AI)" />
          )}
          <input name="vet" value={form.vet} onChange={handleChange} placeholder="Vet" />
          <input name="notes" value={form.notes} onChange={handleChange} placeholder="Notes" />

          <button
            type="submit"
            style={{
              gridColumn: "1 / -1",
              background: editing ? "#ff9800" : "#4caf50",
              color: "#fff",
              padding: "0.7rem",
              borderRadius: "6px",
              border: "none",
            }}
          >
            {editing ? "Update Breeding" : "Add Breeding"}
          </button>
        </form>

        {/* Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
          <thead style={{ background: "#1976d2", color: "#fff" }}>
            <tr>
              <th>Cow</th>
              <th>Dam</th>
              <th>Sire</th>
              <th>Method</th>
              <th>Bull</th>
              <th>Breeding Date</th>
              <th>Expected Birth</th>
              <th>Repeat Date</th>
              <th>Vet</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {breedingRecords.length === 0 ? (
              <tr>
                <td colSpan="11" style={{ textAlign: "center", padding: "1rem" }}>
                  No breeding records found.
                </td>
              </tr>
            ) : (
              breedingRecords.map((b) => (
                <tr key={b.id} style={{ borderBottom: "1px solid #ddd" }}>
                  <td>{b.cowname || b.cow}</td>
                  <td>{b.dam}</td>
                  <td>{b.sire}</td>
                  <td>{b.method}</td>
                  <td>{b.bull}</td>
                  <td>{b.breedingDate}</td>
                  <td>{b.expectedBirth}</td>
                  <td>{b.repeatDate || "-"}</td>
                  <td>{b.vet}</td>
                  <td>{b.notes}</td>
                  <td>
                    <button onClick={() => handleEdit(b)} style={{ marginRight: "0.5rem", background: "#ff9800", color: "#fff" }}>Edit</button>
                    <button onClick={() => handleDelete(b.id)} style={{ background: "#f44336", color: "#fff" }}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div style={{ marginTop: "2rem" }}>
  <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>⚠️ Upcoming Alerts (Next 7 Days)</h3>
  {alerts.length === 0 ? (
    <p>No upcoming alerts in the next 7 days.</p>
  ) : (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {alerts.map((a, i) => (
        <li
          key={i}
          style={{
            background: "#ffeb3b",
            marginBottom: "0.5rem",
            padding: "0.5rem 1rem",
            borderRadius: "6px"
          }}
        >
          {a.message} — <strong>{a.days_remaining} day(s) remaining</strong>
        </li>
      ))}
    </ul>
  )}
</div>

      </div>
    </div>
    
  );
};

export default Breeding;
