"use client";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    department: "",
    role: "",
    contact: "",
  });
  const [editing, setEditing] = useState(false);

  // Example departments for a farm
  const departments = [
    "Dairy",
    "Breeding",
    "Feeding",
    "Health",
    "Maintenance",
    "Administration",
    "Sales & Records",
  ];

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/employees")
      .then((res) => setEmployees(res.data))
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await axios.put(
          `http://localhost:5000/api/employees/${form.id}`,
          form
        );
        setEmployees(
          employees.map((emp) => (emp.id === form.id ? res.data.employee : emp))
        );
        setEditing(false);
      } else {
        const res = await axios.post("http://localhost:5000/api/employees", form);
        setEmployees([...employees, res.data.employee]);
      }

      setForm({ id: null, name: "", department: "", role: "", contact: "" });
    } catch (err) {
      console.error("Error saving employee:", err);
    }
  };

  const handleEdit = (emp) => {
    setForm(emp);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/employees/${id}`);
      setEmployees(employees.filter((emp) => emp.id !== id));
    } catch (err) {
      console.error("Error deleting employee:", err);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>
        👥 Employees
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
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Employee Name"
          required
        />

        <select
          name="department"
          value={form.department}
          onChange={handleChange}
          required
        >
          <option value="">Select Department</option>
          {departments.map((dept, i) => (
            <option key={i} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <input
          name="role"
          value={form.role}
          onChange={handleChange}
          placeholder="Role"
        />

        <input
          name="contact"
          value={form.contact}
          onChange={handleChange}
          placeholder="Contact"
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
          {editing ? "Update Employee" : "Add Employee"}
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
            <th>Name</th>
            <th>Department</th>
            <th>Role</th>
            <th>Contact</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "1rem" }}>
                No employees found.
              </td>
            </tr>
          ) : (
            employees.map((emp) => (
              <tr key={emp.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td>{emp.name}</td>
                <td>{emp.department}</td>
                <td>{emp.role}</td>
                <td>{emp.contact}</td>
                <td>
                  <button
                    onClick={() => handleEdit(emp)}
                    style={{
                      marginRight: "0.5rem",
                      background: "#ff9800",
                      color: "#fff",
                      border: "none",
                      padding: "0.4rem 0.8rem",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(emp.id)}
                    style={{
                      background: "#f44336",
                      color: "#fff",
                      border: "none",
                      padding: "0.4rem 0.8rem",
                      borderRadius: "5px",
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
    </div>
  );
}
