export default function PolarBear({ playing = false }: { playing?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 230"
      role="img"
      aria-label="A little polar bear sitting on an ice floe"
      className={`h-full w-full drop-shadow-[0_18px_18px_rgba(81,71,133,0.14)] ${playing ? "pet-bear-play" : "pet-bear-float"}`}
    >
      <ellipse cx="120" cy="204" rx="86" ry="18" fill="#a8d8f0" opacity=".52" />
      <path d="M45 190c9-22 29-31 75-31 47 0 67 9 76 31-16 12-42 17-76 17-35 0-60-5-75-17Z" fill="#d7f4ff" />
      <path d="M58 188c17 7 39 10 62 10 25 0 47-3 62-10" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
      <ellipse cx="120" cy="143" rx="58" ry="53" fill="#fff" stroke="#d9eafa" strokeWidth="3" />
      <ellipse cx="76" cy="83" rx="17" ry="18" fill="#fff" stroke="#d9eafa" strokeWidth="3" />
      <ellipse cx="164" cy="83" rx="17" ry="18" fill="#fff" stroke="#d9eafa" strokeWidth="3" />
      <ellipse cx="76" cy="84" rx="8" ry="9" fill="#f7c9dc" />
      <ellipse cx="164" cy="84" rx="8" ry="9" fill="#f7c9dc" />
      <ellipse cx="120" cy="112" rx="52" ry="45" fill="#fff" stroke="#d9eafa" strokeWidth="3" />
      <ellipse cx="101" cy="110" rx="3.8" ry="5" fill="#3f3b54" />
      <ellipse cx="139" cy="110" rx="3.8" ry="5" fill="#3f3b54" />
      <ellipse cx="88" cy="124" rx="10" ry="6" fill="#ffc8dd" opacity=".78" />
      <ellipse cx="152" cy="124" rx="10" ry="6" fill="#ffc8dd" opacity=".78" />
      <path d="M114 119c0-5 12-5 12 0 0 4-6 6-6 6s-6-2-6-6Z" fill="#5a4e6c" />
      <path d="M120 125c-1 6-9 7-12 3m12-3c1 6 9 7 12 3" fill="none" stroke="#5a4e6c" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="85" cy="163" rx="17" ry="12" fill="#fff" stroke="#d9eafa" strokeWidth="2" />
      <ellipse cx="155" cy="163" rx="17" ry="12" fill="#fff" stroke="#d9eafa" strokeWidth="2" />
      <path d="M99 72c6-11 15-16 22-17 9 1 17 7 21 17" fill="none" stroke="#d9eafa" strokeWidth="4" strokeLinecap="round" />
      <path d="M120 50c-9-13-1-22 10-20 8 2 8 12-10 20Z" fill="#bca7f4" />
      <circle cx="120" cy="52" r="4" fill="#ffe8a8" />
      <path d="M47 153c-16-2-23 12-14 19 8 6 18-1 21-10m139-9c16-2 23 12 14 19-8 6-18-1-21-10" fill="#fff" stroke="#d9eafa" strokeWidth="3" strokeLinecap="round" />
      <path d="M62 175c-9 7-7 17 4 18 8 1 12-5 11-11m101-7c9 7 7 17-4 18-8 1-12-5-11-11" fill="#fff" stroke="#d9eafa" strokeWidth="3" strokeLinecap="round" />
      {playing && <text x="180" y="64" fontSize="22" className="fill-brand-500">✦</text>}
    </svg>
  );
}
