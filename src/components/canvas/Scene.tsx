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

const SCULPTURE_X = 1.45;

// Camera aims slightly left of the sculpture so the kinetic form frames on the right half
const DEFAULT_CAMERA_POS = new THREE.Vector3(-0.35, 2.55, 6.9);
const DEFAULT_TARGET = new THREE.Vector3(0.15, 1.65, 0);

const ZOOMED_CAMERA_POS = new THREE.Vector3(0.25, 2.25, 4.75);
const ZOOMED_TARGET = new THREE.Vector3(0.55, 1.85, 0);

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

    // Smooth camera zoom transitions when selecting or closing a project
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

    // Subtle grounded mouse-parallax tilt around the room
    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointer.x,
      Math.min(1, delta * 2.6)
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointer.y,
      Math.min(1, delta * 2.6)
    );

    const parallaxX = smoothPointer.current.x * 0.28;
    const parallaxY = smoothPointer.current.y * 0.14;

    controlsRef.current.target.set(
      baseTarget.current.x + parallaxX,
      baseTarget.current.y + parallaxY,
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
      minPolarAngle={Math.PI * 0.34}
      maxPolarAngle={Math.PI * 0.52}
      minAzimuthAngle={-Math.PI * 0.22}
      maxAzimuthAngle={Math.PI * 0.22}
      rotateSpeed={0.42}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

interface GalleryArchitectureProps {
  accentHex: string;
}

function GalleryArchitecture({ accentHex }: GalleryArchitectureProps) {
  const spotRef = useRef<THREE.SpotLight>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const skylightMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const targetColor = useMemo(() => new THREE.Color(accentHex), [accentHex]);
  const liveColor = useRef(new THREE.Color('#F472B6'));

  useFrame((_, delta) => {
    liveColor.current.lerp(targetColor, Math.min(1, delta * 4));
    if (spotRef.current) {
      spotRef.current.color.copy(liveColor.current);
    }
    if (beamMatRef.current) {
      beamMatRef.current.color.copy(liveColor.current);
    }
    if (skylightMatRef.current) {
      skylightMatRef.current.color.copy(liveColor.current);
    }
  });

  return (
    <group>
      {/* Matte dark-plum studio back wall (#1A0B1E) */}
      <mesh position={[0, 4.2, -5.6]} receiveShadow>
        <planeGeometry args={[28, 12]} />
        <meshStandardMaterial color="#1A0B1E" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Left architectural gallery wall */}
      <mesh position={[-8.8, 4.2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color="#17091B" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Right architectural gallery wall */}
      <mesh position={[8.8, 4.2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color="#17091B" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Recessed vertical architectural wall pilasters for subtle shadow relief */}
      {[-5.2, -2.1, 1.45, 5.0].map((x) => (
        <mesh key={x} position={[x, 4.2, -5.42]} receiveShadow castShadow>
          <boxGeometry args={[0.24, 10.5, 0.28]} />
          <meshStandardMaterial color="#230F28" roughness={0.86} metalness={0.08} />
        </mesh>
      ))}

      {/* Minimalist gallery alcove frame behind the sculpture */}
      <mesh position={[SCULPTURE_X, 2.75, -5.38]} receiveShadow>
        <boxGeometry args={[4.4, 5.6, 0.14]} />
        <meshStandardMaterial color="#140717" roughness={0.94} />
      </mesh>

      {/* Ceiling slab with architectural skylight aperture */}
      <mesh position={[0, 6.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 18]} />
        <meshStandardMaterial color="#140717" roughness={0.95} />
      </mesh>

      {/* Architectural Skylight Frame above the sculpture */}
      <group position={[SCULPTURE_X, 6.82, -0.35]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 2.2]} />
          <meshBasicMaterial ref={skylightMatRef} color="#FDA4AF" transparent opacity={0.85} />
        </mesh>
        {/* Skylight louvers */}
        {[-0.85, 0, 0.85].map((lx) => (
          <mesh key={lx} position={[lx, -0.05, 0]}>
            <boxGeometry args={[0.08, 0.14, 2.25]} />
            <meshStandardMaterial color="#1A0B1E" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Warm rose-pink & blush skylight spotlight beam */}
      <spotLight
        ref={spotRef}
        position={[SCULPTURE_X, 6.6, -0.25]}
        angle={0.48}
        penumbra={0.82}
        intensity={48}
        distance={16}
        decay={1.7}
        color="#F472B6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />

      {/* Soft blush fill spotlight grazing the back wall */}
      <spotLight
        position={[SCULPTURE_X - 2.2, 5.8, 2.8]}
        angle={0.62}
        penumbra={0.9}
        intensity={18}
        distance={15}
        color="#FDA4AF"
      />

      {/* Subtle volumetric light cone descending from skylight */}
      <mesh position={[SCULPTURE_X, 3.45, -0.15]}>
        <cylinderGeometry args={[1.35, 2.95, 6.6, 32, 1, true]} />
        <meshBasicMaterial
          ref={beamMatRef}
          color="#F472B6"
          transparent
          opacity={0.045}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtly reflective polished dark gallery floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 20]} />
        <MeshReflectorMaterial
          mirror={0.36}
          blur={[320, 96]}
          resolution={512}
          mixBlur={1}
          mixStrength={14}
          roughness={0.42}
          depthScale={1.0}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#16091A"
          metalness={0.65}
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
      <color attach="background" args={['#1A0B1E']} />
      <fog attach="fog" args={['#1A0B1E', 9.5, 22]} />

      {/* Moody ambient studio lighting */}
      <ambientLight intensity={0.42} color="#FCE7F3" />
      <hemisphereLight intensity={0.38} color="#FDA4AF" groundColor="#140717" />
      <pointLight position={[-4.5, 3.2, 2.5]} intensity={1.8} color="#C9AFDA" distance={14} />

      <GalleryArchitecture accentHex={activeProject?.accentHex ?? '#F472B6'} />

      {/* Subtle drifting rose dust motes inside the skylight beam */}
      <Sparkles
        count={48}
        scale={[5.5, 5.2, 4.5]}
        position={[SCULPTURE_X, 3.1, 0]}
        size={1.8}
        speed={0.18}
        opacity={0.45}
        color="#FDA4AF"
      />

      {/* Interactive Centerpiece Kinetic Sculpture */}
      <KineticSculpture
        activeProject={activeProject}
        activeIndex={activeIndex}
        isSelected={selectedProject !== null}
        position={[SCULPTURE_X, 0, 0]}
        onSculptureClick={onSelectSculpture}
      />

      <StudioCameraRig selectedProject={selectedProject} resetSignal={resetSignal} />
    </>
  );
}

export function Scene(props: SceneProps) {
  return (
    <div className="fixed inset-0 h-full w-full bg-[#1A0B1E]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.35, 2.55, 6.9], fov: 40, near: 0.1, far: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          if (props.selectedProject) {
            props.onClearSelection();
          }
        }}
      >
        <StudioContent {...props} />
      </Canvas>
    </div>
  );
}
