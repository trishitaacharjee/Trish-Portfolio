import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, OrbitControls, Sparkles } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { PROJECTS, ProjectItem } from '../../data/portfolioData';
import { KineticSculpture } from './ProjectNode';

interface SceneProps {
  selectedProject: ProjectItem | null;
  hoveredId: string | null;
  resetSignal: number;
  onSelectSculpture: () => void;
  onClearSelection: () => void;
}

const DISPLAY_X = 1.65;

// Camera frames the bright sunlit studio corner & plinth cleanly on the right half
const DEFAULT_CAMERA_POS = new THREE.Vector3(-0.35, 2.55, 6.85);
const DEFAULT_TARGET = new THREE.Vector3(0.25, 1.85, 0);

const ZOOMED_CAMERA_POS = new THREE.Vector3(0.45, 2.35, 4.7);
const ZOOMED_TARGET = new THREE.Vector3(0.7, 2.1, 0);

/** Subtle honed rose-terrazzo procedural floor texture (#FBCFE8 base) */
function createRoseTerrazzoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(0, 0, 512, 512);

    const flecks = [
      'rgba(253, 242, 248, 0.72)',
      'rgba(244, 114, 182, 0.25)',
      'rgba(251, 113, 133, 0.22)',
      'rgba(229, 184, 201, 0.55)',
      'rgba(255, 255, 255, 0.6)',
    ];
    // Deterministic seeded stone flecks
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 1.2 + rand() * 4.2;
      ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.6 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

interface CameraRigProps {
  selectedProject: ProjectItem | null;
  resetSignal: number;
}

function StudioCameraRig({ selectedProject, resetSignal }: CameraRigProps) {
  const { camera, pointer } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const baseTarget = useRef(DEFAULT_TARGET.clone());
  const desiredBasePos = useRef(DEFAULT_CAMERA_POS.clone());
  const desiredBaseTarget = useRef(DEFAULT_TARGET.clone());
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (selectedProject) {
      desiredBasePos.current.copy(ZOOMED_CAMERA_POS);
      desiredBaseTarget.current.copy(ZOOMED_TARGET);
    } else {
      desiredBasePos.current.copy(DEFAULT_CAMERA_POS);
      desiredBaseTarget.current.copy(DEFAULT_TARGET);
    }
    isTransitioning.current = true;
  }, [selectedProject, resetSignal]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current) {
      const step = Math.min(1, delta * 3.4);
      camera.position.lerp(desiredBasePos.current, step);
      baseTarget.current.lerp(desiredBaseTarget.current, step);

      if (
        camera.position.distanceTo(desiredBasePos.current) < 0.03 &&
        baseTarget.current.distanceTo(desiredBaseTarget.current) < 0.03
      ) {
        isTransitioning.current = false;
      }
    }

    // Subtle grounded mouse parallax around the sunlit gallery corner
    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointer.x,
      Math.min(1, delta * 2.5)
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointer.y,
      Math.min(1, delta * 2.5)
    );

    controlsRef.current.target.set(
      baseTarget.current.x + smoothPointer.current.x * 0.24,
      baseTarget.current.y + smoothPointer.current.y * 0.12,
      baseTarget.current.z
    );
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      enableZoom={false}
      minPolarAngle={Math.PI * 0.35}
      maxPolarAngle={Math.PI * 0.51}
      minAzimuthAngle={-Math.PI * 0.18}
      maxAzimuthAngle={Math.PI * 0.18}
      rotateSpeed={0.4}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

