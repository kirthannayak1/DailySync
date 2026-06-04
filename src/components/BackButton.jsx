import { useNavigate } from "react-router-dom";

export default function BackButton() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)}
      style={{
        background: "#06b6d4",
        marginBottom: "10px"
      }}
    >
      ← Back
    </button>
  );
}