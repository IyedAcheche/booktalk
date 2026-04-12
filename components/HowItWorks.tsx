import { BookOpen, MessageCircle, Mic } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: BookOpen,
    title: "Pick a book",
    body: "Browse the shelf. Each cover opens a dedicated room with a voice tuned to that book and era.",
    visual: "shelf",
  },
  {
    n: "02",
    icon: MessageCircle,
    title: "Ask anything",
    body: "Replies are drawn from the actual passages. When a line is quoted, you can open the source and read along.",
    visual: "bubble",
  },
  {
    n: "03",
    icon: Mic,
    title: "Use your voice",
    body: "Speak your question, hear the answer read back. A reactive avatar breathes with the narration.",
    visual: "wave",
  },
] as const;

function Visual({ kind }: { kind: "shelf" | "bubble" | "wave" }) {
  if (kind === "shelf") {
    return (
      <svg viewBox="0 0 120 80" className="w-full h-24" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          {[10, 30, 50, 70, 90].map((x, i) => (
            <rect
              key={i}
              x={x}
              y={20 + (i % 2) * 4}
              width="14"
              height={50 - (i % 2) * 4}
              rx="1.5"
              opacity={0.55 + (i % 2) * 0.25}
            />
          ))}
          <line x1="4" y1="74" x2="116" y2="74" strokeWidth="2" />
        </g>
      </svg>
    );
  }
  if (kind === "bubble") {
    return (
      <svg viewBox="0 0 120 80" className="w-full h-24" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 14 h70 a6 6 0 0 1 6 6 v30 a6 6 0 0 1 -6 6 h-44 l-10 10 v-10 h-16 a6 6 0 0 1 -6 -6 v-30 a6 6 0 0 1 6 -6 z" />
          <line x1="24" y1="28" x2="72" y2="28" opacity="0.7" />
          <line x1="24" y1="36" x2="66" y2="36" opacity="0.55" />
          <line x1="24" y1="44" x2="56" y2="44" opacity="0.4" />
        </g>
      </svg>
    );
  }
  // wave
  return (
    <svg viewBox="0 0 120 80" className="w-full h-24" aria-hidden>
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {[
          [10, 40, 10],
          [20, 40, 18],
          [30, 40, 28],
          [40, 40, 12],
          [50, 40, 34],
          [60, 40, 22],
          [70, 40, 30],
          [80, 40, 16],
          [90, 40, 26],
          [100, 40, 10],
          [110, 40, 20],
        ].map(([cx, cy, h], i) => (
          <line
            key={i}
            x1={cx}
            y1={cy - h / 2}
            x2={cx}
            y2={cy + h / 2}
            opacity={0.45 + (i % 3) * 0.2}
          />
        ))}
      </g>
    </svg>
  );
}

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="relative snap-start scroll-mt-16 min-h-screen flex flex-col justify-center py-20 md:py-24 overflow-hidden"
    >
      {/* Soft top glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(55% 40% at 50% 0%, rgba(233,214,167,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6 w-full">
        <div className="text-center mb-16 md:mb-24">
          <p className="text-xs uppercase tracking-[0.25em] text-accent/80 mb-3">
            how it works
          </p>
          <h2 className="font-serif-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-[1.05]">
            Shelf to conversation,{" "}
            <span className="text-parchment">in three.</span>
          </h2>
        </div>

        <div className="relative grid md:grid-cols-3 gap-10 md:gap-8">
          {/* Connecting line on desktop */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-ink-500 to-transparent" />

          {STEPS.map(({ n, icon: Icon, title, body, visual }) => (
            <div
              key={n}
              className="relative flex flex-col items-center text-center group"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full bg-ink-900 border border-ink-700 flex items-center justify-center shadow-card group-hover:border-accent transition">
                  <Icon
                    className="w-9 h-9 text-accent"
                    strokeWidth={1.5}
                  />
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-accent text-black font-extrabold text-xs flex items-center justify-center tracking-widest shadow-glow">
                  {n}
                </div>
              </div>

              <h3 className="font-serif-display text-2xl md:text-3xl font-bold mb-3 text-text-primary">
                {title}
              </h3>
              <p className="text-text-secondary max-w-xs leading-relaxed mb-6">
                {body}
              </p>

              <div className="w-full max-w-xs text-parchment/60 group-hover:text-parchment transition">
                <Visual kind={visual} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
