"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { projects } from "@/data/projects";
import { Card } from "./Card";
import type { DragState } from "./DragState";

const CARD = 1.7;
const GAP = 0.55;
// raio calculado para que os cards caibam lado a lado com o espaçamento definido
const RADIUS = (projects.length * (CARD + GAP)) / (Math.PI * 2);

// inclinação de repouso: a fileira de trás aparece acima, lado direito um pouco mais alto
const BASE_TILT_X = 0.2;
const BASE_TILT_Z = 0.07;
const BASE_Y = -0.6;
const AUTO_SPEED = 0.07;

// câmera: distância mínima (desktop) e fator de enquadramento para telas estreitas
const MIN_DISTANCE = 14;
const FIT = 4;

type RingProps = {
  dragRef: RefObject<DragState>;
  reducedMotion: boolean;
};

export function Ring({ dragRef, reducedMotion }: RingProps) {
  const tilt = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const velocityRef = useRef(0);
  const framed = useRef(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const drag = dragRef.current;

    // rotação automática quando ninguém está arrastando
    if (!drag.down && !reducedMotion) drag.targetY += AUTO_SPEED * dt;

    const before = spin.current.rotation.y;
    // segue o dedo de perto enquanto arrasta; ao soltar, desacelera devagar
    easing.damp(spin.current.rotation, "y", drag.targetY, drag.down ? 0.12 : 0.35, dt);
    const speed = (spin.current.rotation.y - before) / Math.max(dt, 1e-4);
    velocityRef.current = THREE.MathUtils.lerp(
      velocityRef.current,
      THREE.MathUtils.clamp(speed * 0.12, -0.6, 0.6),
      0.15,
    );

    // inclinação e deslocamento vertical voltam ao repouso como uma mola
    easing.damp(tilt.current.rotation, "x", BASE_TILT_X + drag.tiltX, 0.25, dt);
    easing.damp(tilt.current.position, "y", BASE_Y + drag.offsetY, 0.25, dt);
    easing.damp3(tilt.current.scale, drag.down ? 0.97 : 1, 0.25, dt);

    // leve parallax seguindo o mouse
    easing.damp(tilt.current.rotation, "z", BASE_TILT_Z - state.pointer.x * 0.04, 0.5, dt);

    // enquadramento responsivo: afasta a câmera até o anel caber na largura da tela
    const camera = state.camera as THREE.PerspectiveCamera;
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const distance = Math.max(MIN_DISTANCE, FIT / halfWidth + RADIUS);
    if (framed.current) {
      easing.damp(camera.position, "z", distance, 0.5, dt);
    } else {
      // primeiro frame: posiciona direto, sem "zoom out" na entrada
      camera.position.z = distance;
      framed.current = true;
    }
  });

  return (
    <group ref={tilt} position={[0, BASE_Y, 0]} rotation={[BASE_TILT_X, 0, BASE_TILT_Z]}>
      <group ref={spin}>
        {projects.map((project, i) => (
          <Card
            key={project.title}
            project={project}
            index={i}
            angle={(i / projects.length) * Math.PI * 2}
            radius={RADIUS}
            width={CARD}
            height={CARD * 1.12}
            velocityRef={velocityRef}
          />
        ))}
      </group>
    </group>
  );
}
