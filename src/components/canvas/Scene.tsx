import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls, Sparkles } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { PROFILE, PROJECTS, ProjectCategory, ProjectItem } from '../../data/portfolioData';
import { BlossomTree, ProjectNode, getIslandLayout } from './ProjectNode';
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

// Lower, immersive camera angle showcasing the 1.8x archipelago & dusk horizon
const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 7.6, 22.8);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.25, 0);

/** Warm golden-peach & rose dusk sky dome (#FECDD3 -> #FDA4AF -> #881337) */
function DuskHorizonSky({ isDark }: { isDark: boolean }) {
  const uniforms = useMemo(
    () => ({
      uGlow: { value: new THREE.Color('#FDE68A') },
      uHorizon: { value: new THREE.Color('#FECDD3') },
      uMid: { value: new THREE.Color('#FDA4AF') },
      uZenith: { value: new THREE.Color('#881337') },
    }),
    []
  );

  useEffect(() => {
    if (isDark) {
      uniforms.uGlow.value.set('#FDBA74');
      uniforms.uHorizon.value.set('#FB7185');
      uniforms.uMid.value.set('#9F1239');
      uniforms.uZenith.value.set('#3B0724');
    } else {
      uniforms.uGlow.value.set('#FDE68A');
      uniforms.uHorizon.value.set('#FECDD3');
      uniforms.uMid.value.set('#FDA4AF');
      uniforms.uZenith.value.set('#881337');
    }
  }, [isDark, uniforms]);

  return (
    <group>
      <mesh scale={105}>
        <sphereGeometry args={[1, 40, 28]} />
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
            uniform vec3 uGlow;
            uniform vec3 uHorizon;
            uniform vec3 uMid;
            uniform vec3 uZenith;
            varying vec3 vWorldPos;
            void main() {
              vec3 dir = normalize(vWorldPos);
              float h = clamp(dir.y, 0.0, 1.0);
              vec3 horizonBand = mix(uGlow, uHorizon, smoothstep(0.0, 0.08, h));
              vec3 lower = mix(horizonBand, uMid, smoothstep(0.06, 0.28, h));
              vec3 col = mix(lower, uZenith, smoothstep(0.22, 0.72, h));
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>
      {/* Subtle warm dusk sun disc low on the horizon for rose-gold reflections */}
      <mesh position={[18, 5.2, -72]}>
        <circleGeometry args={[4.4, 32]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={0.78} />
      </mesh>
      <mesh position={[18, 5.2, -72.5]}>
        <circleGeometry args={[7.8, 32]} />
        <meshBasicMaterial color="#FECDD3" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

/** Subtle, small, soft clouds high up near the distant horizon */
function HorizonClouds() {
  const cloudsRef = useRef<THREE.Group>(null);
  const cloudConfigs = useMemo(
    () => [
      { pos: [-32, 13.5, -56] as [number, number, number], scale: 0.68 },
      { pos: [14, 15.2, -62] as [number, number, number], scale: 0.76 },
      { pos: [44, 13.8, -46] as [number, number, number], scale: 0.62 },
      { pos: [-46, 14.5, -34] as [number, number, number], scale: 0.64 },
      { pos: [42, 14.8, 40] as [number, number, number], scale: 0.7 },
      { pos: [-38, 13.8, 44] as [number, number, number], scale: 0.6 },
    ],
    []
  );

  useFrame((state) => {
    if (!cloudsRef.current) return;
    const t = state.clock.getElapsedTime();
    cloudsRef.current.children.forEach((cloud, idx) => {
      const base = cloudConfigs[idx];
      cloud.position.x = base.pos[0] + Math.sin(t * 0.05 + idx * 1.7) * 2.4;
      cloud.position.y = base.pos[1] + Math.cos(t * 0.14 + idx) * 0.15;
    });
  });

  return (
    <group ref={cloudsRef}>
      {cloudConfigs.map((cfg, idx) => (
        <group key={idx} position={cfg.pos} scale={cfg.scale}>
          <mesh scale={[2.4, 0.72, 1.0]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshBasicMaterial color="#FFF1F2" transparent opacity={0.58} />
          </mesh>
          <mesh position={[1.4, -0.15, 0.15]} scale={[1.5, 0.55, 0.85]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#FECDD3" transparent opacity={0.5} />
          </mesh>
          <mesh position={[-1.4, -0.18, -0.1]} scale={[1.4, 0.52, 0.8]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#FECDD3" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Rich glossy deep twilight-berry / midnight-plum sea (#3B1837 -> #581C4F) */
function TwilightBerrySea({ isDark }: { isDark: boolean }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(140, 140, 88, 88), []);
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
        Math.sin(x * 0.28 + t * 1.25) * 0.11 +
        Math.cos(y * 0.26 + t * 0.95) * 0.1;
      pos.setZ(i, baseZ[i] + wave);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.02, 0]}
      receiveShadow
    >
      <meshPhysicalMaterial
        color={isDark ? '#3B1837' : '#581C4F'}
        emissive={isDark ? '#240B22' : '#3B1837'}
        emissiveIntensity={0.35}
        roughness={0.11}
        metalness={0.62}
        clearcoat={1.0}
        clearcoatRoughness={0.12}
        reflectivity={1.0}
      />
    </mesh>
  );
}

/** Larger 1.8x centerpiece Home Island with modern Japanese-inspired pink pavilion, golden lanterns & wooden dock */
function StudioIsland({
  isSelectedHome,
  onSelectHome,
}: {
  isSelectedHome: boolean;
  onSelectHome: () => void;
}) {
  const foamInnerRef = useRef<THREE.Mesh>(null);
  const foamOuterRef = useRef<THREE.Mesh>(null);
  const mainLanternRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (foamInnerRef.current) {
      const pulse = 1.95 * (1 + Math.sin(t * 1.85) * 0.03);
      foamInnerRef.current.scale.set(pulse, pulse, 1);
    }
    if (foamOuterRef.current) {
      const pulse2 = 1.95 * (1 + Math.cos(t * 1.65) * 0.04);
      foamOuterRef.current.scale.set(pulse2, pulse2, 1);
    }
    if (mainLanternRef.current) {
      mainLanternRef.current.rotation.z = Math.sin(t * 1.5) * 0.08;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Crisp white animated shore foam rings */}
      <mesh
        ref={foamInnerRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0]}
        scale={1.95}
      >
        <ringGeometry args={[2.56, 2.8, 56]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
      </mesh>
      <mesh
        ref={foamOuterRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        scale={1.95}
      >
        <ringGeometry args={[2.92, 3.06, 56]} />
        <meshBasicMaterial color="#FBCFE8" transparent opacity={0.42} />
      </mesh>

      <group
        scale={1.95}
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.playClick();
          soundEngine.playArrivalChime();
          onSelectHome();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (
            typeof navigator === 'undefined' ||
            !('userActivation' in navigator) ||
            navigator.userActivation.hasBeenActive
          ) {
            soundEngine.playHover();
          }
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Warm cream-sand beach (#FFF1F2) */}
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.38, 2.62, 0.26, 20]} />
          <meshStandardMaterial color="#FFF1F2" roughness={0.85} flatShading />
        </mesh>

        {/* Soft rose-terracotta terraced hills (#FB7185 -> #F43F5E) */}
        <mesh position={[0, 0.31, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.95, 2.24, 0.28, 18]} />
          <meshStandardMaterial color="#FB7185" roughness={0.76} flatShading />
        </mesh>
        <mesh position={[0, 0.51, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.4, 1.76, 0.22, 16]} />
          <meshStandardMaterial color="#F43F5E" roughness={0.72} flatShading />
        </mesh>

        {/* Wooden dock extending south into the deep plum sea with twin golden dock lanterns */}
        <group position={[0, 0.14, 2.58]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.1, 1.15]} />
            <meshStandardMaterial color="#7C3F38" roughness={0.82} />
          </mesh>
          {/* Dock support posts */}
          {[
            [-0.28, -0.05, 0.48],
            [0.28, -0.05, 0.48],
            [-0.28, -0.05, -0.1],
            [0.28, -0.05, -0.1],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <cylinderGeometry args={[0.04, 0.04, 0.34, 6]} />
              <meshStandardMaterial color="#5C2D3D" roughness={0.85} />
            </mesh>
          ))}
          {/* Golden dock lanterns */}
          {[-0.28, 0.28].map((lx, idx) => (
            <group key={idx} position={[lx, 0.18, 0.48]}>
              <mesh>
                <sphereGeometry args={[0.065, 10, 10]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#FBBF24"
                  emissiveIntensity={1.8}
                />
              </mesh>
            </group>
          ))}
          <pointLight color="#FBBF24" intensity={1.8} distance={5} position={[0, 0.45, 0.45]} />
        </group>

        {/* Glowing Japanese/Modern Pink Pavilion */}
        <group position={[0, 0.61, -0.1]}>
          {/* Cream stone plinth & steps */}
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.92, 1.0, 0.12, 8]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.55} />
          </mesh>
          {/* Warm glowing interior shoji core */}
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.56, 0.56, 0.56]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#F59E0B"
              emissiveIntensity={1.15}
              transparent
              opacity={0.78}
            />
          </mesh>
          {/* Four pillars */}
          {[
            [-0.48, 0.44, -0.48],
            [0.48, 0.44, -0.48],
            [-0.48, 0.44, 0.48],
            [0.48, 0.44, 0.48],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.055, 0.065, 0.76, 8]} />
              <meshStandardMaterial color="#FFF1F2" roughness={0.45} />
            </mesh>
          ))}
          {/* Tiered swept rose-pink pagoda roof */}
          <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.12, 0.46, 4]} />
            <meshStandardMaterial color="#E11D48" roughness={0.42} flatShading />
          </mesh>
          <mesh position={[0, 1.16, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.66, 0.36, 4]} />
            <meshStandardMaterial color="#F472B6" roughness={0.38} flatShading />
          </mesh>
          {/* Golden finial */}
          <mesh position={[0, 1.38, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial
              color="#FDE68A"
              emissive="#FBBF24"
              emissiveIntensity={1.5}
              metalness={0.6}
            />
          </mesh>

          {/* Hanging warm golden pavilion lantern */}
          <mesh ref={mainLanternRef} position={[0, 0.6, 0.56]}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FBBF24"
              emissiveIntensity={2.0}
            />
          </mesh>
          <pointLight
            color="#FDE68A"
            intensity={3.6}
            distance={10}
            position={[0, 0.65, 0]}
          />
        </group>

        {/* Vibrant cherry-blossom trees framing the Studio Island */}
        <BlossomTree
          position={[-1.4, 0.44, 0.45]}
          scale={1.12}
          phase={0.2}
          primaryCanopy="#F472B6"
          secondaryCanopy="#FBCFE8"
        />
        <BlossomTree
          position={[1.38, 0.44, 0.35]}
          scale={1.02}
          phase={1.4}
          primaryCanopy="#FBCFE8"
          secondaryCanopy="#F472B6"
        />
        <BlossomTree
          position={[-0.95, 0.44, -1.28]}
          scale={0.96}
          phase={2.6}
          primaryCanopy="#F472B6"
          secondaryCanopy="#FBCFE8"
        />
        <BlossomTree
          position={[1.08, 0.44, -1.18]}
          scale={0.88}
          phase={3.8}
          primaryCanopy="#FBCFE8"
          secondaryCanopy="#F472B6"
        />

        {/* Floating "Trishita Acharjee" welcome sign */}
        <Html position={[0, 2.35, 0]} center distanceFactor={16} zIndexRange={[25, 0]}>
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
                : 'border-portfolio-line bg-portfolio-surface/94 text-portfolio-text shadow-rose-sm backdrop-blur-md hover:border-portfolio-pink-strong'
            }`}
          >
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">
              Home Island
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

/** Cute miniature origami paper boat that sails smoothly toward the selected island */
function PaperBoat({ destination }: { destination: [number, number, number] }) {
  const boatRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(0, 0.1, 6.4));
  const currentYaw = useRef(0);

  useFrame((state, delta) => {
    if (!boatRef.current) return;
    const t = state.clock.getElapsedTime();

    const targetVec = new THREE.Vector3(destination[0], 0.1, destination[2]);
    const dir = targetVec.clone().sub(currentPos.current);
    const dist = dir.length();

    if (dist > 0.08) {
      const moveStep = Math.min(dist, delta * 6.8);
      dir.normalize();
      currentPos.current.addScaledVector(dir, moveStep);

      const targetYaw = Math.atan2(dir.x, dir.z);
      let diff = targetYaw - currentYaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentYaw.current += diff * Math.min(1, delta * 6.5);
    }

    const waveBob = Math.sin(t * 2.4) * 0.065;
    const waveTilt = Math.cos(t * 2.1) * 0.07;

    boatRef.current.position.set(
      currentPos.current.x,
      0.1 + waveBob,
      currentPos.current.z
    );
    boatRef.current.rotation.set(
      waveTilt,
      currentYaw.current,
      Math.sin(t * 1.9) * 0.06
    );
  });

  return (
    <group ref={boatRef} position={[0, 0.1, 6.4]} scale={1.35}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.38, 0.14, 0.72]} />
        <meshStandardMaterial color="#FFF1F2" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.11, 0.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.2, 0.34, 4]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.11, -0.45]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.2, 0.34, 4]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.36, 0.02]} castShadow>
        <coneGeometry args={[0.26, 0.56, 3]} />
        <meshStandardMaterial color="#F472B6" roughness={0.38} flatShading />
      </mesh>
      <mesh position={[0, 0.24, 0.3]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#FBBF24"
          emissiveIntensity={1.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[0.4, 0.56, 24]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.68} />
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
      const layout = getIslandLayout(selectedProject);
      const [x, , z] = layout.position;
      const radial = new THREE.Vector3(x, 0, z).normalize();
      // Immersive close-up low camera angle framing the 1.8x island & horizon
      const offsetCam = new THREE.Vector3(x, 0, z)
        .addScaledVector(radial, 8.2)
        .add(new THREE.Vector3(2.2, 4.6, 2.8));
      desiredTarget.current.set(x, 1.35, z);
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
      minDistance={6.5}
      maxDistance={36}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.46}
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
      const fromPos = getIslandLayout(proj).position;
      for (const targetId of proj.connections) {
        const target = map.get(targetId);
        if (!target) continue;
        const pairKey = [proj.id, target.id].sort().join('--');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        const toPos = getIslandLayout(target).position;
        result.push({
          key: pairKey,
          from: [fromPos[0], 0.18, fromPos[2]],
          to: [toPos[0], 0.18, toPos[2]],
          fromId: proj.id,
          toId: target.id,
        });
      }
    }
    return result;
  }, []);

  const boatDestination = useMemo<[number, number, number]>(() => {
    if (!selectedProject) return [0, 0, 6.4];
    const [x, , z] = getIslandLayout(selectedProject).position;
    const len = Math.hypot(x, z) || 1;
    const dockDist = Math.max(3.6, len - 3.9);
    return [(x / len) * dockDist, 0, (z / len) * dockDist];
  }, [selectedProject]);

  return (
    <>
      <fog attach="fog" args={[isDark ? '#6D1439' : '#FECDD3', 38, 86]} />

      <DuskHorizonSky isDark={isDark} />
      <HorizonClouds />

      {/* Warm rose-gold dusk sun + twilight sky bounce lighting */}
      <ambientLight intensity={isDark ? 0.58 : 0.72} color="#FFF1F2" />
      <hemisphereLight
        intensity={isDark ? 0.5 : 0.78}
        color="#FECDD3"
        groundColor="#3B1837"
      />
      {/* Bright rose-gold sunlight creating glossy reflections across the twilight-berry sea */}
      <directionalLight
        position={[18, 13, -36]}
        intensity={isDark ? 1.8 : 2.35}
        color="#FDE68A"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-16, 10, 16]} intensity={0.9} color="#FDA4AF" />

      {/* Floating cherry-blossom petals drifting in the dusk breeze */}
      <Sparkles
        count={90}
        scale={[38, 7, 38]}
        position={[0, 3.2, 0]}
        size={3.6}
        speed={0.32}
        opacity={0.75}
        color="#FBCFE8"
      />

      <TwilightBerrySea isDark={isDark} />

      {/* Faint luminous sea-chart routes over the deep plum ocean */}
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
            color={isHighlighted ? '#FDE68A' : '#FBCFE8'}
            lineWidth={isHighlighted ? 2.2 : 1.1}
            dashed
            dashSize={0.65}
            gapSize={0.45}
            transparent
            opacity={isHighlighted ? 0.85 : 0.28}
          />
        );
      })}

      {/* Larger 1.8x Centerpiece Home Island */}
      <StudioIsland
        isSelectedHome={selectedProject === null}
        onSelectHome={() => onSelect(null)}
      />

      {/* Miniature Paper Boat sailing across the deep twilight sea */}
      <PaperBoat destination={boatDestination} />

      {/* Organic 1.8x Sculpted Project Islands */}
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
        camera={{ position: [0, 7.6, 22.8], fov: 45, near: 0.2, far: 180 }}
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
