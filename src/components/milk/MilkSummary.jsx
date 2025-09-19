// src/components/milk/MilkSummary.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function MilkSummary() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch summary + records when date changes
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1️⃣ Summary (day, week, month totals)
        const summaryRes = await axios.get(
          `http://localhost:5000/api/milk-summary?date=${date}&range=month`
        );

        // 2️⃣ Daily records (all cows for that date)
        const recsRes = await axios.get(
          `http://localhost:5000/api/milk-records?date=${date}`
        );

        setSummary(summaryRes.data);
        setRecords(recsRes.data);
      } catch (err) {
        console.error("❌ Error fetching milk summary:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [date]);

  return (
    <div className="flex flex-col gap-6 h-full">
  {/* Milk Summary */}
  <div className="w-full bg-white rounded-xl shadow-md border border-gray-100 p-6 flex flex-col overflow-y-auto max-h-[500px]">
    <h3 className="text-lg font-semibold text-gray-800 mb-4">
      🥛 Milk Production Summary
    </h3>
    </div>
      {/* Date Picker */}
      <div className="mb-4">
        <label className="text-sm font-medium text-gray-600 mr-2">📅 Date:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border rounded-lg px-3 py-1 text-sm"
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <>
          {/* Totals (today, week, month) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <p className="text-sm text-gray-600">Today</p>
              <p className="text-2xl font-bold text-blue-700">
                {records.length > 0
                  ? records
                      .reduce((acc, r) => acc + Number(r.daily_total || 0), 0)
                      .toFixed(2)
                  : "0.00"}{" "}
                L
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-sm text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-green-700">
                {summary?.week_total
                  ? Number(summary.week_total).toFixed(2)
                  : "—"}{" "}
                L
              </p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg text-center">
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-yellow-700">
                {summary?.month_total
                  ? Number(summary.month_total).toFixed(2)
                  : "—"}{" "}
                L
              </p>
            </div>
          </div>

          {/* Per-cow breakdown */}
          <h4 className="text-md font-semibold text-gray-700 mb-2">
            🐄 Breakdown by Cow ({date})
          </h4>
          {records.length === 0 ? (
            <p className="text-gray-500 text-sm">No records for this date.</p>
          ) : (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-3 py-2 text-left">Cow ID</th>
                  <th className="px-3 py-2 text-center">Morning</th>
                  <th className="px-3 py-2 text-center">Noon</th>
                  <th className="px-3 py-2 text-center">Evening</th>
                  <th className="px-3 py-2 text-center">Total</th>
                  <th className="px-3 py-2 text-left">Milker</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-3 py-2">{r.cow_id}</td>
                    <td className="px-3 py-2 text-center">{r.morning}</td>
                    <td className="px-3 py-2 text-center">{r.noon}</td>
                    <td className="px-3 py-2 text-center">{r.evening}</td>
                    <td className="px-3 py-2 text-center font-semibold">
                      {r.daily_total}
                    </td>
                    <td className="px-3 py-2">{r.milker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
