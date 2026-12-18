import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls, Sparkles } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { PROFILE, PROJECTS, ProjectCategory, ProjectItem } from '../../data/portfolioData';
import { BlossomTree, ProjectNode } from './ProjectNode';
import { soundEngine } from '../../utils/sound';

interface SceneProps {
  selectedProject: ProjectItem | null;
  hoveredId: string | null;
  activeCategory: ProjectCategory | 'All';
  isDark: boolean;
  resetSignal: number;
  onHover: (id: string | null) => void;
  onSelect: (project: ProjectItem | null) => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 11.5, 19.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.5, 0);

/** Warm sunset-pink sky dome (#FCE7F3 horizon -> #F472B6 zenith) */
function PinkSunsetSky({ isDark }: { isDark: boolean }) {
  const uniforms = useMemo(
    () => ({
      uHorizon: { value: new THREE.Color('#FCE7F3') },
      uZenith: { value: new THREE.Color('#F472B6') },
    }),
    []
  );

  useEffect(() => {
    uniforms.uHorizon.value.set(isDark ? '#4A1D33' : '#FCE7F3');
    uniforms.uZenith.value.set(isDark ? '#9D174D' : '#F472B6');
  }, [isDark, uniforms]);

  return (
    <mesh scale={65}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPos;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 uHorizon;
          uniform vec3 uZenith;
          varying vec3 vWorldPos;
          void main() {
            float h = clamp(normalize(vWorldPos).y * 0.85 + 0.15, 0.0, 1.0);
            vec3 col = mix(uHorizon, uZenith, pow(h, 0.72));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/** Soft drifting low-poly clouds */
function DriftingClouds({ isDark }: { isDark: boolean }) {
  const cloudsRef = useRef<THREE.Group>(null);
  const cloudConfigs = useMemo(
    () => [
      { pos: [-14, 9.5, -14] as [number, number, number], scale: 1.2 },
      { pos: [12, 10.5, -16] as [number, number, number], scale: 1.4 },
      { pos: [-18, 8.8, 6] as [number, number, number], scale: 1.1 },
      { pos: [17, 9.2, 8] as [number, number, number], scale: 1.3 },
      { pos: [2, 11.2, -20] as [number, number, number], scale: 1.5 },
      { pos: [-8, 10.0, 15] as [number, number, number], scale: 1.0 },
    ],
    []
  );

  useFrame((state) => {
    if (!cloudsRef.current) return;
    const t = state.clock.getElapsedTime();
    cloudsRef.current.children.forEach((cloud, idx) => {
      const base = cloudConfigs[idx];
      cloud.position.x = base.pos[0] + Math.sin(t * 0.08 + idx * 1.4) * 2.2;
      cloud.position.y = base.pos[1] + Math.cos(t * 0.2 + idx) * 0.18;
    });
  });

  const cloudColor = isDark ? '#FBCFE8' : '#FFF7FB';

  return (
    <group ref={cloudsRef}>
      {cloudConfigs.map((cfg, idx) => (
        <group key={idx} position={cfg.pos} scale={cfg.scale}>
          <mesh position={[0, 0, 0]}>
            <dodecahedronGeometry args={[1.25, 0]} />
            <meshStandardMaterial color={cloudColor} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[1.1, -0.2, 0.2]}>
            <dodecahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color={cloudColor} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[-1.05, -0.25, -0.1]}>
            <dodecahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial color={cloudColor} roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Animated undulating rose-coral sea plane */
function AnimatedRoseSea({ isDark }: { isDark: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(88, 88, 72, 72), []);
  const baseZ = useMemo(() => {
    const pos = geometry.attributes.position;
    const arr = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      arr[i] = pos.getZ(i);
    }
    return arr;
  }, [geometry]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave =
        Math.sin(x * 0.35 + t * 1.35) * 0.09 +
        Math.cos(y * 0.32 + t * 1.05) * 0.08;
      pos.setZ(i, baseZ[i] + wave);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.02, 0]}
      receiveShadow
    >
      <meshStandardMaterial
        color={isDark ? '#831843' : '#FB7185'}
        emissive={isDark ? '#4C0519' : '#F472B6'}
        emissiveIntensity={isDark ? 0.28 : 0.14}
        roughness={0.28}
        metalness={0.18}
        flatShading
      />
    </mesh>
  );
}

/** Central Home / Studio Island with cozy pink pavilion, lantern, blossom trees & welcome sign */
function StudioIsland({
  isSelectedHome,
  onSelectHome,
}: {
  isSelectedHome: boolean;
  onSelectHome: () => void;
}) {
  const foamRef = useRef<THREE.Mesh>(null);
  const lanternRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (foamRef.current) {
      const pulse = 1 + Math.sin(t * 1.9) * 0.035;
      foamRef.current.scale.set(pulse, pulse, 1);
    }
    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(t * 1.6) * 0.08;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Shore foam ring */}
      <mesh ref={foamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[2.55, 2.86, 48]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.72} />
      </mesh>

      <group
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.playClick();
          soundEngine.playArrivalChime();
          onSelectHome();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          soundEngine.playHover();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Warm sandy shore */}
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.35, 2.6, 0.26, 18]} />
          <meshStandardMaterial color="#FDE4CF" roughness={0.88} flatShading />
        </mesh>

        {/* Terraced pink-meadow hills */}
        <mesh position={[0, 0.32, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.92, 2.2, 0.28, 16]} />
          <meshStandardMaterial color="#FBCFE8" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 0.52, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.38, 1.72, 0.22, 14]} />
          <meshStandardMaterial color="#F9A8D4" roughness={0.78} flatShading />
        </mesh>

        {/* Small wooden pier facing south toward the boat */}
        <mesh position={[0, 0.14, 2.45]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.1, 0.95]} />
          <meshStandardMaterial color="#D99B82" roughness={0.85} />
        </mesh>

        {/* Cozy Pink Pavilion */}
        <group position={[0, 0.62, -0.15]}>
          {/* Stone plinth */}
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.88, 0.96, 0.12, 8]} />
            <meshStandardMaterial color="#FFF1F6" roughness={0.6} />
          </mesh>
          {/* Four pavilion pillars */}
          {[
            [-0.45, 0.42, -0.45],
            [0.45, 0.42, -0.45],
            [-0.45, 0.42, 0.45],
            [0.45, 0.42, 0.45],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.055, 0.065, 0.72, 8]} />
              <meshStandardMaterial color="#FFF5F9" roughness={0.5} />
            </mesh>
          ))}
          {/* Pitched layered pink roof */}
          <mesh position={[0, 0.92, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.05, 0.5, 4]} />
            <meshStandardMaterial color="#E8759F" roughness={0.45} flatShading />
          </mesh>
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.56, 0.34, 4]} />
            <meshStandardMaterial color="#F472B6" roughness={0.42} flatShading />
          </mesh>

          {/* Glowing warm lantern inside pavilion */}
          <mesh ref={lanternRef} position={[0, 0.54, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F0C48A"
              emissiveIntensity={1.65}
            />
          </mesh>
          <pointLight
            color="#FDE68A"
            intensity={2.2}
            distance={6}
            position={[0, 0.55, 0]}
          />
        </group>

        {/* Cherry-blossom trees framing the Studio Island */}
        <BlossomTree position={[-1.35, 0.44, 0.45]} scale={1.1} phase={0.2} petalColor="#F9A8D4" />
        <BlossomTree position={[1.32, 0.44, 0.35]} scale={1.0} phase={1.4} petalColor="#FBCFE8" />
        <BlossomTree position={[-0.95, 0.44, -1.25]} scale={0.95} phase={2.6} petalColor="#F472B6" />
        <BlossomTree position={[1.05, 0.44, -1.15]} scale={0.85} phase={3.8} petalColor="#F9A8D4" />

        {/* Floating "Trishita Acharjee" welcome sign */}
        <Html position={[0, 2.55, 0]} center distanceFactor={15} zIndexRange={[25, 0]}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              soundEngine.playArrivalChime();
              onSelectHome();
            }}
            className={`flex flex-col items-center rounded-2xl border px-4 py-2 text-center transition-all duration-200 select-none whitespace-nowrap ${
              isSelectedHome
                ? 'scale-105 border-portfolio-pink-strong bg-portfolio-pink-strong text-white shadow-rose'
                : 'border-portfolio-line bg-portfolio-surface/92 text-portfolio-text shadow-rose-sm backdrop-blur-md hover:border-portfolio-pink-strong'
            }`}
          >
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">
              Studio Island
            </span>
            <span className="font-serif text-sm font-bold tracking-tight">
              {PROFILE.name}
            </span>
          </button>
        </Html>
      </group>
    </group>
  );
}

