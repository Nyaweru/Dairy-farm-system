import React from "react";
import { useNavigate } from "react-router-dom";



const Dashboard = () => {
  const navigate = useNavigate();

  // Define farm activities
  const activities = [
    {
      title: "Manage Cows",
      icon: "🐄",
      description: "Track and manage all your cows with detailed profiles.",
      path: "/cows",
      color: "#4caf50",
    },
    {
      title: "Milk Records",
      icon: "🥛",
      description: "Log daily milk production and monitor trends.",
      path: "/milk",
      color: "#2196f3",
    },
    {
      title: "Health Logs",
      icon: "💉",
      description: "Record treatments, vaccinations, and health checks.",
      path: "/health",
      color: "#f44336",
    },
    {
      title: "Feeding Records",
      icon: "🌾",
      description: "Monitor feeding schedules and nutrition plans.",
      path: "/feeding",
      color: "#8bc34a",
    },
    {
      title: "Employees",
      icon: "👩‍🌾",
      description: "Manage farm workers, roles, and assignments.",
      path: "/employees",
      color: "#9c27b0",
    },
    {
      title: "Reports",
      icon: "📊",
      description: "Generate farm performance reports and analytics.",
      path: "/reports",
      color: "#ff9800",
    },
    {
      title: "Notifications",
      icon: "🔔",
      description: "Get alerts for tasks like vaccinations and calving.",
      path: "/notifications",
      color: "#ff5722",
    },
    {
      title: "Settings",
      icon: "⚙️",
      description: "Customize app preferences and farm configurations.",
      path: "/settings",
      color: "#607d8b",
    },
  ];

  return (
    <div style={{ padding: "2rem" }}>
      <h2
        style={{
          fontSize: "1.8rem",
          marginBottom: "1.5rem",
          fontWeight: "600",
        }}
      >
        📋 Farm Dashboard
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {activities.map((activity, i) => (
          <div
            key={i}
            onClick={() => navigate(activity.path)}
            style={{
              perspective: "1000px",
              cursor: "pointer",
            }}
          >
            <div
              className="card"
              style={{
                position: "relative",
                width: "100%",
                height: "200px",
                transformStyle: "preserve-3d",
                transition: "transform 0.6s",
              }}
            >
              {/* Front side */}
              <div
                className="card-front"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  background: activity.color,
                  color: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "12px",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                  backfaceVisibility: "hidden",
                  fontSize: "1.2rem",
                  fontWeight: "600",
                }}
              >
                <span style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                  {activity.icon}
                </span>
                {activity.title}
              </div>

              {/* Back side */}
              <div
                className="card-back"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  background: "#fff",
                  color: "#333",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "12px",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  padding: "1rem",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: "0.95rem" }}>{activity.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Card hover effect */}
      <style>{`
        .card:hover {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
