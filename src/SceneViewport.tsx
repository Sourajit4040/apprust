import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Ref } from "react";
import type { Group } from "three";
import type { SceneObject } from "./types";

function Model({
  object,
  selected,
  onSelect,
}: {
  object: SceneObject;
  selected: boolean;
  onSelect: () => void;
}) {
  const edge = selected ? "#f5f0ff" : "#ffffff";
  return (
    <mesh
      position={object.position}
      rotation={object.rotation}
      scale={object.scale}
      castShadow
      receiveShadow
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      {object.kind === "box" && <boxGeometry args={[1, 1, 1]} />}
      {object.kind === "sphere" && <sphereGeometry args={[0.58, 32, 24]} />}
      {object.kind === "cylinder" && <cylinderGeometry args={[0.42, 0.42, 1.25, 32]} />}
      {object.kind === "torus" && <torusGeometry args={[0.36, 0.14, 16, 36]} />}
      <meshStandardMaterial
        color={object.color}
        roughness={0.46}
        metalness={0.12}
        emissive={selected ? object.color : "#000000"}
        emissiveIntensity={selected ? 0.12 : 0}
      />
      {selected && (
        <mesh scale={1.04} userData={{ excludeFromExport: true }}>
          {object.kind === "box" && <boxGeometry args={[1, 1, 1]} />}
          {object.kind === "sphere" && <sphereGeometry args={[0.58, 20, 16]} />}
          {object.kind === "cylinder" && <cylinderGeometry args={[0.42, 0.42, 1.25, 20]} />}
          {object.kind === "torus" && <torusGeometry args={[0.36, 0.14, 10, 24]} />}
          <meshBasicMaterial color={edge} wireframe transparent opacity={0.38} />
        </mesh>
      )}
    </mesh>
  );
}

export default function SceneViewport({
  objects,
  selectedId,
  onSelect,
  cameraReset,
  sceneGroup,
}: {
  objects: SceneObject[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  cameraReset: number;
  sceneGroup: Ref<Group>;
}) {
  return (
    <Canvas
      shadows
      camera={{ position: [5, 4.2, 7], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => onSelect(null)}
    >
      <color attach="background" args={["#151719"]} />
      <fog attach="fog" args={["#151719", 13, 30]} />
      <ambientLight intensity={1.15} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 3, -3]} intensity={70} color="#786aff" />
      <group ref={sceneGroup}>
        {objects.map((object) => (
          <Model
            key={object.id}
            object={object}
            selected={object.id === selectedId}
            onSelect={() => onSelect(object.id)}
          />
        ))}
      </group>
      <gridHelper args={[14, 28, "#45494d", "#292d30"]} position={[0, -1.02, 0]} />
      <OrbitControls
        key={cameraReset}
        makeDefault
        target={[0, 0.2, 0]}
        minDistance={2.5}
        maxDistance={18}
        enableDamping
      />
    </Canvas>
  );
}
