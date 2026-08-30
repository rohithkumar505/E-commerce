"use client";

import { useId } from "react";
import type { ArtType } from "@/types/product";

const BODY: Record<ArtType, string[]> = {
  tshirt: [
    "M63 42 L86 30 Q100 41 114 30 L137 42 L163 72 L146 89 L139 76 L139 226 L61 226 L61 76 L54 89 L37 72 Z",
  ],
  shirt: [
    "M64 40 L88 28 Q100 39 112 28 L136 40 L162 78 L145 93 L139 82 L139 228 L61 228 L61 82 L55 93 L38 78 Z",
  ],
  kurta: [
    "M66 46 L88 32 Q100 43 112 32 L134 46 L154 80 L144 94 L147 236 Q100 249 53 236 L56 94 L46 80 Z",
  ],
  dress: [
    "M74 52 Q100 68 126 52 L136 80 L122 122 Q158 192 166 240 Q100 257 34 240 Q42 192 78 122 L64 80 Z",
  ],
  saree: ["M70 58 Q100 71 130 58 L140 84 L128 118 L150 236 Q100 251 50 236 L72 118 L60 84 Z"],
  jeans: ["M62 48 L138 48 L148 98 L133 234 L111 234 L102 132 L98 132 L89 234 L67 234 L52 98 Z"],
  lehenga: ["M78 58 L122 58 L130 92 Q172 172 184 240 Q100 259 16 240 Q28 172 70 92 Z"],
  hoodie: [
    "M60 52 L84 38 Q100 50 116 38 L140 52 L164 82 L147 97 L140 84 L140 228 L60 228 L60 84 L53 97 L36 82 Z",
  ],
  jacket: [
    "M64 40 L87 29 L99 45 L95 228 L59 222 L51 96 L39 77 Z",
    "M136 40 L113 29 L101 45 L105 228 L141 222 L149 96 L161 77 Z",
  ],
  frock: [
    "M72 56 Q85 44 96 55 Q100 49 104 55 Q115 44 128 56 L135 82 L123 116 Q151 182 157 222 Q146 235 133 222 Q117 235 100 222 Q83 235 67 222 Q54 235 43 222 Q49 182 77 116 L65 82 Z",
  ],
  coord: [
    "M70 42 L130 42 L137 96 L121 107 L121 120 L79 120 L79 107 L63 96 Z",
    "M72 152 L128 152 L135 208 L109 208 L100 170 L91 208 L65 208 Z",
  ],
  romper: [
    "M72 52 Q100 65 128 52 L135 84 L126 122 L135 178 L111 178 L100 142 L89 178 L65 178 L74 122 L65 84 Z",
  ],
};

const DETAILS: Partial<Record<ArtType, string[]>> = {
  shirt: ["M100 46 L100 228", "M88 30 L100 46 L112 30", "M61 96 L139 96"],
  kurta: ["M88 33 Q100 47 112 33", "M100 50 L100 122", "M53 220 Q100 232 147 220"],
  jeans: ["M62 62 L138 62", "M100 62 L100 98", "M67 74 L74 74", "M126 74 L133 74"],
  lehenga: ["M76 50 L124 50", "M85 96 Q79 168 60 230", "M100 97 L100 248", "M115 96 Q121 168 140 230"],
  hoodie: [
    "M79 37 Q100 12 121 37 Q111 27 100 27 Q89 27 79 37",
    "M76 166 L124 166 L124 197 L76 197",
    "M92 48 L92 72",
    "M108 48 L108 72",
  ],
  jacket: ["M99 45 L101 228", "M64 40 L136 40"],
  saree: ["M118 55 Q152 120 143 233", "M107 57 Q137 122 131 212"],
  romper: ["M74 122 L126 122", "M92 156 L108 156"],
  coord: ["M79 120 L121 120", "M100 152 L100 208"],
  dress: ["M84 51 L89 36", "M116 51 L111 36", "M78 122 Q100 132 122 122"],
};

function darken(hex: string, amount = 0.35): string {
  const n = hex.replace("#", "");
  const r = Math.round(parseInt(n.slice(0, 2), 16) * (1 - amount));
  const g = Math.round(parseInt(n.slice(2, 4), 16) * (1 - amount));
  const b = Math.round(parseInt(n.slice(4, 6), 16) * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

function lighten(hex: string, amount = 0.88): string {
  const n = hex.replace("#", "");
  const r = Math.round(parseInt(n.slice(0, 2), 16) + (255 - parseInt(n.slice(0, 2), 16)) * amount);
  const g = Math.round(parseInt(n.slice(2, 4), 16) + (255 - parseInt(n.slice(2, 4), 16)) * amount);
  const b = Math.round(parseInt(n.slice(4, 6), 16) + (255 - parseInt(n.slice(4, 6), 16)) * amount);
  return `rgb(${r},${g},${b})`;
}

export function ProductArt({
  art,
  colorHex,
  className = "",
}: {
  art: ArtType;
  colorHex: string;
  className?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const bg1 = lighten(colorHex, 0.9);
  const bg2 = lighten(colorHex, 0.72);
  const stroke = darken(colorHex);
  const fill = lighten(colorHex, 0.55);

  return (
    <svg viewBox="0 0 200 260" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg1} />
          <stop offset="100%" stopColor={bg2} />
        </linearGradient>
      </defs>
      <rect width="200" height="260" fill={`url(#bg-${uid})`} />
      <circle cx="164" cy="42" r="52" fill="rgba(255,255,255,0.35)" />
      <circle cx="30" cy="224" r="38" fill="rgba(255,255,255,0.25)" />
      <ellipse cx="100" cy="241" rx="56" ry="7" fill="rgba(23,19,16,0.08)" />
      {(BODY[art] ?? []).map((d) => (
        <path
          key={d}
          d={d}
          fill={fill}
          stroke={stroke}
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {(DETAILS[art] ?? []).map((d) => (
        <path key={d} d={d} fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      ))}
    </svg>
  );
}
