"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float } from "@react-three/drei";
import type * as THREE from "three";

function PrecisionCouplingAssembly() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
      groupRef.current.rotation.x = Math.sin(Date.now() * 0.0005) * 0.15;
    }
  });

  const boltAngles = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.35}>
      <group ref={groupRef}>
        {/* Outer machined steel flange */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.65, 1.65, 0.34, 48]} />
          <meshStandardMaterial color="#BFC8D2" metalness={0.88} roughness={0.22} />
        </mesh>

        {/* Central hub cylinder */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.82, 0.92, 0.85, 36]} />
          <meshStandardMaterial color="#8A97A6" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* Copper-bronze precision bushing ring */}
        <mesh position={[0, 0.88, 0]}>
          <torusGeometry args={[0.58, 0.12, 24, 48]} />
          <meshStandardMaterial color="#F28C28" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Lower shaft sleeve */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 0.72, 32]} />
          <meshStandardMaterial color="#123C63" metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Perimeter precision fasteners */}
        {boltAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.28, 0.22, Math.sin(angle) * 1.28]}
          >
            <cylinderGeometry args={[0.1, 0.1, 0.16, 6]} />
            <meshStandardMaterial color="#E4E9EF" metalness={0.95} roughness={0.15} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export function IndustrialGearCanvas() {
  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-silver/15 bg-gradient-to-br from-navy-deep via-navy to-steel/40 shadow-2xl sm:h-[420px]">
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2">
        <span className="tech-badge">INTERACTIVE 3D MODEL • DRAG TO INSPECT</span>
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 z-10 font-mono text-[10px] uppercase tracking-widest text-silver/60">
        Illustrative Engineering Geometry
      </div>
      <Canvas camera={{ position: [0, 2.2, 4.6], fov: 40 }} dpr={[1, 2]}>
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 8, 5]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[-5, -3, -4]} intensity={1.1} color="#F28C28" />
        <PrecisionCouplingAssembly />
        <Environment preset="city" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}
