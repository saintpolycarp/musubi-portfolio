import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { Project } from "@/data/projects";

// os cards ocupam no máximo ~400px na tela: 512 basta e pesa 4x menos na GPU
const SIZE = 512;

/** Gera uma capa provisória (gradiente + título) para projetos sem imagem. */
function createPlaceholder(project: Project, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  const [from, to] = project.colors;

  const bg = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  bg.addColorStop(0, from);
  bg.addColorStop(1, to);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // brilho suave, como uma luz de estúdio
  const glow = ctx.createRadialGradient(SIZE * 0.3, SIZE * 0.25, 0, SIZE * 0.3, SIZE * 0.25, SIZE * 0.8);
  glow.addColorStop(0, "rgba(255,255,255,0.45)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // textos desenhados num espaço de 1024px, escalado para o tamanho real
  ctx.scale(SIZE / 1024, SIZE / 1024);
  ctx.fillStyle = isLight(to) ? "rgba(20,20,20,0.85)" : "rgba(255,255,255,0.92)";
  ctx.font = "500 40px system-ui, sans-serif";
  ctx.fillText(String(index + 1).padStart(2, "0"), 72, 120);
  ctx.fillText(project.category.toUpperCase(), 72, 1024 - 72);
  ctx.font = "600 150px system-ui, sans-serif";
  ctx.fillText(project.title, 64, 1024 - 140);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

/** Retorna a textura do card e a proporção (largura / altura) da imagem. */
export function useCardTexture(project: Project, index: number) {
  const placeholder = useMemo(() => createPlaceholder(project, index), [project, index]);
  const [loaded, setLoaded] = useState<{ texture: THREE.Texture; aspect: number } | null>(null);

  useEffect(() => {
    if (!project.image) return;
    let cancelled = false;
    let texture: THREE.Texture | undefined;
    new THREE.TextureLoader().load(
      project.image,
      (tex) => {
        texture = tex;
        if (cancelled) return tex.dispose();
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        const img = tex.image as HTMLImageElement;
        setLoaded({ texture: tex, aspect: img.width / img.height });
      },
      undefined,
      () => console.warn(`[carousel] image not found: ${project.image}`),
    );
    return () => {
      cancelled = true;
      texture?.dispose();
    };
  }, [project.image]);

  useEffect(() => () => placeholder.dispose(), [placeholder]);

  return loaded ?? { texture: placeholder, aspect: 1 };
}
