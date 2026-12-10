export type Project = {
  title: string;
  category: string;
  /**
   * Caminho da imagem dentro de /public, por exemplo "/projects/aurora.jpg".
   * Sem imagem, o card usa um gradiente gerado com as cores abaixo.
   */
  image?: string;
  colors: [string, string];
};

export const projects: Project[] = [
  { title: "Aurora", category: "Branding", colors: ["#f6d5c4", "#e88a6e"] },
  { title: "Kumo", category: "Web App", colors: ["#00c2ff", "#0a1a3f"] },
  { title: "Hana", category: "Editorial", colors: ["#f4ece6", "#d9b8a8"] },
  { title: "Kage", category: "Campaign", colors: ["#2b2b2b", "#0b0b0b"] },
  { title: "Mori", category: "Identity", colors: ["#8aa89a", "#2f4a3e"] },
  { title: "Taiyō", category: "Motion", colors: ["#ffd27a", "#d2763a"] },
  { title: "Sora", category: "Product", colors: ["#cfe3f5", "#6f9bc4"] },
  { title: "Yoru", category: "E-commerce", colors: ["#3a2f5b", "#120d24"] },
  { title: "Ishi", category: "3D", colors: ["#d8d8d8", "#7d7d7d"] },
  { title: "Kawa", category: "Landing Page", colors: ["#9fe0d6", "#2c7f8c"] },
  { title: "Hoshi", category: "Mobile App", colors: ["#ffb3c7", "#8c3a6b"] },
  { title: "Tsuki", category: "Art Direction", colors: ["#ece3cf", "#a8946a"] },
];
