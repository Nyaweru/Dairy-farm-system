// src/components/layout/Topbar.jsx
import React from "react";
import { auth } from "../../firebase";
import { useNavigate } from "react-router-dom";

const Topbar = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = () => {
    auth.signOut().then(() => navigate("/"));
  };

  return (
    <header
      style={{
 height: "60px",
        background: "linear-gradient(90deg, #1976d2, #0d47a1)",
        color: "#fff",
        padding: "0 2rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",

        // ✅ this makes it sit at the very top, from the sidebar to right edge
        position: "fixed",
        top: 1,
        left: "180px", // match your Sidebar width
        width: "calc(100% - 230px)",
        zIndex: 1000,
      }}
    >
      {/* Logo / Title */}
      <h2 style={{ fontWeight: "600", letterSpacing: "0.5px", left:"100px" }}>
        
      </h2>

      {/* User Profile & Logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "0rem" }}>
        {user?.photoURL && (
          <img
            src={user.photoURL}
            alt="profile"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #fff",
              boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
            }}
          />
        )}
        <span style={{ fontSize: "0.95rem", fontWeight: "500" }}>
          {user?.email}
        </span>
        <button
          onClick={handleLogout}
          style={{
            padding: "8px 16px",
            background: "#e53935",
            border: "none",
            color: "#fff",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: "500",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#c62828")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#e53935")}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;

