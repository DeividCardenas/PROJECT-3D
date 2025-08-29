import React from "react";
import Lab3Ajedrez from "../components/Lab3_ajedrez";

export default function Laboratorio3() {
  return (
    <div style={{ height: "100vh", background: "#0f1116" }}>
      <header style={{ position: "absolute", zIndex: 5, padding: 12, color: "white" }}>
        <h2 style={{ margin: 0 }}>Laboratorio 3 — Ajedrez de Cristal (luces por pieza)</h2>
      </header>
      <Lab3Ajedrez />
    </div>
  );
}
