import React, { useState, useEffect } from "react";
import axios from "axios";

export default function MilkCowCard({ record = {}, date, onSave = () => {} }) {
  const [cows, setCows] = useState([]);
  const [selectedCow, setSelectedCow] = useState(null);

  const [form, setForm] = useState({
    morning: record.morning ?? 0,
    noon: record.noon ?? 0,
    evening: record.evening ?? 0,
    milker: record.milker ?? "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // fetch cows from backend
    axios
      .get("http://localhost:5000/api/cows")
      .then((res) => setCows(res.data))
      .catch((err) => console.error("Error fetching cows:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  
  const dailyTotal =
    Number(form.morning || 0) +
    Number(form.noon || 0) +
    Number(form.evening || 0);
  const dailyAvg = dailyTotal / 3;

  const save = async () => {
  if (!selectedCow) {
    alert("⚠️ Please select a cow first!");
    return;
  }

  // Ensure date is valid (default: today in YYYY-MM-DD)
  const today = new Date();
  const formattedDate = date || today.toISOString().split("T")[0];

  const record = {
    cow_id: selectedCow.id,
    date: formattedDate,
    morning: Number(form.morning || 0),
    noon: Number(form.noon || 0),
    evening: Number(form.evening || 0),
    milker: form.milker || "",
  };

  console.log("📤 Sending milk record:", record);

  setSaving(true);
  try {
    const res = await axios.post(
      "http://localhost:5000/api/milk-records",
      record,
      { headers: { "Content-Type": "application/json" } }
    );

    console.log("✅ Saved:", res.data);
    alert(`✅ Milk record saved for cow ${record.cow_id} on ${record.date}`);
  } catch (err) {
    console.error("❌ Save failed:", err.response?.data || err.message);
    alert("❌ Failed to save record. Check console for details.");
  } finally {
    setSaving(false);
  }
};

 
   return (
  <div className="min-h-screen flex items-center justify-center bg-blue-200 p-10">
    <div className="w-full max-w-3xl flex flex-col bg-white rounded-3xl shadow-xl border border-blue-300 p-10">
      {/* Cow Selector */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4 text-blue-900">🥛 Milk Records</h2>

        <label className="block text-sm font-semibold text-gray-700 mb-2">
          🐄 Select Cow
        </label>
        <select
          value={selectedCow?.id || ""}
          onChange={(e) => {
            const cow = cows.find((c) => c.id === e.target.value);
            setSelectedCow(cow || null);
          }}
          className="w-full border rounded-xl px-4 py-3 text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="">-- Choose a cow --</option>
          {cows.map((cow) => (
            <option key={cow.id} value={cow.id}>
              {cow.name} ({cow.tag_id})
            </option>
          ))}
        </select>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        {[
          { label: "🌅 Morning (L)", name: "morning", value: form.morning },
          { label: "🌞 Noon (L)", name: "noon", value: form.noon },
          { label: "🌙 Evening (L)", name: "evening", value: form.evening },
          { label: "👨‍🌾 Milker", name: "milker", value: form.milker, placeholder: "Enter milker's name" },
        ].map((field, idx) => (
          <div key={idx} className="bg-gray-50 rounded-xl p-4 shadow-sm">
            <label className="block text-sm text-gray-600 font-medium mb-2">
              {field.label}
            </label>
            <input
              name={field.name}
              type={field.name === "milker" ? "text" : "number"}
              value={field.value}
              onChange={handleChange}
              placeholder={field.placeholder || ""}
              className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t pt-6">
        <div>
          <p className="text-sm text-gray-700">
            Daily total:{" "}
            <span className="font-semibold text-green-700">
              {dailyTotal.toFixed(2)} L
            </span>
          </p>
          <p className="text-xs text-gray-500">
            Avg: {dailyAvg.toFixed(2)} L
          </p>
        </div>
        <button
          onClick={save}
          className="px-6 py-3 bg-green-600 text-white text-sm font-medium rounded-xl shadow hover:bg-green-700 transition disabled:opacity-50"
          disabled={saving}
        >
          {saving ? "Saving..." : "💾 Save"}
        </button>
      </div>
    </div>
  </div>
);
}