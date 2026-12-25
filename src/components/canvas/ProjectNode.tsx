import { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { IslandLandmark, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

export interface IslandLayout {
  position: [number, number, number];
  scale: number;
  rotationY: number;
}

const ORGANIC_ARCHIPELAGO_LAYOUT: Record<string, IslandLayout> = {
  'medical-image-segmentation': {
    position: [1.8, 0, -12.6],
    scale: 1.95,
    rotationY: 0.35,
  },
  'ai-evaluation-pipeline': {
    position: [9.8, 0, -7.8],
    scale: 1.8,
    rotationY: 1.1,
  },
  'local-ai-support-rag': {
    position: [17.2, 0, -2.4],
    scale: 1.72,
    rotationY: 2.2,
  },
  'aegisvault-ai': {
    position: [12.5, 0, 7.8],
    scale: 1.92,
    rotationY: 0.7,
  },
  'sentinelops-autopilot': {
    position: [4.6, 0, 14.8],
    scale: 1.84,
    rotationY: -0.6,
  },
  'stratagate-ai-gateway': {
    position: [-5.2, 0, 11.4],
    scale: 1.78,
    rotationY: 1.5,
  },
  'insightsql-agent': {
    position: [-14.6, 0, 7.4],
    scale: 1.86,
    rotationY: -1.4,
  },
  'cloud-cost-comparison': {
    position: [-14.2, 0, -0.8],
    scale: 1.74,
    rotationY: 0.9,
  },
  'athena-agent': {
    position: [-8.5, 0, -7.2],
    scale: 1.76,
    rotationY: -0.35,
  },
};

export function getIslandLayout(project: ProjectItem): IslandLayout {
  return (
    ORGANIC_ARCHIPELAGO_LAYOUT[project.id] ?? {
      position: project.position,
      scale: 1.8,
      rotationY: 0,
    }
  );
}

interface ProjectNodeProps {
  project: ProjectItem;
  index: number;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onHover: (id: string | null) => void;
  onSelect: (project: ProjectItem) => void;
}

interface BlossomTreeProps {
  position: [number, number, number];
  scale?: number;
  phase?: number;
  primaryCanopy?: string;
  secondaryCanopy?: string;
}

export function BlossomTree({
  position,
  scale = 1,
  phase = 0,
  primaryCanopy = '#F472B6',
  secondaryCanopy = '#FBCFE8',
}: BlossomTreeProps) {
  const crownRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.getElapsedTime();
      crownRef.current.rotation.z = Math.sin(t * 1.45 + phase) * 0.065;
      crownRef.current.rotation.x = Math.cos(t * 1.15 + phase) * 0.04;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Rich plum-bark trunk */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.08, 0.56, 7]} />
        <meshStandardMaterial color="#5C2D3D" roughness={0.85} />
      </mesh>
      {/* Vibrant swaying cherry-blossom canopy */}
      <group ref={crownRef} position={[0, 0.62, 0]}>
        <mesh position={[0, 0.09, 0]} castShadow>
          <dodecahedronGeometry args={[0.31, 0]} />
          <meshStandardMaterial color={primaryCanopy} roughness={0.68} flatShading />
        </mesh>
        <mesh position={[0.17, -0.02, 0.1]} castShadow>
          <dodecahedronGeometry args={[0.23, 0]} />
          <meshStandardMaterial color={secondaryCanopy} roughness={0.68} flatShading />
        </mesh>
        <mesh position={[-0.16, 0.02, -0.09]} castShadow>
          <dodecahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#F472B6" roughness={0.68} flatShading />
        </mesh>
      </group>
    </group>
  );
}

interface LandmarkProps {
  landmark: IslandLandmark;
  accentHex: string;
  active: boolean;
  index: number;
}

