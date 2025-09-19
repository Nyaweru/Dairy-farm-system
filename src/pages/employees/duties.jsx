"use client";
"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Duties() {
  const [duties, setDuties] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    id: null,
    employee_id: "",
    task: "",
    department: "",
    date: "",
    status: "pending",
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/employees")
      .then((res) => setEmployees(res.data))
      .catch((err) => console.error("Error fetching employees:", err));

    axios
      .get("http://localhost:5000/api/duties")
      .then((res) => setDuties(res.data))
      .catch((err) => console.error("Error fetching duties:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Auto-set department when employee changes
    if (name === "employee_id") {
      const selectedEmp = employees.find((emp) => emp.id === parseInt(value));
      setForm({
        ...form,
        employee_id: value,
        department: selectedEmp ? selectedEmp.department : "",
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await axios.put(
          `http://localhost:5000/api/duties/${form.id}`,
          form
        );
        setDuties(duties.map((d) => (d.id === form.id ? res.data.duty : d)));
        setEditing(false);
      } else {
        const res = await axios.post("http://localhost:5000/api/duties", form);
        setDuties([...duties, res.data.duty]);
      }

      setForm({
        id: null,
        employee_id: "",
        task: "",
        department: "",
        date: "",
        status: "pending",
      });
    } catch (err) {
      console.error("Error saving duty:", err);
    }
  };

  const handleEdit = (duty) => {
    setForm(duty);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this duty?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/duties/${id}`);
      setDuties(duties.filter((d) => d.id !== id));
    } catch (err) {
      console.error("Error deleting duty:", err);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>
        📝 Duties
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
        {/* Employee dropdown */}
        <select
          name="employee_id"
          value={form.employee_id}
          onChange={handleChange}
          required
        >
          <option value="">Select Employee</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>

        <input
          name="task"
          value={form.task}
          onChange={handleChange}
          placeholder="Task"
          required
        />

        {/* Auto-filled Department */}
        <input
          name="department"
          value={form.department}
          placeholder="Department"
          readOnly
          style={{ background: "#eee", cursor: "not-allowed" }}
        />

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
        />
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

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
          {editing ? "Update Duty" : "Assign Duty"}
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
            <th>Employee</th>
            <th>Task</th>
            <th>Department</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {duties.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: "1rem" }}>
                No duties assigned yet.
              </td>
            </tr>
          ) : (
            duties.map((d) => (
              <tr key={d.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td>
                  {employees.find((emp) => emp.id === d.employee_id)?.name ||
                    d.employee_id}
                </td>
                <td>{d.task}</td>
                <td>{d.department}</td>
                <td>{d.date}</td>
                <td>{d.status}</td>
                <td>
                  <button
                    onClick={() => handleEdit(d)}
                    style={{
                      marginRight: "0.5rem",
                      background: "#ff9800",
                      color: "#fff",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(d.id)}
                    style={{ background: "#f44336", color: "#fff" }}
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
}
