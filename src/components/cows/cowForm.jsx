// src/components/Cows/CowForm.jsx
import React, { useState, useEffect } from "react";

const CowForm = () => {
  const [form, setForm] = useState({
    tag_id: "",
    name: "",
    color: "",
    breed: "",
    category: "", // calf, heifer, cow, bull, steer
    gender: "",
    dob: "",
    status: "",
    location: "",
    origin: "",
    sire: "",
    dam: "",
    daily_milk_avg: "" // litres/day
  });

  const [message, setMessage] = useState("");
  const [ageDisplay, setAgeDisplay] = useState("");
  const [ageMonths, setAgeMonths] = useState(null);

  // --- Compute age from DOB ---
  const computeAgeFromDob = (dob) => {
    if (!dob) return { years: 0, months: 0, totalMonths: 0, text: "" };
    const today = new Date();
    const b = new Date(dob);
    if (isNaN(b.getTime())) return { years: 0, months: 0, totalMonths: 0, text: "" };

    let years = today.getFullYear() - b.getFullYear();
    let months = today.getMonth() - b.getMonth();
    let days = today.getDate() - b.getDate();
    if (days < 0) months -= 1;
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalMonths = years * 12 + months;
    const text = `${years} year(s) ${months} month(s)`;
    return { years, months, totalMonths, text };
  };

  useEffect(() => {
    const { totalMonths, text } = computeAgeFromDob(form.dob);
    setAgeDisplay(text);
    setAgeMonths(totalMonths ?? null);
  }, [form.dob]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setMessage("");
  };

  // --- Map UI category -> backend cow type ---
  const mapCategoryToType = (category, dailyMilkAvg, status) => {
    const milkNum = Number(dailyMilkAvg);
    const stat = (status || "").toLowerCase();
    if (!category) return "unknown";

    const c = category.toLowerCase();
    if (c === "calf") return "calf";
    if (c === "heifer") return !isNaN(milkNum) && milkNum > 0 ? "milker" : "heifer";
    if (c === "cow") {
      if (!isNaN(milkNum) && milkNum > 0 && stat !== "dry") return "milker";
      if (stat === "dry") return "dry";
      return "dry";
    }
    if (c === "bull") return "bull";
    if (c === "steer") return "steer";
    return c;
  };

  // --- Status options by category ---
  const baseStatusOptions = {
    calf: ["healthy", "weaning"],
    heifer: ["healthy", "milker"],
    cow: ["milker", "dry"],
    bull: ["active"],
    steer: ["active"]
  };
  const getStatusOptions = (category) => {
    const opts = baseStatusOptions[category] || [];
    return [...opts, "sick", "dead"];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // --- Validation ---
    if (!form.tag_id) return setMessage("❌ Tag ID is required");
    if (!form.category) return setMessage("❌ Category is required");
    if (!form.gender) return setMessage("❌ Gender is required");
    if (form.daily_milk_avg !== "" && isNaN(Number(form.daily_milk_avg)))
      return setMessage("❌ Daily Milk Average must be a number");

    const ageInfo = computeAgeFromDob(form.dob);
    const computedType = mapCategoryToType(form.category, form.daily_milk_avg, form.status);

    const payload = {
      tag_id: form.tag_id,
      name: form.name || form.tag_id,
      color: form.color || "",
      breed: form.breed || "",
      category: form.category,
      type: computedType,
      gender: form.gender,
      dob: form.dob || null,
      age_months: ageInfo.totalMonths ?? null,
      status: form.status || "active",
      location: form.location || "",
      origin: form.origin || "",
      sire: form.sire || "",
      dam: form.dam || "",
      daily_milk_avg: form.daily_milk_avg === "" ? null : Number(form.daily_milk_avg),
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch("http://localhost:5000/api/cows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Cow registered successfully");
        setForm({
          tag_id: "", name: "", color: "", breed: "", category: "",
          gender: "", dob: "", status: "", location: "", origin: "",
          sire: "", dam: "", daily_milk_avg: ""
        });
        setAgeDisplay("");
        setAgeMonths(null);
      } else {
        setMessage("❌ " + (data.error || "Failed to save cow"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error");
    }
  };

  return (
    <div className="form-container mt-10" style={{ maxWidth: 920, margin: "0 auto" }}>
      <h2 className="heading">🐄 Register / Edit Cow</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded shadow">
        {/* Identification */}
        <input className="input" name="tag_id" value={form.tag_id} onChange={handleChange} placeholder="TAG ID" required />
        <input className="input" name="name" value={form.name} onChange={handleChange} placeholder="Name (optional)" />

        <input className="input" name="color" value={form.color} onChange={handleChange} placeholder="Color" />
        <input className="input" name="breed" value={form.breed} onChange={handleChange} placeholder="Breed" />

        {/* Category & Gender */}
        <select className="input" name="category" value={form.category} onChange={handleChange} required>
          <option value="">-- Select Category --</option>
          <option value="calf">Calf</option>
          <option value="heifer">Heifer</option>
          <option value="cow">Cow</option>
          <option value="bull">Bull</option>
          <option value="steer">Steer</option>
        </select>

        <select className="input" name="gender" value={form.gender} onChange={handleChange} required>
          <option value="">-- Select Gender --</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>

        {/* DOB & Status */}
        <input className="input" type="date" name="dob" value={form.dob} onChange={handleChange} />
        <select className="input" name="status" value={form.status} onChange={handleChange}>
          <option value="">-- Select Status --</option>
          {getStatusOptions(form.category).map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>

        {/* Location & Origin */}
        <input className="input" name="location" value={form.location} onChange={handleChange} placeholder="Location (Pen/Unit)" />
        <input className="input" name="origin" value={form.origin} onChange={handleChange} placeholder="Origin (Farm, Purchased, Imported)" />

        {/* Lineage */}
        <input className="input" name="sire" value={form.sire} onChange={handleChange} placeholder="Sire (Father Tag ID)" />
        <input className="input" name="dam" value={form.dam} onChange={handleChange} placeholder="Dam (Mother Tag ID)" />

        {/* Milk Production */}
        <input
          className="input"
          name="daily_milk_avg"
          value={form.daily_milk_avg}
          onChange={handleChange}
          type="number"
          min="0"
          step="0.1"
          placeholder="Daily Milk Avg (litres)"
        />

        {/* Submit & Info */}
        <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" className="btn-primary" style={{ padding: "10px 16px" }}>💾 Save Cow</button>
          <div style={{ marginLeft: "auto", fontSize: 14, color: "#444" }}>
            <div><strong>Computed type:</strong> {mapCategoryToType(form.category, form.daily_milk_avg, form.status)}</div>
            <div><strong>Age:</strong> {ageDisplay || "—"}</div>
            {ageMonths !== null && <div style={{ fontSize: 12, color: "#666" }}>({ageMonths} months)</div>}
          </div>
        </div>
      </form>

      {message && <p className="helper-text mt-3">{message}</p>}
    </div>
  );
};

export default CowForm;