function IslandLandmarkMesh({ landmark, accentHex, active, index }: LandmarkProps) {
  const spinRef = useRef<THREE.Group>(null);
  const bobRef = useRef<THREE.Group>(null);
  const secondaryRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (bobRef.current) {
      bobRef.current.position.y = Math.sin(t * 1.8 + index) * 0.06;
    }
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * (active ? 1.35 : 0.55);
    }
    if (secondaryRef.current) {
      secondaryRef.current.rotation.z += delta * (active ? 2.2 : 0.9);
    }
  });

  const glowIntensity = active ? 1.25 : 0.55;

  switch (landmark) {
    case 'lighthouse':
      return (
        <group position={[0, 0.52, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 0.95, 8]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.175, 0.2, 0.2, 8]} />
            <meshStandardMaterial color="#F43F5E" roughness={0.45} />
          </mesh>
          <group ref={spinRef} position={[0, 0.98, 0]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.12, 0.18, 8]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#FBBF24"
                emissiveIntensity={active ? 1.8 : 1.0}
              />
            </mesh>
            <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.19, 0.8, 12, 1, true]} />
              <meshBasicMaterial
                color="#FDE68A"
                transparent
                opacity={active ? 0.38 : 0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
          <mesh position={[0, 1.15, 0]} castShadow>
            <coneGeometry args={[0.19, 0.22, 8]} />
            <meshStandardMaterial color="#BE123C" roughness={0.45} />
          </mesh>
        </group>
      );

    case 'beacon':
      return (
        <group position={[0, 0.55, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 0.45, 6]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.4} />
          </mesh>
          <group ref={bobRef} position={[0, 0.72, 0]}>
            <group ref={spinRef}>
              <mesh castShadow>
                <octahedronGeometry args={[0.25, 0]} />
                <meshStandardMaterial
                  color="#F472B6"
                  emissive={accentHex}
                  emissiveIntensity={glowIntensity}
                  roughness={0.2}
                  metalness={0.4}
                />
              </mesh>
              <mesh rotation={[Math.PI / 3, 0.4, 0]}>
                <torusGeometry args={[0.38, 0.028, 10, 36]} />
                <meshStandardMaterial
                  color="#FBBF24"
                  emissive="#F59E0B"
                  emissiveIntensity={0.55}
                  metalness={0.75}
                  roughness={0.22}
                />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'dome':
      return (
        <group position={[0, 0.48, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.46, 0.3, 12]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <sphereGeometry args={[0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#F472B6"
              emissive="#E11D48"
              emissiveIntensity={active ? 0.5 : 0.2}
              roughness={0.32}
            />
          </mesh>
          <group ref={spinRef} position={[0, 0.78, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#FBBF24"
                emissiveIntensity={glowIntensity}
              />
            </mesh>
          </group>
        </group>
      );

    case 'tower':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 0.76, 6]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.35} metalness={0.2} />
          </mesh>
          <group ref={spinRef} position={[0, 0.9, 0]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#EC4899"
                emissive="#F472B6"
                emissiveIntensity={glowIntensity}
                roughness={0.2}
                metalness={0.45}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.36, 0.025, 10, 32]} />
              <meshStandardMaterial color="#FDE68A" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>
        </group>
      );

    case 'radar':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 0.5, 8]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.45} />
          </mesh>
          <group ref={spinRef} position={[0, 0.62, 0]}>
            <mesh rotation={[Math.PI / 4, 0, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.06, 0.16, 12]} />
              <meshStandardMaterial color="#FBCFE8" roughness={0.3} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.16, 0.14]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F59E0B"
                emissiveIntensity={active ? 1.5 : 0.85}
              />
            </mesh>
          </group>
        </group>
      );

    case 'portal':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[-0.28, 0.34, 0]} castShadow>
            <boxGeometry args={[0.12, 0.7, 0.12]} />
            <meshStandardMaterial color="#E11D48" roughness={0.42} />
          </mesh>
          <mesh position={[0.28, 0.34, 0]} castShadow>
            <boxGeometry args={[0.12, 0.7, 0.12]} />
            <meshStandardMaterial color="#E11D48" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.84, 0.12, 0.16]} />
            <meshStandardMaterial color="#BE123C" roughness={0.4} />
          </mesh>
          <group ref={bobRef} position={[0, 0.36, 0]}>
            <group ref={spinRef}>
              <mesh>
                <torusGeometry args={[0.18, 0.036, 10, 28]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#FBBF24"
                  emissiveIntensity={glowIntensity}
                />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'windmill':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.28, 0.74, 8]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <coneGeometry args={[0.22, 0.24, 8]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.42} />
          </mesh>
          <mesh ref={secondaryRef} position={[0, 0.62, 0.21]}>
            <group>
              {[0, Math.PI / 2].map((rot) => (
                <mesh key={rot} rotation={[0, 0, rot]} castShadow>
                  <boxGeometry args={[0.88, 0.09, 0.03]} />
                  <meshStandardMaterial color="#FBCFE8" roughness={0.35} />
                </mesh>
              ))}
            </group>
          </mesh>
        </group>
      );

    case 'compass':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.34, 0.26, 8]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.45} />
          </mesh>
          <group ref={bobRef} position={[0, 0.56, 0]}>
            <group ref={spinRef}>
              <mesh>
                <torusGeometry args={[0.3, 0.032, 10, 32]} />
                <meshStandardMaterial color="#FBBF24" metalness={0.75} roughness={0.22} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.24, 0.025, 10, 32]} />
                <meshStandardMaterial color="#F472B6" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color="#FBCFE8"
                  emissive="#F472B6"
                  emissiveIntensity={glowIntensity}
                />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'holocube':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 0.26, 6]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.45} />
          </mesh>
          <group ref={bobRef} position={[0, 0.56, 0]}>
            <group ref={spinRef}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 0.32, 0.32]} />
                <meshStandardMaterial
                  color="#F43F5E"
                  emissive="#F472B6"
                  emissiveIntensity={glowIntensity}
                  transparent
                  opacity={0.88}
                  roughness={0.18}
                />
              </mesh>
              <mesh rotation={[0.4, 0.4, 0.2]}>
                <boxGeometry args={[0.42, 0.42, 0.42]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  wireframe
                  emissive="#FBBF24"
                  emissiveIntensity={0.7}
                />
              </mesh>
            </group>
          </group>
        </group>
      );
  }
}

