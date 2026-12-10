"use client";

import { useState } from "react";

const NAME = "Musubi";

// uma cor por letra no modo Comic Sans: M U S U B I
const COMIC_COLORS = ["#E63946", "#F4A261", "#E9C46A", "#2A9D8F", "#457B9D", "#9B5DE5"];

export function Title() {
  const [comic, setComic] = useState(false);
  // muda a cada clique para recriar as letras e repetir a animação de entrada
  const [round, setRound] = useState(0);

  const toggle = () => {
    setComic((c) => !c);
    setRound((r) => r + 1);
  };

  return (
    <h1 className="pointer-events-auto text-7xl leading-none tracking-tight sm:text-8xl md:text-9xl">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={comic}
        className={`flex cursor-pointer rounded-lg outline-offset-8 focus-visible:outline-2 focus-visible:outline-[#1c2530]/40 ${
          comic ? "font-comic font-bold" : "font-serif"
        }`}
      >
        <span className="sr-only">{NAME}</span>
        {NAME.split("").map((letter, i) => (
          <span key={`${round}-${i}`} aria-hidden className="letter-mask">
            <span
              className="letter"
              style={{
                // na abertura entra devagar; nas trocas, mais rápido
                animationDelay: `${round === 0 ? 0.1 + i * 0.06 : i * 0.04}s`,
                color: comic ? COMIC_COLORS[i] : undefined,
              }}
            >
              {letter}
            </span>
          </span>
        ))}
      </button>
    </h1>
  );
}
