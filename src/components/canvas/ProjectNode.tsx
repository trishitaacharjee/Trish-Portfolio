import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface GalleryDisplayProps {
  activeProject: ProjectItem | null;
  activeIndex: number;
  isSelected: boolean;
  position?: [number, number, number];
  onSculptureClick: () => void;
}

/** Generate a realistic honed rose-marble texture for the plinth */
function createRoseMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#FDF2F8');
    grad.addColorStop(0.5, '#FCE7F3');
    grad.addColorStop(1, '#FBCFE8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft organic rose-quartz & warm taupe marble veins
    for (let v = 0; v < 22; v++) {
      ctx.beginPath();
      let x = (v * 73) % 512;
      let y = 0;
      ctx.moveTo(x, y);
      for (let step = 0; step < 18; step++) {
        x += Math.sin(step * 0.7 + v) * 26 + ((v % 3) - 1) * 10;
        y += 30;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        v % 3 === 0
          ? 'rgba(244, 114, 182, 0.16)'
          : v % 2 === 0
            ? 'rgba(190, 24, 93, 0.08)'
            : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1 + (v % 4) * 0.85;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/** Paint crisp high-resolution editorial project typography & geometric preview onto canvas */
function paintProjectCanvas(
  canvas: HTMLCanvasElement,
  project: ProjectItem | null,
  index: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle translucent glass vignette so typography reads crisply over the live shader
  const overlayGrad = ctx.createLinearGradient(0, 0, 0, h);
  overlayGrad.addColorStop(0, 'rgba(255, 245, 250, 0.18)');
  overlayGrad.addColorStop(0.55, 'rgba(42, 14, 38, 0.28)');
  overlayGrad.addColorStop(1, 'rgba(30, 10, 28, 0.72)');
  ctx.fillStyle = overlayGrad;
  ctx.fillRect(0, 0, w, h);

  // Inner architectural hairline border
  ctx.strokeStyle = 'rgba(255, 241, 242, 0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  if (!project) {
    // Studio default state
    ctx.fillStyle = 'rgba(255, 241, 242, 0.85)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('GALLERY // STUDIO 00', 68, 96);

    ctx.fillStyle = '#FFF1F2';
    ctx.font = '700 132px Inter, sans-serif';
    ctx.fillText('TA', 64, 280);

    ctx.fillStyle = '#FFF1F2';
    ctx.font = '700 44px Inter, sans-serif';
    ctx.fillText('AI Systems,', 68, h - 250);
    ctx.fillText('Vision & Cloud.', 68, h - 196);

    ctx.fillStyle = 'rgba(253, 205, 211, 0.92)';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText('SELECT A WORK TO INSPECT →', 68, h - 98);
    return;
  }

  const numStr = String(index + 1).padStart(2, '0');

  // Top metadata row
  ctx.fillStyle = 'rgba(255, 241, 242, 0.88)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`NO. ${numStr}`, 68, 96);

  // Category pill on top-right
  const catText = project.category.toUpperCase();
  ctx.font = '600 19px "JetBrains Mono", monospace';
  const catWidth = ctx.measureText(catText).width + 36;
  ctx.fillStyle = 'rgba(255, 241, 242, 0.22)';
  ctx.beginPath();
  ctx.roundRect(w - 68 - catWidth, 66, catWidth, 42, 21);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 241, 242, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#FFF1F2';
  ctx.fillText(catText, w - 68 - catWidth + 18, 94);

  // Monumental translucent index watermark
  ctx.fillStyle = 'rgba(255, 241, 242, 0.16)';
  ctx.font = '700 210px Inter, sans-serif';
  ctx.fillText(numStr, 58, 340);

  // Minimalist architectural waveform / node emblem unique to each project
  ctx.save();
  ctx.translate(w - 150, 260);
  ctx.strokeStyle = 'rgba(255, 241, 242, 0.65)';
  ctx.lineWidth = 2.5;
  for (let r = 1; r <= 3; r++) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 26, (index * 0.6) % Math.PI, Math.PI * 1.6 + r * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#FFF1F2';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp Project Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 52px Inter, sans-serif';
  const titleLines = wrapLines(ctx, project.title, w - 136, 3);
  const titleStartY = h - 330 - (titleLines.length - 1) * 58;
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 68, titleStartY + i * 60);
  });

  // Short summary snippet
  ctx.fillStyle = 'rgba(252, 231, 243, 0.88)';
  ctx.font = '400 23px Inter, sans-serif';
  const summaryLines = wrapLines(ctx, project.summary, w - 136, 2);
  summaryLines.forEach((line, i) => {
    ctx.fillText(line, 68, h - 208 + i * 32);
  });

  // Bottom tech stack tags
  let chipX = 68;
  const chipY = h - 112;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  for (const tech of project.techStack.slice(0, 3)) {
    const label = tech.toUpperCase();
    const bw = ctx.measureText(label).width + 24;
    if (chipX + bw > w - 68) break;
    ctx.fillStyle = 'rgba(255, 241, 242, 0.16)';
    ctx.beginPath();
    ctx.roundRect(chipX, chipY, bw, 36, 8);
    ctx.fill();
    ctx.fillStyle = '#FFF1F2';
    ctx.fillText(label, chipX + 12, chipY + 24);
    chipX += bw + 10;
  }
}

