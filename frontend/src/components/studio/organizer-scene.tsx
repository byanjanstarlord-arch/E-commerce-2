"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, RoundedBox, ContactShadows } from "@react-three/drei";
import type { Configuration } from "@/types/commerce";

function Organizer({ color, configuration }: { color: string; configuration: Configuration }) {
  const wood = configuration.material === "walnut";
  const finish = configuration.finish === "brushed";
  const material = {
    color: wood ? "#95643e" : color,
    roughness: finish ? 0.35 : 0.8,
    metalness: wood ? 0 : 0.55,
  };
  const width = configuration.size === "extended" ? 4.8 : 4.1;
  const shift =
    configuration.arrangement === "left" ? -0.25 : configuration.arrangement === "right" ? 0.25 : 0;
  return (
    <group position={[0, -0.1, 0]} rotation={[0, -0.14, 0]}>
      <RoundedBox args={[width, 0.24, 1.85]} radius={0.09} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#956a47" roughness={0.8} />
      </RoundedBox>
      <group position={[-1.27 + shift, 0.72, 0.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.2, 48, 1, true]} />
          <meshStandardMaterial {...material} side={2} />
        </mesh>
        <mesh position={[0, -0.56, 0]} receiveShadow>
          <cylinderGeometry args={[0.41, 0.41, 0.04, 48]} />
          <meshStandardMaterial {...material} />
        </mesh>
        {[-0.16, 0.01, 0.18].map((x, index) => (
          <mesh
            key={x}
            position={[x, 0.44, index * 0.12 - 0.12]}
            rotation={[0, 0, (index - 1) * -0.1]}
            castShadow
          >
            <cylinderGeometry args={[0.027, 0.027, 1.45, 8]} />
            <meshStandardMaterial color={index === 2 ? "#353731" : "#ede3d1"} />
          </mesh>
        ))}
      </group>
      <group position={[0.05 + shift, 0.25, 0]}>
        <RoundedBox args={[1.55, 0.12, 1.35]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial {...material} />
        </RoundedBox>
        {[-0.65, 0.65].map((z) => (
          <RoundedBox
            key={z}
            args={[1.55, 0.3, 0.06]}
            position={[0, 0.16, z]}
            radius={0.025}
            castShadow
          >
            <meshStandardMaterial {...material} />
          </RoundedBox>
        ))}
        {[-0.75, 0.75].map((x) => (
          <RoundedBox
            key={x}
            args={[0.06, 0.3, 1.35]}
            position={[x, 0.16, 0]}
            radius={0.025}
            castShadow
          >
            <meshStandardMaterial {...material} />
          </RoundedBox>
        ))}
        <RoundedBox args={[0.42, 0.1, 0.4]} position={[0.2, 0.12, 0.1]} radius={0.025} castShadow>
          <meshStandardMaterial color="#e5d9c5" />
        </RoundedBox>
      </group>
      <group position={[1.42 + shift, 0.33, 0.03]}>
        <RoundedBox args={[0.66, 0.42, 1.15]} radius={0.055} castShadow>
          <meshStandardMaterial {...material} />
        </RoundedBox>
        <RoundedBox
          args={[0.55, 1.3, 0.07]}
          position={[0, 0.69, 0.15]}
          rotation={[-0.15, 0, 0]}
          radius={0.06}
          castShadow
        >
          <meshStandardMaterial color="#282a26" roughness={0.25} metalness={0.2} />
        </RoundedBox>
      </group>
    </group>
  );
}
export default function OrganizerScene({
  color,
  configuration,
}: {
  color: string;
  configuration: Configuration;
}) {
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [5, 4, 6], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      role="img"
      aria-label={`Interactive organizer concept in ${color}, ${configuration.material}, ${configuration.size}`}
    >
      <ambientLight intensity={1.5} />
      <directionalLight
        position={[-3, 6, 4]}
        intensity={3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[4, 3, -2]} intensity={1} />
      <Organizer color={color} configuration={configuration} />
      <ContactShadows
        position={[0, -0.3, 0]}
        opacity={0.3}
        scale={10}
        blur={2.5}
        far={3}
        resolution={256}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.45}
        maxPolarAngle={1.4}
        target={[0, 0.4, 0]}
      />
    </Canvas>
  );
}
