// src/components/layout/MainContent.jsx
import React from "react";

const MainContent = ({ children }) => {
  return (
    <div
      style={{
        marginLeft: "230px",   // same width as sidebar
        marginTop: "60px",     // same height as topbar
        padding: "2rem",
        minHeight: "calc(100vh - 60px)",

        backgroundColor: "#f5f7fa", // light gray app background
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default MainContent;
