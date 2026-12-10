/** Estado mutável compartilhado entre o gesto (DOM) e a animação (WebGL). */
export type DragState = {
  down: boolean;
  /** rotação alvo do anel no eixo Y */
  targetY: number;
  /** inclinação extra enquanto arrasta na vertical */
  tiltX: number;
  /** deslocamento vertical extra enquanto arrasta */
  offsetY: number;
};

export const createDragState = (): DragState => ({
  down: false,
  targetY: 0,
  tiltX: 0,
  offsetY: 0,
});
