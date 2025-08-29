// src/pages/Laboratorio2.jsx
import React from "react";
import FiguresShowcase from "../components/Lab2_Figures_Components";

export default function Laboratorio2() {
  return (
    <div style={{ height: "100vh", background: "#05060a" }}>
      <header
        style={{
          position: "absolute",
          zIndex: 5,
          padding: 12,
          color: "white",
          width: "100%",
          textAlign: "center",
          fontFamily: "sans-serif",
          fontSize: "18px",
        }}
      >
        <h2 style={{ margin: 0 }}>
          Laboratorio 2 — Figuras Avanzadas Animadas
        </h2>
      </header>
      {/* Renderizamos el showcase con las 4 figuras */}
      <FiguresShowcase />
    </div>
  );
}
