import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The link preview picture for /calculator: a calculator in front of a house, in the site's plum and peach,
// above the page title. Built once at build time.

export const alt = "Real Estate Calculators by Hey Jasmine Brown";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const plum = "#34223a";
const peach = "#e3b79c";

export default async function Image() {
  const marcellus = await readFile(join(process.cwd(), "assets/fonts/Marcellus-Regular.ttf"));
  // The calculator's 4×4 keypad.
  const keys = [0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3].map((col) => ({ x: 46 + col * 44, y: 168 + row * 40 })));

  return new ImageResponse(
    (
      // Everything sits in the middle 600px, so it survives iMessage cropping the picture to a square.
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: plum,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="250" height="262" viewBox="0 0 400 420" fill="none" stroke={peach} strokeLinecap="round" strokeLinejoin="round">
          {/* House behind */}
          <path d="M150 150 L290 40 L390 120" strokeWidth="10" opacity="0.55" />
          <path d="M360 100 V300 H250" strokeWidth="10" opacity="0.55" />
          <rect x="300" y="190" width="36" height="36" rx="4" strokeWidth="8" opacity="0.55" />
          {/* Calculator in front */}
          <rect x="20" y="70" width="230" height="330" rx="26" strokeWidth="11" fill={plum} />
          <rect x="46" y="98" width="178" height="52" rx="10" strokeWidth="8" />
          <path d="M150 124 H202" strokeWidth="8" />
          {keys.map((k, i) => (
            <rect key={i} x={k.x} y={k.y} width="28" height="24" rx="6" strokeWidth="6" fill={i === 15 ? peach : "none"} />
          ))}
          <path d="M60 352 H210" strokeWidth="8" opacity="0.6" />
          <path d="M60 372 H170" strokeWidth="8" opacity="0.6" />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 36,
            fontSize: 76,
            lineHeight: 1.05,
            color: peach,
            fontFamily: "Marcellus",
          }}
        >
          <div>Real Estate</div>
          <div>Calculators</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Marcellus", data: marcellus, style: "normal", weight: 400 }] },
  );
}
