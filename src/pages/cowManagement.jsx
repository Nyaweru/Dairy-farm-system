// src/pages/cowManagement.jsx
// src/pages/cowManagement.jsx
import React, { useState, useEffect } from "react";
import CowForm from "../components/cows/cowForm";
import CowList from "../components/cows/cowList";
import CowDetails from "../components/cows/cowDetails"; // ✅ import details component

const CowManagement = () => {
  const [cows, setCows] = useState([]);
  const [selectedCow, setSelectedCow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [, setError] = useState("");

  const fetchCows = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/cows");
      const data = await res.json();
      if (res.ok) {
        setCows(data);

        // ✅ if a cow is already selected, refresh its details
        if (selectedCow) {
          const updated = data.find((c) => c.tag_id === selectedCow.tag_id);
          if (updated) setSelectedCow(updated);
        }
      } else {
        setError(data.error || "Error loading cows");
      }
    } catch (err) {
      setError("Failed to load cows");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCows();
  }, []);

  // photo upload logic still lives here, passed into CowDetails
  const handlePhotoUpload = async (file) => {
    if (!selectedCow) return;
    setUploading(true);
    const tag = selectedCow.tag_id;
    try {
      const formData = new FormData();
      formData.append("photo", file);

      const res = await fetch(`http://localhost:5000/api/cows/${tag}/photo`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        await fetchCows(); // ✅ refresh after upload
        const updated = await res.json().catch(() => null);
        if (updated && updated.photo) {
          setSelectedCow((prev) => ({ ...prev, photo: updated.photo }));
        }
      } else {
        console.warn("Photo upload endpoint failed; trying fallback PUT with base64.");
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64 = e.target.result;
          try {
            const putRes = await fetch(`http://localhost:5000/api/cows/${tag}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...selectedCow, photo: base64 }),
            });
            if (putRes.ok) {
              await fetchCows(); // ✅ refresh after fallback upload
            }
          } catch (err) {
            alert("Photo upload failed");
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      alert("Photo upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFromDetails = async (tag) => {
    if (!window.confirm(`Delete ${tag}?`)) return;
    try {
      const res = await fetch(`http://localhost:5000/api/cows/${tag}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      alert(data.message || "Deleted");
      setSelectedCow(null);
      await fetchCows(); // ✅ refresh after delete
    } catch (err) {
      alert("Delete failed");
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 2fr",
        gap: "1.5rem",
        padding: "1.5rem",
        height: "calc(100vh - 70px)",
      }}
    >
      {/* Left column - form */}
      <div
        style={{
          background: "#fff",
          padding: "1rem",
          borderRadius: "10px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          overflowY: "auto",
        }}
      >
        <h2 style={{ marginBottom: "1rem", fontSize: "1.3rem" }}>➕ Register New Cow</h2>
        <CowForm onSaved={fetchCows} />
      </div>

      {/* Right column - list and details */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
          background: "#f9f9f9",
          borderRadius: "10px",
          padding: "1rem",
        }}
      >
        {/* Cow List */}
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "1rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            overflowY: "auto",
            maxHeight: "calc(100vh - 120px)",
          }}
        >
          <h3 style={{ marginBottom: "1rem", fontSize: "1.2rem" }}>🐄 Cow List</h3>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <CowList
              cows={cows}
              onSelectCow={setSelectedCow}
              refreshCows={fetchCows}
            />
          )}
        </div>

        {/* ✅ Cow Details on the right */}
        <CowDetails
          cow={selectedCow}
          uploading={uploading}
          onPhotoUpload={handlePhotoUpload}
          onDelete={handleDeleteFromDetails}
          onRefresh={fetchCows}
        />
      </div>
    </div>
  );
};

export default CowManagement;
