// src/components/layout/Layout.jsx
import React from "react";
import Topbar from "./topbar";
import Sidebar from "./sidebar";

const Layout = ({ children }) => {
  return (
    <div style={{ display: "flex" }}>
      {/* Sidebar */}
      <Sidebar />

      <div style={{ flex: 1, marginLeft: "220px" }}>
        {/* Topbar */}
        <Topbar />

        {/* Main content */}
        <main style={{ padding: "1.5rem", marginTop: "60px", background: "#f5f7fa", minHeight: "100vh" }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
