import { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { IslandLandmark, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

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
  petalColor?: string;
}

export function BlossomTree({
  position,
  scale = 1,
  phase = 0,
  petalColor = '#F9A8D4',
}: BlossomTreeProps) {
  const crownRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.getElapsedTime();
      crownRef.current.rotation.z = Math.sin(t * 1.4 + phase) * 0.06;
      crownRef.current.rotation.x = Math.cos(t * 1.1 + phase) * 0.04;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 0.56, 7]} />
        <meshStandardMaterial color="#8B5E6B" roughness={0.88} />
      </mesh>
      {/* Swaying blossom foliage puffs */}
      <group ref={crownRef} position={[0, 0.62, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <dodecahedronGeometry args={[0.29, 0]} />
          <meshStandardMaterial color={petalColor} roughness={0.75} flatShading />
        </mesh>
        <mesh position={[0.16, -0.02, 0.09]} castShadow>
          <dodecahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial color="#FBCFE8" roughness={0.75} flatShading />
        </mesh>
        <mesh position={[-0.15, 0.01, -0.08]} castShadow>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#F472B6" roughness={0.75} flatShading />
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
      spinRef.current.rotation.y += delta * (active ? 1.3 : 0.55);
    }
    if (secondaryRef.current) {
      secondaryRef.current.rotation.z += delta * (active ? 2.2 : 0.9);
    }
  });

  const glowIntensity = active ? 0.95 : 0.35;

  switch (landmark) {
    case 'lighthouse':
      return (
        <group position={[0, 0.52, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 0.95, 8]} />
            <meshStandardMaterial color="#FFF1F6" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.175, 0.2, 0.2, 8]} />
            <meshStandardMaterial color="#F472B6" roughness={0.45} />
          </mesh>
          <group ref={spinRef} position={[0, 0.98, 0]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.12, 0.18, 8]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F0C48A"
                emissiveIntensity={active ? 1.6 : 0.85}
              />
            </mesh>
            <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.18, 0.75, 12, 1, true]} />
              <meshBasicMaterial
                color="#FDE68A"
                transparent
                opacity={active ? 0.34 : 0.16}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
          <mesh position={[0, 1.15, 0]} castShadow>
            <coneGeometry args={[0.19, 0.22, 8]} />
            <meshStandardMaterial color="#E8759F" roughness={0.5} />
          </mesh>
        </group>
      );

    case 'beacon':
      return (
        <group position={[0, 0.55, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 0.45, 6]} />
            <meshStandardMaterial color="#FCE7F3" roughness={0.4} />
          </mesh>
          <group ref={bobRef} position={[0, 0.72, 0]}>
            <group ref={spinRef}>
              <mesh castShadow>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial
                  color={accentHex}
                  emissive={accentHex}
                  emissiveIntensity={glowIntensity}
                  roughness={0.2}
                  metalness={0.35}
                />
              </mesh>
              <mesh rotation={[Math.PI / 3, 0.4, 0]}>
                <torusGeometry args={[0.38, 0.025, 10, 36]} />
                <meshStandardMaterial
                  color="#F0C48A"
                  emissive="#F0C48A"
                  emissiveIntensity={0.4}
                  metalness={0.7}
                  roughness={0.25}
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
            <meshStandardMaterial color="#FFF5F9" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <sphereGeometry args={[0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#F2A6C4"
              emissive="#F472B6"
              emissiveIntensity={active ? 0.45 : 0.15}
              roughness={0.35}
            />
          </mesh>
          <group ref={spinRef} position={[0, 0.78, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F0C48A"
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
            <meshStandardMaterial color="#FBCFE8" roughness={0.35} metalness={0.2} />
          </mesh>
          <group ref={spinRef} position={[0, 0.9, 0]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#EC4899"
                emissive="#F472B6"
                emissiveIntensity={glowIntensity}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.36, 0.025, 10, 32]} />
              <meshStandardMaterial color="#FFF1F6" metalness={0.6} roughness={0.2} />
            </mesh>
          </group>
        </group>
      );

    case 'radar':
      return (
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 0.5, 8]} />
            <meshStandardMaterial color="#F3E8FF" roughness={0.45} />
          </mesh>
          <group ref={spinRef} position={[0, 0.62, 0]}>
            <mesh rotation={[Math.PI / 4, 0, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.06, 0.16, 12]} />
              <meshStandardMaterial color="#C9AFDA" roughness={0.3} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.16, 0.14]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial
                color="#F472B6"
                emissive="#F472B6"
                emissiveIntensity={active ? 1.4 : 0.7}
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
            <meshStandardMaterial color="#F472B6" roughness={0.45} />
          </mesh>
          <mesh position={[0.28, 0.34, 0]} castShadow>
            <boxGeometry args={[0.12, 0.7, 0.12]} />
            <meshStandardMaterial color="#F472B6" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.82, 0.12, 0.16]} />
            <meshStandardMaterial color="#E8759F" roughness={0.4} />
          </mesh>
          <group ref={bobRef} position={[0, 0.36, 0]}>
            <group ref={spinRef}>
              <mesh>
                <torusGeometry args={[0.18, 0.035, 10, 28]} />
                <meshStandardMaterial
                  color="#F0C48A"
                  emissive="#F0C48A"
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
            <meshStandardMaterial color="#FFF5F9" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <coneGeometry args={[0.22, 0.24, 8]} />
            <meshStandardMaterial color="#F0C48A" roughness={0.45} />
          </mesh>
          <mesh ref={secondaryRef} position={[0, 0.62, 0.21]}>
            <group>
              {[0, Math.PI / 2].map((rot) => (
                <mesh key={rot} rotation={[0, 0, rot]} castShadow>
                  <boxGeometry args={[0.88, 0.09, 0.03]} />
                  <meshStandardMaterial color="#FBCFE8" roughness={0.4} />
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
            <meshStandardMaterial color="#FCE7F3" roughness={0.45} />
          </mesh>
          <group ref={bobRef} position={[0, 0.56, 0]}>
            <group ref={spinRef}>
              <mesh>
                <torusGeometry args={[0.3, 0.03, 10, 32]} />
                <meshStandardMaterial color="#F0C48A" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.24, 0.025, 10, 32]} />
                <meshStandardMaterial color="#F472B6" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color="#F2A6C4"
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
            <meshStandardMaterial color="#FCE7F3" roughness={0.45} />
          </mesh>
          <group ref={bobRef} position={[0, 0.56, 0]}>
            <group ref={spinRef}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 0.32, 0.32]} />
                <meshStandardMaterial
                  color="#F472B6"
                  emissive="#E8759F"
                  emissiveIntensity={glowIntensity}
                  transparent
                  opacity={0.85}
                  roughness={0.18}
                />
              </mesh>
              <mesh rotation={[0.4, 0.4, 0.2]}>
                <boxGeometry args={[0.42, 0.42, 0.42]} />
                <meshStandardMaterial
                  color="#FFF1F6"
                  wireframe
                  emissive="#F2A6C4"
                  emissiveIntensity={0.6}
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
  const foamRef = useRef<THREE.Mesh>(null);
  const [localHover, setLocalHover] = useState(false);

  const active = isSelected || isHovered || localHover;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (islandRef.current) {
      // Very gentle sea-level bobbing
      islandRef.current.position.y = Math.sin(t * 0.9 + index * 1.1) * 0.035;
      const targetScale = isSelected ? 1.12 : active ? 1.06 : isDimmed ? 0.9 : 1.0;
      const nextScale = THREE.MathUtils.lerp(
        islandRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 6)
      );
      islandRef.current.scale.setScalar(nextScale);
    }

    if (foamRef.current) {
      const pulse = 1 + Math.sin(t * 2.1 + index) * 0.045;
      foamRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!localHover) {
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

  // Angle for tree placement variation per island
  const treeAngle = (index * 1.7) % (Math.PI * 2);
  const treeA: [number, number, number] = [
    Math.cos(treeAngle) * 0.85,
    0.34,
    Math.sin(treeAngle) * 0.85,
  ];
  const treeB: [number, number, number] = [
    Math.cos(treeAngle + 2.4) * 0.78,
    0.34,
    Math.sin(treeAngle + 2.4) * 0.78,
  ];

  return (
    <group position={project.position}>
      {/* Animated white shore-foam ring on the ocean surface */}
      <mesh
        ref={foamRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
      >
        <ringGeometry args={[1.64, 1.88, 36]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={active ? 0.85 : 0.58}
        />
      </mesh>

      <group
        ref={islandRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Warm sandy blush beach base */}
        <mesh position={[0, 0.09, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.52, 1.72, 0.24, 14]} />
          <meshStandardMaterial color="#FDE4CF" roughness={0.88} flatShading />
        </mesh>

        {/* Terraced pink-meadow hill 1 */}
        <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.18, 1.4, 0.24, 12]} />
          <meshStandardMaterial
            color={active ? '#F9A8D4' : '#FBCFE8'}
            roughness={0.82}
            flatShading
          />
        </mesh>

        {/* Terraced pink-meadow hill 2 (crown plateau) */}
        <mesh position={[0, 0.44, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.76, 1.02, 0.2, 10]} />
          <meshStandardMaterial
            color={active ? '#F472B6' : '#F9A8D4'}
            roughness={0.78}
            flatShading
          />
        </mesh>

        {/* Swaying cherry-blossom trees */}
        <BlossomTree
          position={treeA}
          scale={0.85}
          phase={index}
          petalColor="#F9A8D4"
        />
        <BlossomTree
          position={treeB}
          scale={0.68}
          phase={index + 1.5}
          petalColor="#FBCFE8"
        />

        {/* Unique miniature 3D landmark */}
        <IslandLandmarkMesh
          landmark={project.landmark}
          accentHex={project.accentHex}
          active={active}
          index={index}
        />

        {/* Selection / hover warm glow */}
        {active && (
          <pointLight
            color={project.accentHex}
            intensity={isSelected ? 2.4 : 1.5}
            distance={5}
            position={[0, 1.6, 0]}
          />
        )}

        {/* Crisp floating HTML island nameplate */}
        <Html
          position={[0, 2.05, 0]}
          center
          distanceFactor={15}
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
              soundEngine.playHover();
              onHover(project.id);
            }}
            onMouseLeave={() => onHover(null)}
            className={`group flex items-center gap-2 rounded-full border px-3 py-1.5 text-left transition-all duration-200 select-none whitespace-nowrap ${
              isDimmed ? 'opacity-40' : 'opacity-100'
            } ${
              isSelected
                ? 'scale-110 border-portfolio-pink-strong bg-portfolio-pink-strong text-white shadow-rose'
                : active
                  ? 'scale-105 border-portfolio-pink-strong bg-portfolio-surface text-portfolio-text shadow-rose-sm'
                  : 'border-portfolio-line bg-portfolio-surface/90 text-portfolio-text backdrop-blur-md hover:border-portfolio-pink-strong'
            }`}
          >
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: isSelected ? '#FFFFFF' : project.accentHex,
                boxShadow: `0 0 8px ${project.accentHex}`,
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