export function KineticSculpture({
  activeProject,
  activeIndex,
  isSelected,
  position = [1.55, 0, 0],
  onSculptureClick,
}: GalleryDisplayProps) {
  const frameGroupRef = useRef<THREE.Group>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);
  const matARef = useRef<THREE.MeshBasicMaterial>(null);
  const matBRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const marbleTexture = useMemo(() => createRoseMarbleTexture(), []);

  // Generative fluid rose-quartz shader uniforms
  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSeed: { value: 0 },
      uColorA: { value: new THREE.Color('#F472B6') },
      uColorB: { value: new THREE.Color('#FDA4AF') },
      uColorC: { value: new THREE.Color('#4C1D3D') },
    }),
    []
  );

  // Double-buffered canvas textures for smooth crossfades between projects
  const bufferState = useMemo(() => {
    const canvasA = document.createElement('canvas');
    canvasA.width = 768;
    canvasA.height = 960;
    const canvasB = document.createElement('canvas');
    canvasB.width = 768;
    canvasB.height = 960;

    paintProjectCanvas(canvasA, null, -1);

    const texA = new THREE.CanvasTexture(canvasA);
    texA.colorSpace = THREE.SRGBColorSpace;
    const texB = new THREE.CanvasTexture(canvasB);
    texB.colorSpace = THREE.SRGBColorSpace;

    return {
      canvasA,
      canvasB,
      texA,
      texB,
      showingA: true,
      blend: 0, // 0 = A visible, 1 = B visible
      lastId: '__init__',
    };
  }, []);

  const targetColors = useMemo(() => {
    const idx = activeIndex >= 0 ? activeIndex : 0;
    const palettes: Array<[string, string, string]> = [
      ['#F472B6', '#FBCFE8', '#581C4F'],
      ['#EC4899', '#FDA4AF', '#4A1844'],
      ['#FB7185', '#FDE68A', '#4C1D3D'],
      ['#C9AFDA', '#F472B6', '#3B1837'],
      ['#F43F5E', '#FECDD3', '#50173C'],
    ];
    const [a, b, c] = palettes[idx % palettes.length];
    return {
      a: new THREE.Color(activeProject?.accentHex ?? a),
      b: new THREE.Color(b),
      c: new THREE.Color(c),
      seed: idx * 1.37 + 0.5,
    };
  }, [activeProject, activeIndex]);

  useEffect(() => {
    const nextId = activeProject?.id ?? '__default__';
    if (nextId === bufferState.lastId) return;
    bufferState.lastId = nextId;

    if (bufferState.showingA) {
      paintProjectCanvas(bufferState.canvasB, activeProject, activeIndex);
      bufferState.texB.needsUpdate = true;
      bufferState.showingA = false;
    } else {
      paintProjectCanvas(bufferState.canvasA, activeProject, activeIndex);
      bufferState.texA.needsUpdate = true;
      bufferState.showingA = true;
    }
  }, [activeProject, activeIndex, bufferState]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Advance generative shader & smoothly interpolate colors
    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uTime.value = t;
      shaderMatRef.current.uniforms.uSeed.value = THREE.MathUtils.lerp(
        shaderMatRef.current.uniforms.uSeed.value,
        targetColors.seed,
        Math.min(1, delta * 3.5)
      );
      (shaderMatRef.current.uniforms.uColorA.value as THREE.Color).lerp(
        targetColors.a,
        Math.min(1, delta * 4.2)
      );
      (shaderMatRef.current.uniforms.uColorB.value as THREE.Color).lerp(
        targetColors.b,
        Math.min(1, delta * 4.2)
      );
      (shaderMatRef.current.uniforms.uColorC.value as THREE.Color).lerp(
        targetColors.c,
        Math.min(1, delta * 4.2)
      );
    }

    // Crossfade double-buffered canvas overlay smoothly
    const targetBlend = bufferState.showingA ? 0 : 1;
    bufferState.blend = THREE.MathUtils.lerp(
      bufferState.blend,
      targetBlend,
      Math.min(1, delta * 7.5)
    );
    if (matARef.current && matBRef.current) {
      matARef.current.opacity = 1 - bufferState.blend;
      matBRef.current.opacity = bufferState.blend;
    }

    // Subtle floating hover over the rose-marble plinth
    if (frameGroupRef.current) {
      const hoverFloat = Math.sin(t * 1.4) * 0.032;
      const targetY = 2.28 + hoverFloat + (isSelected ? 0.05 : 0);
      frameGroupRef.current.position.y = THREE.MathUtils.lerp(
        frameGroupRef.current.position.y,
        targetY,
        Math.min(1, delta * 5)
      );
      const targetScale = isSelected ? 1.05 : hovered ? 1.025 : 1.0;
      const nextScale = THREE.MathUtils.lerp(
        frameGroupRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 5)
      );
      frameGroupRef.current.scale.setScalar(nextScale);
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
      {/* Sleek Minimalist Rose-Marble Architectural Pedestal Plinth */}
      <group position={[0, 0, 0]}>
        {/* Recessed dark-bronze shadow plinth toe-kick */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[1.38, 0.06, 0.78]} />
          <meshStandardMaterial color="#834960" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Main honed rose-marble pedestal column */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.44, 1.0, 0.84]} />
          <meshPhysicalMaterial
            map={marbleTexture}
            roughness={0.28}
            metalness={0.04}
            clearcoat={0.55}
            clearcoatRoughness={0.22}
          />
        </mesh>

        {/* Brushed rose-champagne top trim plate */}
        <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.04, 0.88]} />
          <meshStandardMaterial color="#E5B8C9" metalness={0.78} roughness={0.24} />
        </mesh>
      </group>

      {/* Framed Floating Glass Gallery Screen / Art Canvas */}
      <group
        ref={frameGroupRef}
        position={[0, 2.28, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Brushed rose-champagne architectural bezel frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.92, 2.38, 0.085]} />
          <meshStandardMaterial
            color="#E2B2C4"
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>

        {/* Inner dark-plum matte recess */}
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[1.82, 2.28, 0.05]} />
          <meshStandardMaterial color="#2D1229" roughness={0.8} />
        </mesh>

        {/* Live Generative Rose-Quartz Shader Art Plane */}
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.76, 2.22]} />
          <shaderMaterial
            ref={shaderMatRef}
            uniforms={shaderUniforms}
            vertexShader={`
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `}
            fragmentShader={`
              uniform float uTime;
              uniform float uSeed;
              uniform vec3 uColorA;
              uniform vec3 uColorB;
              uniform vec3 uColorC;
              varying vec2 vUv;

              void main() {
                vec2 p = vUv * 2.0 - 1.0;
                float t = uTime * 0.45 + uSeed;
                float wave1 = sin(p.x * 2.6 + t + sin(p.y * 2.2 - t * 0.7));
                float wave2 = cos(p.y * 3.1 - t * 0.8 + cos(p.x * 1.9 + t * 0.5));
                float flow = 0.5 + 0.25 * wave1 + 0.25 * wave2;
                float glow = smoothstep(1.25, 0.1, length(p - vec2(0.22 * sin(t), 0.22 * cos(t * 0.8))));

                vec3 base = mix(uColorC, uColorA, smoothstep(0.15, 0.85, flow));
                vec3 col = mix(base, uColorB, glow * 0.65);
                gl_FragColor = vec4(col, 1.0);
              }
            `}
          />
        </mesh>

        {/* Double-buffered Crisp Typography Overlay A & B for smooth crossfading */}
        <mesh position={[0, 0, 0.056]}>
          <planeGeometry args={[1.76, 2.22]} />
          <meshBasicMaterial
            ref={matARef}
            map={bufferState.texA}
            transparent
            opacity={1}
          />
        </mesh>
        <mesh position={[0, 0, 0.058]}>
          <planeGeometry args={[1.76, 2.22]} />
          <meshBasicMaterial
            ref={matBRef}
            map={bufferState.texB}
            transparent
            opacity={0}
          />
        </mesh>

        {/* Clear protective glass pane with subtle gallery reflection */}
        <mesh position={[0, 0, 0.064]}>
          <planeGeometry args={[1.82, 2.28]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.05}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={0.95}
            transparent
            opacity={0.14}
          />
        </mesh>

        {/* Subtle warm rose backlight halo behind frame */}
        <pointLight
          color={activeProject?.accentHex ?? '#F472B6'}
          intensity={hovered || isSelected ? 1.8 : 1.1}
          distance={4.5}
          position={[0, 0, -0.35]}
        />
      </group>
    </group>
  );
}
