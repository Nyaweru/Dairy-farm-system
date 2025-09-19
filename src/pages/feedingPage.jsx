import React, { useState, useEffect } from "react";

export default function FeedingPage() {
  /* Button styles */
  const btnBlue = { padding: "8px 12px", borderRadius: 6, border: "none", background: "#1e90ff", color: "#fff", cursor: "pointer" };
  const btnGreen = { padding: "8px 12px", borderRadius: 6, border: "none", background: "#2e8b57", color: "#fff", cursor: "pointer" };
  const btnDelete = { background: "#f44336", color: "#fff", border: "none", padding: "6px 10px", borderRadius: 6, cursor: "pointer" };

  /* Table styles */
  const thStyle = { textAlign: "left", padding: "10px 12px", fontSize: 13, color: "#333" };
  const tdStyle = { padding: "10px 12px", verticalAlign: "top", fontSize: 14 };

  // ✅ All states must be inside the component
  const [feedingRecords, setFeedingRecords] = useState([]);
  const [forecast, setForecast] = useState({});
  const [loading, setLoading] = useState(true);

  // ✅ Hooks inside the component
  useEffect(() => {
    fetch("http://localhost:5000/api/feeding")
      .then((res) => res.json())
      .then((data) => {
        setFeedingRecords(data.records);
        setForecast(data.forecast);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching feeding records:", err);
        setLoading(false);
      });
  }, []);

  // ✅ Delete feeding record
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this feeding record?")) {
      fetch(`http://localhost:5000/api/feeding/${id}`, { method: "DELETE" })
        .then((res) => res.json())
        .then(() => {
          setFeedingRecords((prev) => prev.filter((rec) => rec.id !== id));
        })
        .catch((err) => console.error("Error deleting record:", err));
    }
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6 text-green-700">🐄 Feeding Management</h1>

      {/* Rules Section */}
      <div className="w-full max-w-5xl bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-green-600">📖 Feeding Rules</h2>
        <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
          <li>Dairy meal for milkers: (Production - 7) / 2</li>
          <li>Calves 1st month: 6L milk/day (3 feeds)</li>
          <li>2nd month: 4L milk/day (2 feeds) + calf meal + 1L water</li>
          <li>3rd month: 2L milk/day + hay + 2kg calf meal</li>
          <li>Above 3 months until insemination: 4kg calf meal + hay</li>
          <li>Dry cow: 200g dry cow salt + silage</li>
          <li>Steaming (last month): hay + silage + 4kg dairy meal</li>
          <li>Salt intake: 250g daily for milkers, 100g for calves</li>
        </ul>
      </div>

      {/* Feeding Records Table */}
      <div className="w-full max-w-5xl bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-green-600">📋 Feeding Records</h2>
        {loading ? (
          <p className="text-gray-500">Loading feeding records...</p>
        ) : (
          <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-green-600 text-white">
              <tr>
                <th style={thStyle}>Cow</th>
                <th style={thStyle}>Type</th>
                <th style={thStyle}>Age (months)</th>
                <th style={thStyle}>Milk Avg (L/day)</th>
                <th style={thStyle}>Feed Plan</th>
                <th style={thStyle}>Date</th>
                <th style={{ ...thStyle, textAlign: "center" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {feedingRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" style={tdStyle} className="text-center text-gray-500 italic">
                    No feeding records available
                  </td>
                </tr>
              ) : (
                feedingRecords.map((rec) => (
                  <tr key={rec.id} className="border-t hover:bg-gray-50 transition">
                    <td style={tdStyle}>{rec.cow_name}</td>
                    <td style={tdStyle}>{rec.type}</td>
                    <td style={tdStyle}>{rec.age_months}</td>
                    <td style={tdStyle}>{rec.milk_avg}</td>
                    <td style={tdStyle}>{rec.feed_plan}</td>
                    <td style={tdStyle}>{new Date(rec.date).toLocaleDateString()}</td>
                    <td style={{ ...tdStyle, textAlign: "center" }}>
                      <button
                        onClick={() => handleDelete(rec.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Stock Forecast */}
      <div className="w-full max-w-5xl bg-yellow-50 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4 text-yellow-700">📊 Feed Stock Forecast</h2>
        {forecast && Object.keys(forecast).length > 0 ? (
          <ul className="list-disc list-inside text-gray-700 text-sm space-y-1">
            <li>Dairy Meal (per week): {forecast.dairyMeal} kg</li>
            <li>Calf Meal (per week): {forecast.calfMeal} kg</li>
            <li>Silage (per week): {forecast.silage} kg</li>
            <li>Salt (per week): {forecast.salt} g</li>
          </ul>
        ) : (
          <p className="text-gray-500 italic">No forecast data available</p>
        )}
      </div>
    </div>
  );
}
