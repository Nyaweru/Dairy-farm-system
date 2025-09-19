import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Reset = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/login"); // redirect immediately
  }, [navigate]);

  return null; // no UI
};

export default Reset;

