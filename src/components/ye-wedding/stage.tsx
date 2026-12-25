"use client";

import { RoundedBox, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { type Mesh, Object3D, Vector2 } from "three";
import { atmosphere, drape, lens, vertex } from "./lighting";

function ring(count: number, radius: number, offset: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = offset + (i * Math.PI * 2) / count;
    return new Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(radius);
  });
}

const lamps = [...ring(12, 1, -0.15), ...ring(8, 0.57, 0.03)];

// Size the table independently of the light, so the camera can crop its
// ends on narrow screens without shrinking the pool beneath the links.
function Table({ pool }: { pool: number }) {
  const { width, height } = useThree((state) => state.size);
  const length = Math.max(width * 0.91, pool * 3.6);
  const target = useMemo(() => new Object3D(), []);
  return (
    <group position-y={-height * 0.15} rotation-x={0.12}>
      <primitive object={target} />
      {/* A diffuse source at the base of the beam lets the light fall off
          with distance across the tabletop, without a visible cone edge. */}
      <pointLight
        position={[0, pool * 0.32, 0]}
        color="#fff4e6"
        intensity={pool ** 2 * 0.21}
      />
      <spotLight
        target={target}
        position={[0, length * 0.6, length * 0.37]}
        color="#ffe4cc"
        intensity={length ** 2 * 0.09}
        angle={0.72}
        penumbra={1}
      />
      <RoundedBox
        args={[length, pool * 0.027, pool * 0.42]}
        radius={pool * 0.008}
        smoothness={3}
        position-y={-pool * 0.0135}
      >
        <meshStandardMaterial color="#a49b90" roughness={0.93} />
      </RoundedBox>
      <mesh position={[0, -pool * 0.2, pool * 0.201]}>
        <planeGeometry args={[length, pool * 0.36]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={drape}
          uniforms={{ aspect: { value: length / pool } }}
        />
      </mesh>
    </group>
  );
}

function SetDesign() {
  // Model attribution and license are in /models/credits.txt.
  const { nodes } = useGLTF("/models/low_poly_wash_moving_head.glb");
  const shell = nodes.Cylinder018_Black_Plastic_0 as Mesh;
  const leds = nodes.Cylinder018_Hero_Wash_0 as Mesh;
  const { width, height } = useThree((state) => state.size);
  // In the reference, the rig fills the top 12% and the table sits at 65%.
  const radius = Math.min(width * 0.19, height * 0.0515);
  const center = height * 0.063;
  const pool = Math.min(width * 0.52, Math.max(156, height * 0.235));
  const uniforms = useMemo(
    () => ({
      screenSize: { value: new Vector2(width, height) },
      lights: {
        value: lamps.map((p) =>
          p.clone().multiplyScalar(radius).add(new Vector2(0, center)),
        ),
      },
      poolWidth: { value: pool },
      rigRadius: { value: radius },
    }),
    [width, height, radius, center, pool],
  );

  return (
    <>
      <mesh position-z={-100}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={atmosphere}
        />
      </mesh>
      {lamps.map((p) => (
        <group
          key={p.toArray().join()}
          position={[p.x * radius, height / 2 - center - p.y * radius, 0]}
          scale={radius * 0.13}
        >
          <group rotation={[0.13, Math.PI + p.x * 0.1, 0]}>
            <mesh geometry={shell.geometry}>
              <meshBasicMaterial color="#242328" />
            </mesh>
            <mesh geometry={leds.geometry} scale={0.88}>
              <meshBasicMaterial color="#e6e5ed" />
            </mesh>
          </group>
          <mesh position-z={1.2}>
            <planeGeometry args={[6, 6]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              vertexShader={vertex}
              fragmentShader={lens}
            />
          </mesh>
        </group>
      ))}
      <Table pool={pool} />
    </>
  );
}

export default function Stage() {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    setSupported(true);
  }, []);

  if (!supported) return null;
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 500], near: 1, far: 1000 }}
      dpr={[1, 2]}
      frameloop="demand"
    >
      <SetDesign />
    </Canvas>
  );
}
