import { useState, useEffect } from "react";
import axios from "axios";

export default function Performance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    id: null,
    employee_name: "",
    type: "production", // production or sales
    milk_liters: "",
    feed_kg: "",
    sales_value: "",
    quantity_sold: "",
    remarks: "",
    date: "",
  });
  const [editing, setEditing] = useState(false);

  // ✅ Fetch employees (names only)
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/employees")
      .then((res) => setEmployees(res.data))
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  // ✅ Fetch performance records
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/performance")
      .then((res) => setRecords(res.data))
      .catch((err) => console.error("Error fetching performance:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await axios.put(
          `http://localhost:5000/api/performance/${form.id}`,
          form
        );
        setRecords(
          records.map((r) => (r.id === form.id ? res.data : r))
        );
        setEditing(false);
      } else {
        const res = await axios.post("http://localhost:5000/api/performance", form);
        setRecords([...records, { ...form, id: res.data.id }]);
      }

      setForm({
        id: null,
        employee_name: "",
        type: "production",
        milk_liters: "",
        feed_kg: "",
        sales_value: "",
        quantity_sold: "",
        remarks: "",
        date: "",
      });
    } catch (err) {
      console.error("Error saving performance:", err);
    }
  };

  const handleEdit = (record) => {
    setForm(record);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/performance/${id}`);
      setRecords(records.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Error deleting record:", err);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>
        📊 Employee Performance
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
        {/* Employee Dropdown */}
        <select
          name="employee_name"
          value={form.employee_name}
          onChange={handleChange}
          required
        >
          <option value="">Select Employee</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.name}>
              {emp.name} ({emp.department})
            </option>
          ))}
        </select>

        <select
          name="type"
          value={form.type}
          onChange={handleChange}
        >
          <option value="production">Production</option>
          <option value="sales">Sales</option>
        </select>

        <input
          type="number"
          name="milk_liters"
          value={form.milk_liters}
          onChange={handleChange}
          placeholder="Milk (Liters)"
        />
        <input
          type="number"
          name="feed_kg"
          value={form.feed_kg}
          onChange={handleChange}
          placeholder="Feed (Kg)"
        />
        <input
          type="number"
          name="sales_value"
          value={form.sales_value}
          onChange={handleChange}
          placeholder="Sales Value"
        />
        <input
          type="number"
          name="quantity_sold"
          value={form.quantity_sold}
          onChange={handleChange}
          placeholder="Quantity Sold"
        />
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
        />
        <input
          name="remarks"
          value={form.remarks}
          onChange={handleChange}
          placeholder="Remarks"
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
          {editing ? "Update Record" : "Add Record"}
        </button>
      </form>

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ background: "#1976d2", color: "#fff" }}>
          <tr>
            <th>Employee</th>
            <th>Type</th>
            <th>Milk (L)</th>
            <th>Feed (Kg)</th>
            <th>Sales (Ksh)</th>
            <th>Qty Sold</th>
            <th>Date</th>
            <th>Remarks</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr>
              <td colSpan="9" style={{ textAlign: "center", padding: "1rem" }}>
                No performance records found.
              </td>
            </tr>
          ) : (
            records.map((rec) => (
              <tr key={rec.id}>
                <td>{rec.employee_name}</td>
                <td>{rec.type}</td>
                <td>{rec.milk_liters}</td>
                <td>{rec.feed_kg}</td>
                <td>{rec.sales_value}</td>
                <td>{rec.quantity_sold}</td>
                <td>{rec.date?.split("T")[0]}</td>
                <td>{rec.remarks}</td>
                <td>
                  <button onClick={() => handleEdit(rec)} style={{ marginRight: "0.5rem", background: "#ff9800", color: "#fff" }}>Edit</button>
                  <button onClick={() => handleDelete(rec.id)} style={{ background: "#f44336", color: "#fff" }}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}


