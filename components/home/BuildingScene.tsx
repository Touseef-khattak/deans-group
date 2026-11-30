'use client';

/* WebGL scene for the building explorer — ported from Deans-development's BuildingExplorer
   (React Three Fiber + drei). Textured massing, soft shadows, ground grid, damped orbit
   controls that auto-rotate until the visitor takes over. Loaded on demand by ProjectViewer. */

import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { boxMaterials } from '@/lib/buildingTextures';
import { BUILDING_MODELS, type Box } from '@/lib/buildingModels';

function Block({ box }: { box: Box }) {
  const materials = useMemo(() => boxMaterials(box), [box]);
  return (
    <mesh position={[box.x, (box.y ?? 0) + box.h / 2, box.z]} material={materials} castShadow receiveShadow>
      <boxGeometry args={[box.w, box.h, box.d]} />
    </mesh>
  );
}

/* reports the camera's azimuth so the parent can turn the compass needle
   (the parent writes it to the DOM, so orbiting doesn't re-render React every frame) */
function CompassTracker({ onAzimuth }: { onAzimuth: (deg: number) => void }) {
  const last = useRef(NaN);
  useFrame(({ camera }) => {
    const deg = (Math.atan2(camera.position.x, camera.position.z) * 180) / Math.PI;
    if (!(Math.abs(deg - last.current) < 0.5)) { last.current = deg; onAzimuth(deg); }
  });
  return null;
}

/* opening view; pulled further back on narrow / portrait stages so the whole model fits */
function Camera() {
  const aspect = useThree(s => s.size.width / Math.max(1, s.size.height));
  const k = Math.min(1.6, Math.max(1, 1.3 / aspect));
  return <PerspectiveCamera makeDefault position={[420 * k, 340 * k, 560 * k]} fov={32} />;
}

export default function BuildingScene({ slug, active, autoRotate, onInteract, onAzimuth }: {
  slug: string; active: boolean; autoRotate: boolean; onInteract: () => void; onAzimuth: (deg: number) => void;
}) {
  const model = BUILDING_MODELS[slug];
  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} gl={{ antialias: true }}>
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#ffffff', '#0a2415', 0.4]} />
      <directionalLight position={[260, 420, 200]} intensity={1.1} castShadow
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-420} shadow-camera-right={420} shadow-camera-top={420} shadow-camera-bottom={-420}
        shadow-camera-near={50} shadow-camera-far={1400} shadow-bias={-0.0006} />

      {/* keyed by project: switching resets the camera and controls to the opening view */}
      <group key={slug}>
        <Camera />
        <group scale={model.scale}>
          {model.boxes.map((box, i) => <Block key={i} box={box} />)}
        </group>
        <Grid position={[0, 0, 0]} args={[1400, 1400]} cellColor="#d9d5cb" sectionColor="#0E7C42"
          cellSize={40} sectionSize={200} fadeDistance={1400} infiniteGrid />
        <OrbitControls target={[0, 90, 0]} enableDamping dampingFactor={0.08}
          minDistance={220} maxDistance={1300} minPolarAngle={0.15} maxPolarAngle={1.45}
          autoRotate={autoRotate} autoRotateSpeed={0.6} onStart={onInteract} />
      </group>
      <CompassTracker onAzimuth={onAzimuth} />
    </Canvas>
  );
}
