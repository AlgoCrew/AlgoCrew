"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";

/* Rotation/parallax limits. Small on purpose — the crystal sits *behind*
   the headline, so it has to read as atmosphere, never as a moving
   background that fights the type for attention. */
const PARALLAX_X = 0.26; // pointer.y -> rotation.x
const PARALLAX_Z = 0.1; // pointer.x -> rotation.z
const DRIFT_X = 0.34; // pointer.x -> position.x
const SPIN = 0.11; // rad/sec idle spin
const BOB = 0.13; // vertical float amplitude

type Props = {
  /** prefers-reduced-motion: hold the crystal in its rest pose. */
  still?: boolean;
};

export function HeroCrystal({ still = false }: Props) {
  const group = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const satellites = useRef<THREE.Group>(null);

  /* The transmission buffer is cleared to page-black before the rest of the
     scene renders into it, so the glass refracts brand-tinted depth rather
     than the transparent canvas (which would read as empty grey). */
  const backdrop = useMemo(() => new THREE.Color("#080e1c"), []);

  useFrame((state, delta) => {
    if (still || !group.current) return;

    const t = state.clock.elapsedTime;
    const { x: px, y: py } = state.pointer;
    const g = group.current;

    // Idle spin lives on the crystal itself so parallax on the group stays clean.
    if (crystal.current) {
      crystal.current.rotation.y += delta * SPIN;
      crystal.current.rotation.x += delta * SPIN * 0.32;
    }

    // Counter-rotating satellites — reads as orbit, not as one rigid object.
    if (satellites.current) {
      satellites.current.rotation.y -= delta * SPIN * 0.75;
    }

    if (core.current) {
      core.current.rotation.y -= delta * 0.4;
      core.current.rotation.z += delta * 0.22;
    }

    // Damped so a fast cursor flick eases in instead of snapping.
    const k = 1 - Math.pow(0.0015, delta);
    g.rotation.x += (py * PARALLAX_X - g.rotation.x) * k;
    g.rotation.z += (-px * PARALLAX_Z - g.rotation.z) * k;
    g.position.x += (px * DRIFT_X - g.position.x) * k;
    g.position.y = Math.sin(t * 0.5) * BOB;
  });

  return (
    <>
      {/* Key + fill. The environment does most of the work; these two just
          keep the facet edges from going flat when the env map is dim. */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />

      <group ref={group} scale={0.78}>
        {/* Refracted core — magnified and split by the glass around it. */}
        <mesh ref={core} scale={0.42}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#22d4ee" toneMapped={false} />
        </mesh>

        <mesh ref={crystal} scale={[0.92, 1.5, 0.92]}>
          <icosahedronGeometry args={[1.55, 0]} />
          <MeshTransmissionMaterial
            /* samples/resolution are the two knobs that cost real frames;
               this pair holds 60fps on integrated GPUs at 1.75 DPR. */
            samples={6}
            resolution={256}
            transmission={1}
            thickness={1.6}
            roughness={0.05}
            ior={1.62}
            chromaticAberration={0.24}
            anisotropicBlur={0.1}
            distortion={0.14}
            distortionScale={0.3}
            temporalDistortion={0.08}
            clearcoat={1}
            clearcoatRoughness={0.05}
            attenuationDistance={2.4}
            attenuationColor="#9fe8ff"
            color="#dff6ff"
            background={backdrop}
          />
        </mesh>

        {/* Polished metal shards catching the cyan/violet lightformers. */}
        <group ref={satellites}>
          <mesh position={[2.5, 0.9, -0.6]} rotation={[0.4, 0.8, 0.2]} scale={0.3}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#8aa4c8" metalness={1} roughness={0.16} />
          </mesh>
          <mesh position={[-2.7, -1.1, -0.4]} rotation={[1.1, 0.3, 0.6]} scale={0.22}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#8aa4c8" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[1.9, -1.7, 0.5]} rotation={[0.2, 1.4, 0.9]} scale={0.16}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#a8c4e0" metalness={1} roughness={0.24} />
          </mesh>
        </group>
      </group>

      {/* Baked once (frames={1}) — a static env map is all the refraction
          needs, and it keeps the per-frame cost to the transmission pass. */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          position={[0, 5, -3]}
          scale={[12, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={5.2}
          color="#06c8e8"
          position={[-6, 1.5, -1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[10, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#7c3aed"
          position={[6, -1.5, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[10, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={3}
          color="#2563eb"
          position={[0, -4, 2]}
          scale={6}
        />
      </Environment>
    </>
  );
}
