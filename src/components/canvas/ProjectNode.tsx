import { useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandLandmark, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface KineticSculptureProps {
  activeProject: ProjectItem | null;
  activeIndex: number;
  isSelected: boolean;
  position?: [number, number, number];
  onSculptureClick: () => void;
}

function renderCoreGeometry(landmark: IslandLandmark | null) {
  switch (landmark) {
    case 'beacon':
      return <octahedronGeometry args={[0.88, 0]} />;
    case 'dome':
      return <icosahedronGeometry args={[0.86, 0]} />;
    case 'tower':
      return <dodecahedronGeometry args={[0.84, 0]} />;
    case 'radar':
      return <torusKnotGeometry args={[0.56, 0.19, 110, 18]} />;
    case 'portal':
      return <torusGeometry args={[0.68, 0.22, 24, 64]} />;
    case 'lighthouse':
      return <octahedronGeometry args={[0.92, 1]} />;
    case 'windmill':
      return <boxGeometry args={[1.05, 1.05, 1.05]} />;
    case 'compass':
      return <tetrahedronGeometry args={[1.02, 0]} />;
    case 'holocube':
      return <icosahedronGeometry args={[0.88, 1]} />;
    default:
      return <octahedronGeometry args={[0.88, 0]} />;
  }
}

export function KineticSculpture({
  activeProject,
  activeIndex,
  isSelected,
  position = [1.45, 0, 0],
  onSculptureClick,
}: KineticSculptureProps) {
  const sculptureGroupRef = useRef<THREE.Group>(null);
  const outerCrystalRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const crystalMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const innerMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const [hovered, setHovered] = useState(false);

  const targetColor = useMemo(() => {
    const hex = activeProject?.accentHex ?? '#F472B6';
    return new THREE.Color(hex);
  }, [activeProject]);

  const currentColor = useRef(new THREE.Color('#F472B6'));
  const speedScalar = useRef(1);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const hasActive = activeProject !== null;

    // Smoothly interpolate glow color and kinetic velocity
    currentColor.current.lerp(targetColor, Math.min(1, delta * 4.5));
    const desiredSpeed = isSelected ? 1.85 : hasActive || hovered ? 1.45 : 0.75;
    speedScalar.current = THREE.MathUtils.lerp(
      speedScalar.current,
      desiredSpeed,
      Math.min(1, delta * 3.5)
    );

    if (crystalMatRef.current) {
      crystalMatRef.current.color.copy(currentColor.current);
      crystalMatRef.current.emissive.copy(currentColor.current);
      crystalMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        crystalMatRef.current.emissiveIntensity,
        isSelected ? 0.55 : hasActive || hovered ? 0.42 : 0.22,
        Math.min(1, delta * 4)
      );
    }

    if (innerMatRef.current) {
      innerMatRef.current.emissive.copy(currentColor.current);
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.copy(currentColor.current);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        isSelected ? 4.2 : hasActive || hovered ? 3.2 : 2.1,
        Math.min(1, delta * 4)
      );
    }

    // Levitation + scale response
    if (sculptureGroupRef.current) {
      const hoverLift = hasActive ? 0.14 : 0;
      const targetY = 1.92 + hoverLift + Math.sin(t * 1.25) * 0.1;
      sculptureGroupRef.current.position.y = THREE.MathUtils.lerp(
        sculptureGroupRef.current.position.y,
        targetY,
        Math.min(1, delta * 4)
      );

      const targetScale = isSelected ? 1.12 : hovered ? 1.06 : 1.0;
      const nextScale = THREE.MathUtils.lerp(
        sculptureGroupRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 5)
      );
      sculptureGroupRef.current.scale.setScalar(nextScale);
    }

    // Kinetic core rotation shifts smoothly by project index
    const tiltBias = activeIndex >= 0 ? (activeIndex % 5) * 0.22 : 0;
    if (outerCrystalRef.current) {
      outerCrystalRef.current.rotation.y += delta * 0.42 * speedScalar.current;
      outerCrystalRef.current.rotation.x = THREE.MathUtils.lerp(
        outerCrystalRef.current.rotation.x,
        0.24 + tiltBias + Math.sin(t * 0.6) * 0.12,
        Math.min(1, delta * 3.5)
      );
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.65 * speedScalar.current;
      innerCoreRef.current.rotation.z += delta * 0.35 * speedScalar.current;
    }

    // Orbiting brushed-metal & rose-glass rings
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.48 * speedScalar.current;
      ring1Ref.current.rotation.x = THREE.MathUtils.lerp(
        ring1Ref.current.rotation.x,
        Math.PI / 2.7 + tiltBias * 0.35,
        Math.min(1, delta * 3)
      );
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.38 * speedScalar.current;
      ring2Ref.current.rotation.y = THREE.MathUtils.lerp(
        ring2Ref.current.rotation.y,
        0.45 - tiltBias * 0.25,
        Math.min(1, delta * 3)
      );
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += delta * 0.32 * speedScalar.current;
      ring3Ref.current.rotation.y += delta * 0.24 * speedScalar.current;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (
      !hovered &&
      (typeof navigator === 'undefined' ||
        !('userActivation' in navigator) ||
        navigator.userActivation.hasBeenActive)
    ) {
      soundEngine.playHover();
    }
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    soundEngine.playClick();
    soundEngine.playArrivalChime();
    onSculptureClick();
  };

  return (
    <group position={position}>
      {/* Sleek architectural museum pedestal plinth */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.05, 1.18, 0.56, 48]} />
          <meshStandardMaterial color="#210E26" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Brushed rose-gold plinth inlay ring */}
        <mesh position={[0, 0.57, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.04, 0.022, 16, 64]} />
          <meshStandardMaterial
            color="#FDA4AF"
            emissive="#F472B6"
            emissiveIntensity={0.45}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
        {/* Plinth base shadow ring */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.18, 1.48, 48]} />
          <meshBasicMaterial color="#F472B6" transparent opacity={0.14} />
        </mesh>
      </group>

      {/* Levitating Crystalline Rose-Glass & Brushed-Metal Kinetic Sculpture */}
      <group
        ref={sculptureGroupRef}
        position={[0, 1.92, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Outer translucent rose-glass crystal */}
        <mesh ref={outerCrystalRef} castShadow>
          {renderCoreGeometry(activeProject?.landmark ?? null)}
          <meshPhysicalMaterial
            ref={crystalMatRef}
            color="#F472B6"
            emissive="#F472B6"
            emissiveIntensity={0.24}
            roughness={0.08}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.06}
            reflectivity={1}
            ior={1.48}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Inner brushed-metal wireframe armature */}
        <mesh ref={innerCoreRef} scale={0.56}>
          <icosahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial
            ref={innerMatRef}
            color="#FCE7F3"
            emissive="#FDA4AF"
            emissiveIntensity={0.75}
            metalness={0.92}
            roughness={0.18}
            wireframe
          />
        </mesh>

        {/* Inner warm rose-pearl heart */}
        <mesh scale={0.24}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#FFF1F2"
            emissive="#FDA4AF"
            emissiveIntensity={1.6}
            metalness={0.5}
            roughness={0.15}
          />
        </mesh>

        {/* Orbiting Glass Ring 1 */}
        <group ref={ring1Ref} rotation={[Math.PI / 2.7, 0.25, 0]}>
          <mesh>
            <torusGeometry args={[1.38, 0.024, 18, 96]} />
            <meshPhysicalMaterial
              color="#FDA4AF"
              emissive="#F472B6"
              emissiveIntensity={0.35}
              metalness={0.65}
              roughness={0.14}
              clearcoat={1}
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh position={[1.38, 0, 0]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial
              color="#FFF1F2"
              emissive="#F472B6"
              emissiveIntensity={1.3}
            />
          </mesh>
        </group>

        {/* Orbiting Brushed-Metal Ring 2 */}
        <group ref={ring2Ref} rotation={[-Math.PI / 3.2, 0.45, 0]}>
          <mesh>
            <torusGeometry args={[1.64, 0.016, 16, 96]} />
            <meshStandardMaterial
              color="#E2C2D4"
              emissive="#FDA4AF"
              emissiveIntensity={0.22}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[-1.64, 0, 0]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial
              color="#FDE68A"
              emissive="#F0C48A"
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>

        {/* Orbiting Delicate Rose-Glass Ring 3 */}
        <group ref={ring3Ref} rotation={[0.5, 0.9, 0.3]}>
          <mesh>
            <torusGeometry args={[1.92, 0.012, 14, 96]} />
            <meshPhysicalMaterial
              color="#FBCFE8"
              emissive="#F472B6"
              emissiveIntensity={0.28}
              roughness={0.1}
              metalness={0.35}
              transparent
              opacity={0.58}
            />
          </mesh>
        </group>

        {/* Local sculptural glow */}
        <pointLight
          ref={rimLightRef}
          color="#F472B6"
          intensity={2.4}
          distance={7}
          decay={2}
        />
      </group>
    </group>
  );
}
