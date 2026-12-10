import { Carousel } from "@/components/carousel/Carousel";
import { Title } from "@/components/Title";
import { projects } from "@/data/projects";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Carousel />

      <header className="pointer-events-none relative z-10 flex flex-col items-center pt-[9vh] text-center">
        <Title />
        <p
          className="mt-4 animate-[fade-up_0.9s_cubic-bezier(0.2,0.7,0.1,1)_0.6s_backwards] text-xs font-medium uppercase tracking-[0.5em] text-[#1c2530]/60"
        >
          portfolio
        </p>
      </header>

      <p className="pointer-events-none absolute inset-x-0 bottom-8 z-10 animate-[fade-up_0.9s_cubic-bezier(0.2,0.7,0.1,1)_1.2s_backwards] text-center text-[11px] uppercase tracking-[0.3em] text-[#1c2530]/40">
        drag to explore
      </p>

      {/* lista acessível para leitores de tela e buscadores */}
      <ul className="sr-only">
        {projects.map((p) => (
          <li key={p.title}>
            {p.title} — {p.category}
          </li>
        ))}
      </ul>
    </main>
  );
}
