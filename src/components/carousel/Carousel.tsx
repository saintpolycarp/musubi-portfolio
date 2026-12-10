"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Three.js depende de window/WebGL: o canvas é renderizado só no navegador
const loadScene = () => import("./Scene");
const Scene = dynamic(loadScene, { ssr: false });

// tempo da animação de entrada do título
const INTRO_MS = 900;

export function Carousel() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // baixa o código 3D já, mas só cria o canvas quando o título terminar de entrar:
    // assim a GPU não recebe as texturas no meio da animação das letras
    loadScene();
    const timer = setTimeout(() => setReady(true), INTRO_MS);
    return () => clearTimeout(timer);
  }, []);

  return ready ? <Scene /> : null;
}
