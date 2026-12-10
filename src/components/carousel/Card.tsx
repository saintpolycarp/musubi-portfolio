"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import type { Project } from "@/data/projects";
import { useCardTexture } from "./useCardTexture";

const vertexShader = /* glsl */ `
  uniform float uVelocity;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // ondulação proporcional à velocidade do giro
    pos.y += sin(uv.x * 3.14159) * uVelocity * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uImageAspect;
  uniform float uRadius;
  uniform float uHover;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 halfSize, float r) {
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // máscara de cantos arredondados com antialiasing
    float d = roundedBox((vUv - 0.5) * uSize, uSize * 0.5, uRadius);
    float alpha = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
    if (alpha < 0.01) discard;

    // no verso, espelha para a imagem não aparecer invertida
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

    // "object-fit: cover" + zoom sutil no hover
    float planeAspect = uSize.x / uSize.y;
    vec2 scale = planeAspect > uImageAspect
      ? vec2(1.0, uImageAspect / planeAspect)
      : vec2(planeAspect / uImageAspect, 1.0);
    uv = (uv - 0.5) * scale / (1.0 + uHover * 0.08) + 0.5;

    vec3 color = texture2D(uMap, uv).rgb;
    // verso levemente mais escuro, reforça a profundidade
    if (!gl_FrontFacing) color *= 0.82;

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

/** Plano dobrado sobre a superfície de um cilindro de raio `radius`. */
function createBentPlane(width: number, height: number, radius: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 24, 1);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const theta = pos.getX(i) / radius;
    pos.setX(i, Math.sin(theta) * radius);
    pos.setZ(i, Math.cos(theta) * radius - radius);
  }
  geometry.computeVertexNormals();
  return geometry;
}

type CardProps = {
  project: Project;
  index: number;
  angle: number;
  radius: number;
  width: number;
  height: number;
  velocityRef: RefObject<number>;
};

export function Card({ project, index, angle, radius, width, height, velocityRef }: CardProps) {
  const mesh = useRef<THREE.Mesh>(null!);
  const hovered = useRef(false);
  const { texture, aspect } = useCardTexture(project, index);

  const geometry = useMemo(() => createBentPlane(width, height, radius), [width, height, radius]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uSize: { value: new THREE.Vector2(width, height) },
      uImageAspect: { value: aspect },
      uRadius: { value: Math.min(width, height) * 0.06 },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((_, delta) => {
    const u = (mesh.current.material as THREE.ShaderMaterial).uniforms;
    u.uMap.value = texture;
    u.uImageAspect.value = aspect;
    u.uVelocity.value = velocityRef.current;
    easing.damp(u.uHover, "value", hovered.current ? 1 : 0, 0.2, delta);
    mesh.current.scale.setScalar(1 + u.uHover.value * 0.06);
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hovered.current = true;
  };

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]}
      rotation={[0, angle, 0]}
      onPointerOver={onOver}
      onPointerOut={() => (hovered.current = false)}
    >
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.DoubleSide}
        alphaToCoverage
      />
    </mesh>
  );
}
