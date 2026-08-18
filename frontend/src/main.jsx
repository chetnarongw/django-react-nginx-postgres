import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  const [health, setHealth] = useState("Checking backend...");

  useEffect(() => {
    fetch("/api/health/")
      .then((response) => response.json())
      .then((data) => setHealth(`${data.service} + ${data.database}: ${data.status}`))
      .catch(() => setHealth("Backend unavailable"));
  }, []);

  return (
    <main style={{fontFamily: "system-ui", maxWidth: 800, margin: "80px auto", padding: 24}}>
      <h1>Django + React + PostgreSQL</h1>
      <p>React frontend is running behind Nginx.</p>
      <p><strong>API health:</strong> {health}</p>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
