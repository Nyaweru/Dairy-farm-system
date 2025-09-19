// src/components/milk/MilkChart.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  CartesianGrid,
  Legend,
} from "recharts";

export default function MilkChart({ apiBase = "http://localhost:5000/api" }) {
  const [data, setData] = useState([]);
  const [range, setRange] = useState("month_series"); // default monthly
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      let res;
      if (range === "month_series") {
        res = await axios.get(`${apiBase}/milk-summary`, {
          params: { range: "month_series", months: 12 },
        });
        // [{ month: "2025-01", total: 123 }]
        setData(res.data || []);
      } else {
        res = await axios.get(`${apiBase}/milk-summary`, {
          params: { range },
        });
        // { total, by_cow: { cow1: 10, cow2: 20 }, ... }
        const raw = res.data;
        if (raw.by_cow) {
          const byCowArr = Object.entries(raw.by_cow).map(([cow, total]) => ({
            cow,
            total,
          }));
          setData(byCowArr);
        } else {
          setData([]);
        }
      }
    } catch (err) {
      console.error("❌ Error fetching chart data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [range]);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "8px",
        padding: "1rem",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
        width: "100%",
        marginTop: "1rem",
        height: "450px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "1rem",
        }}
      >
        <h3 style={{ fontWeight: "600" }}>📊 Milk Production</h3>

        {/* Toggle buttons */}
        <div className="space-x-2">
          <button
            onClick={() => setRange("day")}
            className={`px-3 py-1 rounded ${
              range === "day" ? "bg-indigo-600 text-white" : "bg-gray-100"
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setRange("week")}
            className={`px-3 py-1 rounded ${
              range === "week" ? "bg-indigo-600 text-white" : "bg-gray-100"
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setRange("month")}
            className={`px-3 py-1 rounded ${
              range === "month" ? "bg-indigo-600 text-white" : "bg-gray-100"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setRange("month_series")}
            className={`px-3 py-1 rounded ${
              range === "month_series"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100"
            }`}
          >
            12-Month Trend
          </button>
        </div>
      </div>

      {loading ? (
        <p>⏳ Loading chart...</p>
      ) : !data.length ? (
        <p>No chart data available.</p>
      ) : (
        <ResponsiveContainer width="100%" height="90%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={range === "month_series" ? "month" : "cow"} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="total"
              fill="#4f46e5"
              radius={[4, 4, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
