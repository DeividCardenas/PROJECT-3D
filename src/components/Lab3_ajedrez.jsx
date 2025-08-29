import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three";

// Componente del tablero de ajedrez con colores alternos
function ChessBoard() {
  const squares = [];
  const size = 1.5; // Tamaño de cada casilla
  const offset = (8 * size) / 2 - size / 2; // Centramos el tablero

  for (let x = 0; x < 8; x++) {
    for (let z = 0; z < 8; z++) {
      const isDark = (x + z) % 2 === 0;
      squares.push(
        <mesh
          key={`square-${x}-${z}`}
          position={[x * size - offset, 0, z * size - offset]}
          receiveShadow
        >
          <boxGeometry args={[size, 0.1, size]} />
          <meshStandardMaterial
            color={isDark ? "#0e1118" : "#d3d3d3"}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
      );
    }
  }

  return <group>{squares}</group>;
}

// Componente de ficha con material de cristal
function ChessPiece({ position, color }) {
  return (
    <mesh position={position} castShadow>
      <cylinderGeometry args={[0.4, 0.5, 1, 64]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0}
        metalness={0}
        transmission={1} // Transparente como cristal
        thickness={2}
        ior={1.5}
        clearcoat={1}
        clearcoatRoughness={0}
      />
    </mesh>
  );
}

export default function Lab3Ajedrez() {
  const size = 1.5;
  const offset = (8 * size) / 2 - size / 2;

  // Posiciones de las piezas
  const positionsWhite = [];
  const positionsBlack = [];

  // Dos filas para blancas (frente)
  for (let i = 0; i < 8; i++) {
    positionsWhite.push([-offset + i * size, 0.5, -offset]); // fila 1
    positionsWhite.push([-offset + i * size, 0.5, -offset + size]); // fila 2
  }

  // Dos filas para negras (atrás)
  for (let i = 0; i < 8; i++) {
    positionsBlack.push([-offset + i * size, 0.5, offset - size]); // fila 1
    positionsBlack.push([-offset + i * size, 0.5, offset]); // fila 2
  }

  return (
    <Canvas shadows camera={{ position: [7, 8, 10], fov: 45 }}>
      {/* Fondo elegante */}
      <color attach="background" args={["#141820"]} />

      <Suspense fallback={null}>

        {/* Luz ambiental suave */}
        <ambientLight intensity={0.3} />

        {/* Luz superior blanca */}
        <directionalLight
          position={[5, 10, 5]}
          intensity={0.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />

        {/* Reflejos HDRI */}
        <Environment preset="sunset" />

        {/* Tablero */}
        <ChessBoard />

        {/* Piezas blancas */}
        {positionsWhite.map((pos, idx) => (
          <ChessPiece key={`white-${idx}`} position={pos} color="#ffffff" />
        ))}

        {/* Piezas negras */}
        {positionsBlack.map((pos, idx) => (
          <ChessPiece key={`black-${idx}`} position={pos} color="#000000" />
        ))}

        <OrbitControls enableZoom enablePan enableRotate />
      </Suspense>
    </Canvas>
  );
}
