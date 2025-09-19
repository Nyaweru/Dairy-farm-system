// src/components/Auth/Register.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/login"); // redirect immediately
  }, [navigate]);

  return null; // no UI
};

export default Register;
