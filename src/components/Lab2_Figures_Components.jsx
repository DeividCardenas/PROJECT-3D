import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Reflector } from "@react-three/drei";
import * as THREE from "three";

/**
 * Lab3_ajedrez.jsx
 * Tablero 8x8 + 10 piezas blancas y 10 negras (2 filas x 5)
 * Cada pieza tiene su propia luz (azul para blancas, roja para negras)
 * Piezas están hechas con MeshPhysicalMaterial (transmission) y attenuationColor
 * Canvas usa physicallyCorrectLights para mejores resultados.
 */

/* Tablero clásico 8x8 */
function ChessBoard({ squareSize = 1.5 }) {
  const squares = [];
  const offset = (8 * squareSize) / 2 - squareSize / 2;

  for (let x = 0; x < 8; x++) {
    for (let z = 0; z < 8; z++) {
      const isDark = (x + z) % 2 === 0;
      squares.push(
        <mesh
          key={`sq-${x}-${z}`}
          position={[x * squareSize - offset, 0, z * squareSize - offset]}
          receiveShadow
        >
          <boxGeometry args={[squareSize, 0.1, squareSize]} />
          <meshStandardMaterial
            color={isDark ? "#0e1118" : "#e8e8e8"}
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
      );
    }
  }

  // opcional: borde fino
  return (
    <group>
      {squares}
      {/* borde del tablero */}
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[8 * squareSize + 0.4, 0.08, 8 * squareSize + 0.4]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
}

/* Pequeña esfera emissiva para visualizar la fuente de luz (halo) */
function GlowDot({ pos, color = "#00cfff", size = 0.25, intensity = 0.9 }) {
  return (
    <mesh position={pos} renderOrder={999}>
      <sphereGeometry args={[size, 12, 12]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/* Pieza de ajedrez cristal (sin animación) */
function ChessPiece({ position = [0, 0.55, 0], baseColor = "#ffffff", glowColor = "#00cfff" }) {
  // posición: center of cylinder. Para h=1 -> base queda en 0.05 (sobre tablero)
  const [x, y, z] = position;
  // Light placement: dentro de la pieza, un poco por debajo del centro para iluminar internamente
  const lightY = y - 0.05; // ligeramente más baja que el centro para que la luz llene la pieza desde el interior

  return (
    <group>
      {/* Fuente de luz localizada dentro / bajo el cuerpo de la pieza */}
      <pointLight
        position={[x, lightY, z]}
        color={glowColor}
        intensity={10}       // intensidad alta para que sea notoria
        distance={3.6}      // radio de influencia
        decay={2}
        castShadow={false}
      />

      {/* Halo visible (para que se note la fuente) */}
      <GlowDot pos={[x, lightY - 0.08, z]} color={glowColor} size={0.26} />

      {/* Pieza */}
      <mesh position={[x, y, z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.37, 0.45, 1.0, 64]} />
        <meshPhysicalMaterial
          color={baseColor}
          roughness={0.02}
          metalness={0.0}
          transmission={0.98}           // aspecto vítreo
          thickness={1.6}               // profundidad del cristal
          ior={1.55}                    // índice refracción glass-like
          attenuationDistance={0.8}     // distancia a la que la luz se atenúa dentro
          attenuationColor={glowColor}  // color que se absorberá en el interior
          clearcoat={1}
          clearcoatRoughness={0.0}
          reflectivity={0.8}
        />
      </mesh>
    </group>
  );
}

/* Main scene component */
export default function Lab3Ajedrez() {
  const squareSize = 1.5;
  const offset = (8 * squareSize) / 2 - squareSize / 2;
  const pieceY = 0.55; // centro de la pieza (para que base apoye sobre la casilla, cuya altura es 0.05)

  const positionsWhite = [];
  const positionsBlack = [];

  // dos filas por lado (2*5 = 10 por color)
  for (let i = 0; i < 5; i++) {
    // filas frontales (blancas)
    positionsWhite.push([-offset + i * squareSize, pieceY, -offset]); // fila cercana
    positionsWhite.push([-offset + i * squareSize, pieceY, -offset + squareSize]); // fila siguiente

    // filas traseras (negras)
    positionsBlack.push([-offset + i * squareSize, pieceY, offset - squareSize]); // fila cercana al otro lado
    positionsBlack.push([-offset + i * squareSize, pieceY, offset]); // fila más cercana al borde
  }

  return (
    <Canvas
      shadows
      camera={{ position: [8, 9, 9.5], fov: 50 }}
      gl={{ antialias: true, physicallyCorrectLights: true }}
    >
      <color attach="background" args={["#0f1014"]} />
      <Suspense fallback={null}>
        {/* Ambiente y HDRI */}
        <ambientLight intensity={0.12} />
        <Environment preset="studio" />

        {/* Luz superior suave para contornos */}
        <directionalLight position={[8, 12, 6]} intensity={0.55} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />

        {/* Tablero */}
        <ChessBoard squareSize={squareSize} />

        {/* Piezas blancas (captan luz azul) */}
        {positionsWhite.map((pos, i) => (
          <ChessPiece
            key={`w-${i}`}
            position={pos}
            baseColor={"#ffffff"}
            glowColor={"#00cfff"} /* azul celeste */
          />
        ))}

        {/* Piezas negras (captan luz roja) */}
        {positionsBlack.map((pos, i) => (
          <ChessPiece
            key={`b-${i}`}
            position={pos}
            baseColor={"#0b0b0b"}
            glowColor={"#ff2b2b"} /* rojo */
          />
        ))}

        {/* Reflector: un espejo grande para realzar reflejos (opcional) */}
        <Reflector
          resolution={1024}
          args={[8 * squareSize, 8 * squareSize]}
          mirror={0.9}
          mixStrength={0.6}
          blur={[300, 50]}
          position={[0, -0.001, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          {(Material, props) => (
            <meshPhysicalMaterial
              {...props}
              color={"#0b0d12"}
              roughness={0.25}
              metalness={0.5}
            />
          )}
        </Reflector>

        <OrbitControls enablePan enableRotate enableZoom maxPolarAngle={Math.PI - 0.12} />
      </Suspense>
    </Canvas>
  );
}