function SunlitAlabasterRoom() {
  const terrazzoTexture = useMemo(() => createRoseTerrazzoTexture(), []);

  return (
    <group>
      {/* Back Blush-Cream Plaster Wall (#FDF2F8) */}
      <mesh position={[0, 4.5, -4.6]} receiveShadow>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color="#FDF2F8" roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Left Blush Plaster Wall (#FCE7F3) */}
      <mesh position={[-7.8, 4.5, 1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#FCE7F3" roughness={0.9} />
      </mesh>

      {/* Ceiling Plaster Slab */}
      <mesh position={[0, 7.6, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 18]} />
        <meshStandardMaterial color="#FDF2F8" roughness={0.92} />
      </mesh>

      {/* Recessed Architectural Archway / Alcove on the Back Wall behind the Display */}
      <group position={[DISPLAY_X, 0, -4.45]}>
        {/* Recessed alcove inner backdrop */}
        <mesh position={[0, 2.4, -0.08]} receiveShadow>
          <planeGeometry args={[3.4, 5.1]} />
          <meshStandardMaterial color="#FBCFE8" roughness={0.86} />
        </mesh>

        {/* Semicircular arch recess shadow */}
        <mesh position={[0, 3.65, -0.06]} receiveShadow>
          <circleGeometry args={[1.65, 48, 0, Math.PI]} />
          <meshStandardMaterial color="#F9A8D4" roughness={0.88} />
        </mesh>

        {/* Left & right plaster alcove piers */}
        <mesh position={[-1.95, 2.5, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 5.4, 0.34]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>
        <mesh position={[1.95, 2.5, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 5.4, 0.34]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>

        {/* Upper arch spandrel lintel */}
        <mesh position={[0, 5.45, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[4.52, 1.3, 0.34]} />
          <meshStandardMaterial color="#FDF2F8" roughness={0.88} />
        </mesh>

        {/* Architectural arch curve ring */}
        <mesh position={[0, 3.65, 0.09]} castShadow receiveShadow>
          <ringGeometry args={[1.64, 2.26, 48, 1, 0, Math.PI]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.86} />
        </mesh>
      </group>

      {/* Architectural Baseboard Skirting along Back Wall */}
      <mesh position={[0, 0.11, -4.52]} receiveShadow>
        <boxGeometry args={[24, 0.22, 0.12]} />
        <meshStandardMaterial color="#FCE7F3" roughness={0.75} />
      </mesh>

      {/* Tall Side Window Wall on the Right (x = 5.65) with Real Open Aperture & Mullions */}
      <group position={[5.65, 0, 0]}>
        {/* South & North wall piers flanking the tall window */}
        <mesh position={[0, 3.8, 3.85]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 7.6, 5.2]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.8, -3.55]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 7.6, 2.6]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>
        {/* Window bottom sill wall & upper header lintel */}
        <mesh position={[0, 0.38, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.76, 3.6]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>
        <mesh position={[0, 6.8, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 1.6, 3.6]} />
          <meshStandardMaterial color="#FCE7F3" roughness={0.88} />
        </mesh>

        {/* Warm Sunlit Window Sill Ledge */}
        <mesh position={[-0.08, 0.78, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.08, 3.68]} />
          <meshStandardMaterial color="#FFF1F2" roughness={0.65} />
        </mesh>

        {/* Delicate thin off-white / soft-champagne architectural window mullions */}
        {[-1.55, -0.5, 0.55].map((mz) => (
          <mesh key={mz} position={[-0.02, 3.38, mz]} castShadow>
            <boxGeometry args={[0.032, 5.25, 0.032]} />
            <meshStandardMaterial color="#F8F1EB" roughness={0.35} metalness={0.18} />
          </mesh>
        ))}
        {[2.25, 4.15].map((my) => (
          <mesh key={my} position={[-0.02, my, -0.5]} castShadow>
            <boxGeometry args={[0.032, 0.032, 3.5]} />
            <meshStandardMaterial color="#F8F1EB" roughness={0.35} metalness={0.18} />
          </mesh>
        ))}

        {/* Warm glowing sunlight sky backing outside the window */}
        <mesh position={[1.4, 3.4, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[6.4, 7.6]} />
          <meshBasicMaterial color="#FFF7ED" />
        </mesh>

        {/* Soft diagonal volumetric sunbeam shafts entering the room */}
        <mesh
          position={[-2.2, 2.35, -0.45]}
          rotation={[0, 0, Math.PI / 3.25]}
        >
          <coneGeometry args={[1.95, 6.2, 24, 1, true]} />
          <meshBasicMaterial
            color="#FFFBEB"
            transparent
            opacity={0.085}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Smooth Honed Rose-Terrazzo / Warm Stone Floor (#FBCFE8) */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 22]} />
        <MeshReflectorMaterial
          map={terrazzoTexture}
          mirror={0.18}
          blur={[280, 80]}
          resolution={512}
          mixBlur={1}
          mixStrength={4.5}
          roughness={0.56}
          depthScale={0.5}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#FBCFE8"
          metalness={0.12}
        />
      </mesh>
    </group>
  );
}

function StudioContent({
  selectedProject,
  hoveredId,
  resetSignal,
  onSelectSculpture,
}: SceneProps) {
  const activeProject = useMemo(() => {
    if (hoveredId) {
      return PROJECTS.find((p) => p.id === hoveredId) ?? selectedProject;
    }
    return selectedProject;
  }, [hoveredId, selectedProject]);

  const activeIndex = useMemo(() => {
    if (!activeProject) return -1;
    return PROJECTS.findIndex((p) => p.id === activeProject.id);
  }, [activeProject]);

  return (
    <>
      <color attach="background" args={['#FDF2F8']} />
      <fog attach="fog" args={['#FCE7F3', 16, 36]} />

      {/* Bright, natural architectural studio bounce lighting */}
      <ambientLight intensity={0.95} color="#FFF7FB" />
      <hemisphereLight intensity={0.9} color="#FFFBEB" groundColor="#FBCFE8" />

      {/* Main diagonal sunlight streaming through the tall side window */}
      <directionalLight
        position={[9.5, 6.2, -0.35]}
        intensity={2.45}
        color="#FFF3E0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.00035}
      />

      {/* Soft rose fill light inside the alcove */}
      <pointLight position={[DISPLAY_X, 4.4, -3.2]} intensity={1.6} color="#FDE7F3" distance={10} />

      <SunlitAlabasterRoom />

      {/* Subtle sunlit dust motes floating in the diagonal sunbeam */}
      <Sparkles
        count={36}
        scale={[4.5, 4.2, 3.6]}
        position={[2.4, 2.5, -0.4]}
        size={1.6}
        speed={0.14}
        opacity={0.42}
        color="#FEF3C7"
      />

      {/* Rose-Marble Plinth & Framed Floating Glass Gallery Display */}
      <KineticSculpture
        activeProject={activeProject}
        activeIndex={activeIndex}
        isSelected={selectedProject !== null}
        position={[DISPLAY_X, 0, 0]}
        onSculptureClick={onSelectSculpture}
      />

      <StudioCameraRig selectedProject={selectedProject} resetSignal={resetSignal} />
    </>
  );
}

export function Scene(props: SceneProps) {
  return (
    <div className="fixed inset-0 h-full w-full bg-[#FDF2F8]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.35, 2.55, 6.85], fov: 40, near: 0.1, far: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          if (props.selectedProject) {
            props.onClearSelection();
          }
        }}
      >
        <StudioContent {...props} />
      </Canvas>

      {/* Subtle soft frosted blush-cream gradient behind the left-side editorial column & footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-full sm:w-[62%] md:w-[54%] bg-gradient-to-r from-[#FDF2F8]/90 via-[#FCE7F3]/62 to-transparent backdrop-blur-[4px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, #000 0%, #000 58%, transparent 100%)',
          maskImage:
            'linear-gradient(90deg, #000 0%, #000 58%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FDF2F8]/80 via-[#FCE7F3]/35 to-transparent"
      />
    </div>
  );
}