/** Cute miniature origami paper boat that sails across the sea toward the selected island */
function PaperBoat({ destination }: { destination: [number, number, number] }) {
  const boatRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(0, 0.08, 3.25));
  const currentYaw = useRef(0);

  useFrame((state, delta) => {
    if (!boatRef.current) return;
    const t = state.clock.getElapsedTime();

    const targetVec = new THREE.Vector3(destination[0], 0.08, destination[2]);
    const dir = targetVec.clone().sub(currentPos.current);
    const dist = dir.length();

    if (dist > 0.06) {
      const moveStep = Math.min(dist, delta * 5.2);
      dir.normalize();
      currentPos.current.addScaledVector(dir, moveStep);

      const targetYaw = Math.atan2(dir.x, dir.z);
      // Shortest angular interpolation
      let diff = targetYaw - currentYaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentYaw.current += diff * Math.min(1, delta * 6);
    }

    const waveBob = Math.sin(t * 2.4) * 0.055;
    const waveTilt = Math.cos(t * 2.1) * 0.07;

    boatRef.current.position.set(
      currentPos.current.x,
      0.08 + waveBob,
      currentPos.current.z
    );
    boatRef.current.rotation.set(waveTilt, currentYaw.current, Math.sin(t * 1.9) * 0.06);
  });

  return (
    <group ref={boatRef} position={[0, 0.08, 3.25]}>
      {/* Origami paper hull */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.38, 0.14, 0.72]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
      </mesh>
      {/* Bow & stern tips */}
      <mesh position={[0, 0.11, 0.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.2, 0.34, 4]} />
        <meshStandardMaterial color="#FFF1F6" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.11, -0.45]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.2, 0.34, 4]} />
        <meshStandardMaterial color="#FFF1F6" roughness={0.45} />
      </mesh>
      {/* Pink origami sail */}
      <mesh position={[0, 0.36, 0.02]} castShadow>
        <coneGeometry args={[0.26, 0.56, 3]} />
        <meshStandardMaterial color="#F472B6" roughness={0.4} flatShading />
      </mesh>
      {/* Tiny warm boat lantern */}
      <mesh position={[0, 0.24, 0.3]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#F0C48A"
          emissiveIntensity={1.6}
        />
      </mesh>
      {/* Subtle wake ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[0.38, 0.52, 24]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

interface CameraRigProps {
  selectedProject: ProjectItem | null;
  resetSignal: number;
}

function CameraRig({ selectedProject, resetSignal }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useRef(DEFAULT_CAMERA_POS.clone());
  const desiredTarget = useRef(DEFAULT_TARGET.clone());
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (selectedProject) {
      const [x, , z] = selectedProject.position;
      // Aim slightly toward island & keep camera elevated cleanly above the sea
      const radial = new THREE.Vector3(x, 0, z).normalize();
      const offsetCam = new THREE.Vector3(x, 0, z)
        .addScaledVector(radial, 6.2)
        .add(new THREE.Vector3(1.6, 4.4, 2.2));
      desiredTarget.current.set(x, 0.85, z);
      desiredPos.current.copy(offsetCam);
      isTransitioning.current = true;
    } else {
      desiredTarget.current.copy(DEFAULT_TARGET);
      desiredPos.current.copy(DEFAULT_CAMERA_POS);
      isTransitioning.current = true;
    }
  }, [selectedProject, resetSignal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const step = Math.min(1, delta * 3.4);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.06 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.06
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={5.5}
      maxDistance={28}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.45}
      rotateSpeed={0.68}
      zoomSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

interface ArchipelagoEdge {
  key: string;
  from: [number, number, number];
  to: [number, number, number];
  fromId: string;
  toId: string;
}

function ArchipelagoContent({
  selectedProject,
  hoveredId,
  activeCategory,
  isDark,
  resetSignal,
  onHover,
  onSelect,
}: SceneProps) {
  const edges = useMemo<ArchipelagoEdge[]>(() => {
    const seen = new Set<string>();
    const map = new Map(PROJECTS.map((p) => [p.id, p]));
    const result: ArchipelagoEdge[] = [];

    for (const proj of PROJECTS) {
      for (const targetId of proj.connections) {
        const target = map.get(targetId);
        if (!target) continue;
        const pairKey = [proj.id, target.id].sort().join('--');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        result.push({
          key: pairKey,
          from: [proj.position[0], 0.14, proj.position[2]],
          to: [target.position[0], 0.14, target.position[2]],
          fromId: proj.id,
          toId: target.id,
        });
      }
    }
    return result;
  }, []);

  // Calculate where the miniature paper boat should sail
  const boatDestination = useMemo<[number, number, number]>(() => {
    if (!selectedProject) return [0, 0, 3.25];
    const [x, , z] = selectedProject.position;
    // Dock just offshore facing back toward the center Studio Island
    const len = Math.hypot(x, z) || 1;
    const dockDist = Math.max(2.0, len - 2.35);
    return [(x / len) * dockDist, 0, (z / len) * dockDist];
  }, [selectedProject]);

  return (
    <>
      <fog attach="fog" args={[isDark ? '#4A1D33' : '#FCE7F3', 24, 58]} />

      <PinkSunsetSky isDark={isDark} />
      <DriftingClouds isDark={isDark} />

      {/* Sunlit meadow lighting */}
      <ambientLight intensity={isDark ? 0.75 : 0.98} color="#FFF1F6" />
      <hemisphereLight
        intensity={isDark ? 0.6 : 0.85}
        color="#FCE7F3"
        groundColor="#F472B6"
      />
      <directionalLight
        position={[14, 18, 12]}
        intensity={isDark ? 1.15 : 1.55}
        color="#FFF5E9"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-12, 8, -10]} intensity={0.75} color="#F472B6" />

      {/* Floating cherry-blossom petals drifting in the breeze */}
      <Sparkles
        count={85}
        scale={[26, 6, 26]}
        position={[0, 2.5, 0]}
        size={3.4}
        speed={0.35}
        opacity={0.7}
        color="#FBCFE8"
      />

      <AnimatedRoseSea isDark={isDark} />

      {/* Sea-chart dotted route lines linking related islands */}
      {edges.map((edge) => {
        const isHighlighted =
          selectedProject?.id === edge.fromId ||
          selectedProject?.id === edge.toId ||
          hoveredId === edge.fromId ||
          hoveredId === edge.toId;

        return (
          <Line
            key={edge.key}
            points={[edge.from, edge.to]}
            color={isHighlighted ? '#FFF1F6' : '#FBCFE8'}
            lineWidth={isHighlighted ? 2 : 1.1}
            dashed
            dashSize={0.45}
            gapSize={0.35}
            transparent
            opacity={isHighlighted ? 0.82 : 0.32}
          />
        );
      })}

      {/* Central Home / Studio Island */}
      <StudioIsland
        isSelectedHome={selectedProject === null}
        onSelectHome={() => onSelect(null)}
      />

      {/* Miniature Paper Boat sailing across the water */}
      <PaperBoat destination={boatDestination} />

      {/* Sculpted Project Islands */}
      {PROJECTS.map((project, index) => {
        const isDimmed = activeCategory !== 'All' && project.category !== activeCategory;
        return (
          <ProjectNode
            key={project.id}
            project={project}
            index={index}
            isSelected={selectedProject?.id === project.id}
            isHovered={hoveredId === project.id}
            isDimmed={isDimmed}
            onHover={onHover}
            onSelect={(proj) => onSelect(proj)}
          />
        );
      })}

      <CameraRig selectedProject={selectedProject} resetSignal={resetSignal} />
    </>
  );
}

export function Scene(props: SceneProps) {
  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 11.5, 19.5], fov: 44, near: 0.2, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          if (props.selectedProject) {
            props.onSelect(null);
          }
        }}
      >
        <ArchipelagoContent {...props} />
      </Canvas>
    </div>
  );
}
