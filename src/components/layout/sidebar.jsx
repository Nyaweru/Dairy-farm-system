// src/components/layout/Sidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const Sidebar = () => {
  const location = useLocation();
  const [openHealth, setOpenHealth] = useState(false);

  const nav = [
    { path: "/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/cows", label: "Manage Cows", icon: "🐄" },
    { path: "/milk", label: "Milk Records", icon: "🥛" },
    { 
      label: "Health", 
      icon: "💉", 
      submenu: [
        { path: "/health/treatments", label: "Treatments", icon: "🏥" },
        { path: "/health/vaccinations", label: "Vaccinations", icon: "💉" },
        { path: "/health/healthchecks", label: "Health Checks", icon: "🔎" },
        { path: "/health/breeding", label: "Breeding & Birth Alerts", icon: "🐄" }
      ]
    },
    { path: "/feeding", label: "Feeding Records", icon: "🌾" },
{
    label:"Employees",
    icon: "👨‍🌾",
    submenu: [
     { path: "/employees/index", label: "Employees", icon: "👨‍🌾" }, 
     { path: "/employees/duties", label: "Duties", icon: "👨‍🌾" }, 
     { path: "/employees/perfomance", label: "Perfomance", icon: "👨‍🌾" }, 
    ]
},
    { path: "/notifications", label: "Notifications", icon: "🔔" },
    { path: "/reports", label: "Reports", icon: "📊" },
    { path: "/settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <aside
      style={{
        width: "230px",
        background: "linear-gradient(180deg, #1976d2, #0d47a1)",
        height: "100vh",
        color: "#fff",
        padding: "1.5rem 1rem",
        position: "fixed",
        top: 0,
        left: 0,
        display: "flex",
        flexDirection: "column",
        boxShadow: "2px 0 6px rgba(0,0,0,0.2)",
        zIndex: 1000,
      }}
    >
      <h2
        style={{
          marginBottom: "2rem",
          fontWeight: "700",
          fontSize: "1.3rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          color: "#fff",
        }}
      >
        🐮 Dairy App
      </h2>

      <nav style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {nav.map((item, i) => {
          // submenu (Health)
          if (item.submenu) {
            return (
              <div key={i}>
                <button
                  onClick={() => setOpenHealth(!openHealth)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "0.9rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: openHealth ? "rgba(255,255,255,0.15)" : "transparent",
                    fontWeight: "600",
                    color: "#fff",
                    fontSize: "1rem",
                    border: "none",
                    width: "100%",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "1.3rem" }}>{item.icon}</span>
                    {item.label}
                  </span>
                  <span>{openHealth ? "▲" : "▼"}</span>
                </button>

                {openHealth && (
                  <div style={{ marginLeft: "1.5rem", marginTop: "0.5rem" }}>
                    {item.submenu.map((sub, j) => {
                      const active = location.pathname === sub.path;
                      return (
                        <Link
                          key={j}
                          to={sub.path}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "0.6rem 1rem",
                            borderRadius: "8px",
                            backgroundColor: active ? "rgba(255,255,255,0.25)" : "transparent",
                            fontWeight: active ? "600" : "500",
                            color: "#fff",
                            textDecoration: "none",
                            fontSize: "0.9rem",
                            transition: "all 0.3s ease",
                          }}
                        >
                          <span>{sub.icon}</span>
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          // normal nav items
          const active = location.pathname === item.path;
          return (
            <Link
              key={i}
              to={item.path}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "0.9rem 1rem",
                borderRadius: "12px",
                backgroundColor: active ? "rgba(255,255,255,0.25)" : "transparent",
                fontWeight: active ? "600" : "500",
                color: "#fff",
                textDecoration: "none",
                fontSize: "1rem",
                width: "180px",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.15)")
              }
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.background = "transparent";
              }}
            >
              <span style={{ fontSize: "1.3rem" }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