export function ProjectNode({
  project,
  index,
  isSelected,
  isHovered,
  isDimmed,
  onHover,
  onSelect,
}: ProjectNodeProps) {
  const islandRef = useRef<THREE.Group>(null);
  const foamInnerRef = useRef<THREE.Mesh>(null);
  const foamOuterRef = useRef<THREE.Mesh>(null);
  const [localHover, setLocalHover] = useState(false);

  const layout = getIslandLayout(project);
  const active = isSelected || isHovered || localHover;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (islandRef.current) {
      islandRef.current.position.y = Math.sin(t * 0.9 + index * 1.1) * 0.04;
      const mult = isSelected ? 1.09 : active ? 1.04 : isDimmed ? 0.92 : 1.0;
      const targetScale = layout.scale * mult;
      const nextScale = THREE.MathUtils.lerp(
        islandRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 6)
      );
      islandRef.current.scale.setScalar(nextScale);
    }

    if (foamInnerRef.current) {
      const pulse = layout.scale * (1 + Math.sin(t * 2.1 + index) * 0.035);
      foamInnerRef.current.scale.set(pulse, pulse, 1);
    }
    if (foamOuterRef.current) {
      const pulse2 = layout.scale * (1 + Math.cos(t * 1.8 + index) * 0.045);
      foamOuterRef.current.scale.set(pulse2, pulse2, 1);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const canPlayHover =
      typeof navigator === 'undefined' ||
      !('userActivation' in navigator) ||
      navigator.userActivation.hasBeenActive;
    if (!localHover && canPlayHover) {
      soundEngine.playHover();
    }
    setLocalHover(true);
    onHover(project.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setLocalHover(false);
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    soundEngine.playClick();
    soundEngine.playArrivalChime();
    onSelect(project);
  };

  return (
    <group position={layout.position}>
      {/* Crisp white animated shore-foam rings against the deep plum sea */}
      <mesh
        ref={foamInnerRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0]}
        scale={layout.scale}
      >
        <ringGeometry args={[1.66, 1.86, 42]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={active ? 0.96 : 0.82}
        />
      </mesh>
      <mesh
        ref={foamOuterRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        scale={layout.scale}
      >
        <ringGeometry args={[1.95, 2.07, 42]} />
        <meshBasicMaterial
          color="#FBCFE8"
          transparent
          opacity={active ? 0.55 : 0.32}
        />
      </mesh>

      <group
        ref={islandRef}
        scale={layout.scale}
        rotation={[0, layout.rotationY, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Warm cream-sand beach (#FFF1F2) */}
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.54, 1.74, 0.25, 16]} />
          <meshStandardMaterial color="#FFF1F2" roughness={0.85} flatShading />
        </mesh>

        {/* Soft rose-terracotta meadow terrace 1 (#FB7185) */}
        <mesh position={[0, 0.29, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.22, 1.44, 0.24, 14]} />
          <meshStandardMaterial
            color={active ? '#F43F5E' : '#FB7185'}
            roughness={0.76}
            flatShading
          />
        </mesh>

        {/* Soft rose-terracotta upper plateau (#F43F5E) */}
        <mesh position={[0, 0.45, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.8, 1.06, 0.2, 12]} />
          <meshStandardMaterial
            color={active ? '#E11D48' : '#F43F5E'}
            roughness={0.72}
            flatShading
          />
        </mesh>

        {/* Vibrant cherry-blossom pink trees (#F472B6 & #FBCFE8) */}
        <BlossomTree
          position={[0.86, 0.36, 0.34]}
          scale={0.9}
          phase={index}
          primaryCanopy="#F472B6"
          secondaryCanopy="#FBCFE8"
        />
        <BlossomTree
          position={[-0.78, 0.36, -0.45]}
          scale={0.76}
          phase={index + 1.7}
          primaryCanopy="#FBCFE8"
          secondaryCanopy="#F472B6"
        />
        <BlossomTree
          position={[-0.55, 0.36, 0.72]}
          scale={0.65}
          phase={index + 3.1}
          primaryCanopy="#F472B6"
          secondaryCanopy="#FBCFE8"
        />

        {/* Unique miniature 3D landmark */}
        <IslandLandmarkMesh
          landmark={project.landmark}
          accentHex={project.accentHex}
          active={active}
          index={index}
        />

        {/* Rose-gold warm beacon light on hover/select */}
        {active && (
          <pointLight
            color="#FDE68A"
            intensity={isSelected ? 3.0 : 1.8}
            distance={7}
            position={[0, 1.8, 0]}
          />
        )}

        {/* Crisp floating HTML island nameplate */}
        <Html
          position={[0, 2.25, 0]}
          center
          distanceFactor={16}
          zIndexRange={[20, 0]}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              soundEngine.playArrivalChime();
              onSelect(project);
            }}
            onMouseEnter={() => {
              if (
                typeof navigator === 'undefined' ||
                !('userActivation' in navigator) ||
                navigator.userActivation.hasBeenActive
              ) {
                soundEngine.playHover();
              }
              onHover(project.id);
            }}
            onMouseLeave={() => onHover(null)}
            className={`group flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-left transition-all duration-200 select-none whitespace-nowrap ${
              isDimmed ? 'opacity-40' : 'opacity-100'
            } ${
              isSelected
                ? 'scale-110 border-portfolio-pink-strong bg-portfolio-pink-strong text-white shadow-rose'
                : active
                  ? 'scale-105 border-portfolio-pink-strong bg-portfolio-surface text-portfolio-text shadow-rose-sm'
                  : 'border-portfolio-line bg-portfolio-surface/92 text-portfolio-text backdrop-blur-md hover:border-portfolio-pink-strong'
            }`}
          >
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: isSelected ? '#FFFFFF' : '#F43F5E',
                boxShadow: '0 0 8px #F472B6',
              }}
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider opacity-75">
              {project.code}
            </span>
            <span className="text-xs font-semibold tracking-tight">
              {project.shortLabel}
            </span>
          </button>
        </Html>
      </group>
    </group>
  );
}
