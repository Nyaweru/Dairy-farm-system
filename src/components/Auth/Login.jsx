import React from "react";
import { signInWithPopup } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth, db, googleProvider } from "../../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import "../../styles/auth.css";

const Login = () => {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Save to Firestore (create/update user record)
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email,
          name: user.displayName || "N/A",
          photo: user.photoURL || "",
          createdAt: serverTimestamp(),
        },
        { merge: true } // ensures existing data isn’t overwritten
      );

      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Google sign-in failed");
    }
  };

  return (
    <div className="form-container mt-10">
      <h1 className="heading" style={{ fontSize: "1.8rem" }}>DAIRY FARMING APP</h1>
      <h2 className="heading" style={{ fontSize: "1.2rem", marginBottom: "1.5rem" }}>Sign In</h2>

      <button
        onClick={handleGoogleLogin}
        className="btn-primary"
        style={{ background: "#4285F4", marginTop: "1rem" }}
      >
        Sign in with Google
      </button>
    </div>
  );
};

export default Login;

